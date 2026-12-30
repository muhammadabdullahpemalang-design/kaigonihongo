/**
 * KaigoNihongo — js/audio-engine.js
 * Universal Japanese Speech & Recognition Engine:
 * - Web Speech API (ja-JP & id-ID) dengan selector kecepatan 0.5x – 1.2x
 * - Auto-pilih voice Jepang paling natural di Android (Google 日本語), iPhone/Mac (Kyoko/Otoya/Siri),
 *   dan Windows (Microsoft Nanami/Haruka Online Natural)
 * - Karaoke Sequence & Auto-Shadowing Pause Player
 * - SpeechRecognition dua arah (ja-JP & id-ID) dengan fallback anggun bila browser membatasi mic.
 */

window.KAIGO_AUDIO = (() => {
  "use strict";

  let availableJpVoices = [];
  let selectedJpVoice = null;
  let globalRate = 1.0;
  let sequencePlaying = false;
  let seqTimer = null;
  let pauseInterval = null;
  let activeRecognition = null;

  function stripRubyAndTags(html) {
    const noRt = String(html || "").replace(/<rt>.*?<\/rt>/gi, "");
    return noRt.replace(/<[^>]+>/g, "").trim();
  }

  function scoreJapaneseVoice(v) {
    let score = 0;
    if (/^ja([-_]JP)?$/i.test(v.lang)) score += 50;
    else if (/^ja/i.test(v.lang)) score += 35;
    if (/(Natural|Online|Neural)/i.test(v.name)) score += 40;
    if (/(Nanami|Keita|Kyoko|Otoya|Siri|Haruka|Google\s*日本語|Google\s*Japanese)/i.test(v.name)) score += 30;
    if (!v.localService) score += 5;
    return score;
  }

  function refreshVoices() {
    if (!("speechSynthesis" in window)) return [];
    const all = window.speechSynthesis.getVoices() || [];
    availableJpVoices = all
      .filter((v) => /^ja/i.test(v.lang) || /(Japanese|日本語|Kyoko|Otoya|Nanami|Haruka)/i.test(v.name))
      .sort((a, b) => scoreJapaneseVoice(b) - scoreJapaneseVoice(a));

    const savedURI = window.KAIGO_DB?.getSettings()?.preferredVoiceURI;
    if (savedURI) {
      selectedJpVoice = availableJpVoices.find((v) => v.voiceURI === savedURI) || availableJpVoices[0] || null;
    } else {
      selectedJpVoice = availableJpVoices[0] || null;
    }
    return availableJpVoices;
  }

  function init() {
    const savedRate = Number(window.KAIGO_DB?.getSettings()?.speechRate || 1.0);
    if (savedRate >= 0.5 && savedRate <= 1.3) globalRate = savedRate;

    if ("speechSynthesis" in window) {
      refreshVoices();
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
      } else if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
        window.speechSynthesis.onvoiceschanged = refreshVoices;
      }
      // iOS Safari lazy-load trigger
      setTimeout(refreshVoices, 300);
    }
  }

  function setRate(rate) {
    const r = Math.min(1.25, Math.max(0.5, Number(rate) || 1.0));
    globalRate = r;
    window.KAIGO_DB?.saveSettings({ speechRate: r });
    return globalRate;
  }

  function getRate() {
    return globalRate;
  }

  function setPreferredVoice(voiceURI) {
    window.KAIGO_DB?.saveSettings({ preferredVoiceURI: voiceURI });
    refreshVoices();
  }

  function getJapaneseVoices() {
    if (!availableJpVoices.length) refreshVoices();
    return availableJpVoices;
  }

  function stop() {
    sequencePlaying = false;
    if (seqTimer) {
      clearTimeout(seqTimer);
      seqTimer = null;
    }
    if (pauseInterval) {
      clearInterval(pauseInterval);
      pauseInterval = null;
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    if (activeRecognition) {
      try {
        activeRecognition.stop();
      } catch (_) {}
      activeRecognition = null;
    }
  }

  function speak(text, customRate = null, lang = "ja-JP", onEnd = null) {
    if (!("speechSynthesis" in window)) {
      if (typeof onEnd === "function") onEnd();
      return false;
    }
    const clean = stripRubyAndTags(text);
    if (!clean) return false;

    const wasSpeaking = window.speechSynthesis.speaking || window.speechSynthesis.pending;
    stop();
    if (!selectedJpVoice) refreshVoices();

    const doSpeak = () => {
      try { window.speechSynthesis.resume(); } catch (_) {}
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = lang;
      utter.rate = customRate !== null ? Number(customRate) : globalRate;
      utter.pitch = 1.0;

      if (lang.startsWith("ja") && selectedJpVoice) {
        utter.voice = selectedJpVoice;
      }

      if (typeof onEnd === "function") {
        utter.onend = onEnd;
        utter.onerror = onEnd;
      }

      window.speechSynthesis.speak(utter);
    };

    if (wasSpeaking) {
      setTimeout(doSpeak, 45);
    } else {
      doSpeak();
    }
    return true;
  }

  function speakLoop(text, opts = {}) {
    const {
      times = 3,
      pauseMs = 2800,
      rate = globalRate,
      onRound = null,
      onPause = null,
      onFinish = null
    } = opts;
    if (!("speechSynthesis" in window)) {
      if (typeof onFinish === "function") onFinish(false);
      return false;
    }
    const clean = stripRubyAndTags(text);
    if (!clean) return false;

    stop();
    if (!selectedJpVoice) refreshVoices();
    sequencePlaying = true;
    let round = 1;

    const runRound = () => {
      if (!sequencePlaying) return;
      if (typeof onRound === "function") onRound(round, times);
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = "ja-JP";
      utter.rate = rate;
      if (selectedJpVoice) utter.voice = selectedJpVoice;
      utter.onend = () => {
        if (!sequencePlaying) return;
        if (round >= times) {
          sequencePlaying = false;
          if (typeof onFinish === "function") onFinish(true);
          return;
        }
        let secs = Math.max(1, Math.round(pauseMs / 1000));
        if (typeof onPause === "function") onPause(secs);
        pauseInterval = setInterval(() => {
          secs -= 1;
          if (secs > 0 && typeof onPause === "function") onPause(secs);
          else {
            clearInterval(pauseInterval);
            pauseInterval = null;
          }
        }, 1000);
        seqTimer = setTimeout(() => {
          round += 1;
          runRound();
        }, pauseMs);
      };
      utter.onerror = () => {
        sequencePlaying = false;
        if (typeof onFinish === "function") onFinish(false);
      };
      try { window.speechSynthesis.resume(); } catch (_) {}
      window.speechSynthesis.speak(utter);
    };
    runRound();
    return true;
  }

  function speakSequence(lines, opts = {}) {
    const {
      rate = globalRate,
      autoShadowPause = false,
      onStep = null,
      onPauseTick = null,
      onFinish = null
    } = opts;

    if (!("speechSynthesis" in window)) return;
    if (sequencePlaying) {
      stop();
      if (typeof onFinish === "function") onFinish(false);
      return;
    }

    stop();
    if (!selectedJpVoice) refreshVoices();
    sequencePlaying = true;
    let idx = 0;

    const runNext = () => {
      if (!sequencePlaying || idx >= lines.length) {
        sequencePlaying = false;
        if (typeof onFinish === "function") onFinish(true);
        return;
      }

      if (typeof onStep === "function") onStep(idx);
      const clean = stripRubyAndTags(lines[idx]);
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = "ja-JP";
      utter.rate = rate;
      if (selectedJpVoice) utter.voice = selectedJpVoice;

      utter.onend = () => {
        if (!sequencePlaying) return;
        if (autoShadowPause) {
          const secs = Math.min(6, Math.max(3, Math.ceil(clean.length / 7)));
          let rem = secs;
          if (typeof onPauseTick === "function") onPauseTick(idx, rem);
          pauseInterval = setInterval(() => {
            rem--;
            if (!sequencePlaying) {
              clearInterval(pauseInterval);
              return;
            }
            if (rem > 0) {
              if (typeof onPauseTick === "function") onPauseTick(idx, rem);
            } else {
              clearInterval(pauseInterval);
              if (typeof onPauseTick === "function") onPauseTick(idx, 0);
              idx++;
              runNext();
            }
          }, 1000);
        } else {
          idx++;
          seqTimer = setTimeout(runNext, 340);
        }
      };

      utter.onerror = () => {
        sequencePlaying = false;
        if (typeof onFinish === "function") onFinish(false);
      };

      window.speechSynthesis.speak(utter);
    };

    runNext();
  }

  function isRecognitionSupported() {
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function listen({ lang = "ja-JP", onStart, onResult, onError, onEnd }) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      if (typeof onError === "function") {
        onError("Browser ini membatasi input suara mikrofon. Gunakan ketik manual atau buka di Chrome/Safari/Edge.");
      }
      return false;
    }

    stop();
    const rec = new SpeechRec();
    activeRecognition = rec;
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      if (typeof onStart === "function") onStart();
    };
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (typeof onResult === "function") onResult(transcript);
    };
    rec.onerror = (event) => {
      const code = event.error || "unknown";
      const friendly =
        code === "not-allowed"
          ? "Izin mikrofon ditolak oleh browser. Aktifkan izin mikrofon di ikon gembok URL."
          : code === "no-speech"
          ? "Tidak ada suara yang terdengar. Silakan bicara lebih dekat ke mikrofon."
          : code === "network"
          ? "Layanan suara browser sedang diblokir/offline (network). Anda bisa lanjut mengetik balasan di kolom bawah, atau buka aplikasi di Chrome/Safari."
          : `Input suara gagal (${code}). Anda tetap bisa mengetik balasan di kolom bawah.`;
      if (typeof onError === "function") onError(friendly);
    };
    rec.onend = () => {
      activeRecognition = null;
      if (typeof onEnd === "function") onEnd();
    };

    try {
      rec.start();
      return true;
    } catch (e) {
      activeRecognition = null;
      if (typeof onError === "function") onError("Gagal menyalakan mikrofon.");
      return false;
    }
  }

  return {
    init,
    stripRubyAndTags,
    getJapaneseVoices,
    setPreferredVoice,
    setRate,
    getRate,
    speak,
    speakLoop,
    speakSequence,
    stop,
    isPlayingSequence: () => sequencePlaying,
    isRecognitionSupported,
    listen
  };
})();
