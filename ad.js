/* Sense Bridge — FINAL ad.js (Android/Chrome friendly)
   - ONE TTS engine (no double speak)
   - speak() ONLY inside user clicks (speaker click OR language button click)
   - language change: cancel + restart animation + (if TTS enabled) auto-speak
   - voice fallback EN + UI hint
*/

(() => {
  "use strict";

  // ===== DOM =====
  const $ = (id) => document.getElementById(id);
  const els = {
    tagline: $("tagline"),
    kicker: $("kicker"),
    h1: $("h1"),
    p: $("p"),
    s1: $("s1"),
    s2: $("s2"),
    s3: $("s3"),
    pill1: $("pill1"),
    pill2: $("pill2"),
    pill3: $("pill3"),
    caption: $("caption"),
    chipA: $("chipA"),
    chipB: $("chipB"),
    sub2: $("sub2"),
    fine: $("fine"),
    bar: $("bar"),
    btnAudio: $("btnAudio"),
    audIcon: $("audIcon"),
    ttsHint: $("ttsHint"),
  };

  const langBtns = Array.from(document.querySelectorAll(".langBtn"));

  // ===== STATE =====
  const DURATION_MS = 40000;
  let currentLang = (localStorage.getItem("sb_lang") || "pl").toLowerCase().slice(0, 2);
  if (!["pl", "de", "nl", "en"].includes(currentLang)) currentLang = "pl";

  let ttsEnabled = localStorage.getItem("sb_tts") === "1";

  // Animation timers
  let timers = [];
  let rafId = 0;
  let startTs = 0;

  // TTS internals (single engine)
  const hasTTS = !!window.speechSynthesis && !!window.SpeechSynthesisUtterance;
  let voices = [];
  let voiceByLang = { pl: null, de: null, nl: null, en: null };

  // ===== COPY =====
  const COPY = {
    pl: {
      tagline: "Zrozum pismo, zanim zdecydujesz.",
      kicker: "W 40 sekund",
      h1: "Zrozum pismo urzędowe w obcym języku.",
      p: "Sense Bridge pokazuje sens, ryzyka i neutralne szkice odpowiedzi — bez porad i bez presji.",
      s1: "Wklejasz treść pisma",
      s2: "Wybierasz swój język",
      s3: "Dostajesz jasny wynik",
      pill1: "Bez porad",
      pill2: "Bez presji",
      pill3: "Ty decydujesz",
      caption: "Dotknij 🔊 aby włączyć lektora.",
      chipA: "Urzędy • banki • ubezpieczenia",
      chipB: "PL • DE • NL • EN",
      sub2: "Wejdź do aplikacji i przetestuj na swoim piśmie.",
      fine: "Sense Bridge pomaga zrozumieć komunikat i ryzyka językowe. Nie jest poradą prawną.",
      speakLabelOn: "Lektor: WŁ.",
      speakLabelOff: "Lektor: WYŁ.",
      noVoice: "Brak głosu dla języka — używam EN",
      ttsUnavailable: "TTS niedostępny w tej przeglądarce",
    },
    de: {
      tagline: "Verstehe das Schreiben, bevor du entscheidest.",
      kicker: "In 40 Sekunden",
      h1: "Verstehe amtliche Schreiben in einer Fremdsprache.",
      p: "Sense Bridge zeigt Sinn, Risiken und neutrale Antwortentwürfe — ohne Ratschläge und ohne Druck.",
      s1: "Text einfügen",
      s2: "Deine Sprache wählen",
      s3: "Klares Ergebnis bekommen",
      pill1: "Ohne Rat",
      pill2: "Ohne Druck",
      pill3: "Du entscheidest",
      caption: "Tippe auf 🔊, um den Sprecher zu starten.",
      chipA: "Ämter • Banken • Versicherungen",
      chipB: "PL • DE • NL • EN",
      sub2: "Öffne die App und teste es mit deinem Schreiben.",
      fine: "Sense Bridge hilft beim Verstehen von Inhalt und Sprachrisiken. Keine Rechtsberatung.",
      speakLabelOn: "Audio: AN",
      speakLabelOff: "Audio: AUS",
      noVoice: "Keine Stimme für Sprache — nutze EN",
      ttsUnavailable: "TTS nicht verfügbar",
    },
    nl: {
      tagline: "Begrijp de brief voordat je beslist.",
      kicker: "In 40 seconden",
      h1: "Begrijp officiële brieven in een vreemde taal.",
      p: "Sense Bridge laat betekenis, risico’s en neutrale antwoordschetsen zien — zonder advies en zonder druk.",
      s1: "Tekst plakken",
      s2: "Je taal kiezen",
      s3: "Duidelijk resultaat",
      pill1: "Geen advies",
      pill2: "Geen druk",
      pill3: "Jij beslist",
      caption: "Tik op 🔊 om de stem te starten.",
      chipA: "Instanties • banken • verzekeringen",
      chipB: "PL • DE • NL • EN",
      sub2: "Open de app en test met je eigen brief.",
      fine: "Sense Bridge helpt bij het begrijpen van inhoud en taalrisico’s. Geen juridisch advies.",
      speakLabelOn: "Audio: AAN",
      speakLabelOff: "Audio: UIT",
      noVoice: "Geen stem voor taal — EN wordt gebruikt",
      ttsUnavailable: "TTS niet beschikbaar",
    },
    en: {
      tagline: "Understand the letter before you decide.",
      kicker: "In 40 seconds",
      h1: "Understand an official letter in a foreign language.",
      p: "Sense Bridge shows meaning, risks, and neutral reply drafts — without advice and without pressure.",
      s1: "Paste the text",
      s2: "Choose your language",
      s3: "Get a clear result",
      pill1: "No advice",
      pill2: "No pressure",
      pill3: "You decide",
      caption: "Tap 🔊 to start voice.",
      chipA: "Offices • banks • insurance",
      chipB: "PL • DE • NL • EN",
      sub2: "Open the app and test with your own letter.",
      fine: "Sense Bridge helps you understand content and language risks. Not legal advice.",
      speakLabelOn: "Audio: ON",
      speakLabelOff: "Audio: OFF",
      noVoice: "No voice for language — using EN",
      ttsUnavailable: "TTS unavailable",
    },
  };

  // ===== UI HELPERS =====
  function setTextSafe(node, txt) {
    if (!node) return;
    node.textContent = txt;
  }

  function setHint(msg) {
    if (!els.ttsHint) return;
    if (!msg) {
      els.ttsHint.textContent = "";
      els.ttsHint.classList.remove("isOn");
      return;
    }
    els.ttsHint.textContent = msg;
    els.ttsHint.classList.add("isOn");
    window.clearTimeout(els.ttsHint.__t);
    els.ttsHint.__t = window.setTimeout(() => {
      els.ttsHint.classList.remove("isOn");
    }, 2200);
  }

  function applyLang(lang) {
    const c = COPY[lang] || COPY.en;
    document.documentElement.lang = lang;

    setTextSafe(els.tagline, c.tagline);
    setTextSafe(els.kicker, c.kicker);
    setTextSafe(els.h1, c.h1);
    setTextSafe(els.p, c.p);
    setTextSafe(els.s1, c.s1);
    setTextSafe(els.s2, c.s2);
    setTextSafe(els.s3, c.s3);
    setTextSafe(els.pill1, c.pill1);
    setTextSafe(els.pill2, c.pill2);
    setTextSafe(els.pill3, c.pill3);
    setTextSafe(els.caption, c.caption);
    setTextSafe(els.chipA, c.chipA);
    setTextSafe(els.chipB, c.chipB);
    setTextSafe(els.sub2, c.sub2);
    setTextSafe(els.fine, c.fine);

    langBtns.forEach((b) => b.classList.toggle("isActive", b.dataset.lang === lang));
  }

  // ===== ANIMATION (visual only) =====
  function clearAnim() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function resetVisual() {
    if (els.bar) els.bar.style.width = "0%";
    Array.from(document.querySelectorAll(".step")).forEach((el) => el.classList.remove("hot"));
  }

  function startProgress() {
    startTs = performance.now();
    const tick = (ts) => {
      const pct = Math.min(1, Math.max(0, (ts - startTs) / DURATION_MS));
      if (els.bar) els.bar.style.width = `${Math.round(pct * 1000) / 10}%`;
      if (pct < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function schedule(ms, fn) {
    timers.push(setTimeout(fn, ms));
  }

  function highlightStep(i) {
    const stepEls = Array.from(document.querySelectorAll(".step"));
    stepEls.forEach((el, idx) => el.classList.toggle("hot", idx === i));
  }

  function restartAnimation() {
    clearAnim();
    resetVisual();
    startProgress();
    schedule(800, () => highlightStep(0));
    schedule(14000, () => highlightStep(1));
    schedule(27000, () => highlightStep(2));
    schedule(39800, () => highlightStep(-1));
  }

  // ===== TTS =====
  function loadVoicesNow() {
    if (!hasTTS) return;
    voices = window.speechSynthesis.getVoices() || [];
    voiceByLang = { pl: null, de: null, nl: null, en: null };

    const pick = (langPrefix) => {
      const list = voices.filter((v) => (v.lang || "").toLowerCase().startsWith(langPrefix));
      if (!list.length) return null;
      const scored = list
        .map((v) => ({
          v,
          s:
            (v.localService ? 10 : 0) +
            (v.default ? 2 : 0) +
            ((v.voiceURI || "").toLowerCase().includes("google") ? 1 : 0),
        }))
        .sort((a, b) => b.s - a.s);
      return scored[0].v || null;
    };

    voiceByLang.pl = pick("pl");
    voiceByLang.de = pick("de");
    voiceByLang.nl = pick("nl");
    voiceByLang.en = pick("en");
  }

  function cancelSpeak() {
    if (!hasTTS) return;
    try {
      window.speechSynthesis.cancel();
    } catch (_) {}
  }

  function buildSpeakText() {
    const c = COPY[currentLang] || COPY.en;
    return [
      "Sense Bridge.",
      c.h1,
      c.p,
      `${c.s1}. ${c.s2}. ${c.s3}.`,
      `${c.pill1}. ${c.pill2}. ${c.pill3}.`,
    ].join(" ");
  }

  function speakNow() {
    if (!hasTTS) {
      setHint((COPY[currentLang] || COPY.en).ttsUnavailable);
      return;
    }

    cancelSpeak();
    loadVoicesNow();

    const targetLang = currentLang;
    let usedLang = targetLang;
    let v = voiceByLang[targetLang];

    if (!v) {
      usedLang = "en";
      v = voiceByLang.en;
      setHint((COPY[targetLang] || COPY.en).noVoice);
    } else {
      setHint("");
    }

    const u = new SpeechSynthesisUtterance(buildSpeakText());
    u.lang = usedLang;
    if (v) u.voice = v;

    u.rate = 1.0;
    u.pitch = 1.0;
    u.volume = 1.0;

    try {
      window.speechSynthesis.speak(u);
    } catch (_) {
      setHint((COPY[targetLang] || COPY.en).ttsUnavailable);
    }
  }

  function setAudioUI(on) {
    if (!els.audIcon || !els.btnAudio) return;
    els.audIcon.textContent = on ? "🔊" : "🔇";
    els.btnAudio.setAttribute(
      "aria-label",
      on ? (COPY[currentLang] || COPY.en).speakLabelOn : (COPY[currentLang] || COPY.en).speakLabelOff
    );
    els.btnAudio.title = els.btnAudio.getAttribute("aria-label");
  }

  // ===== EVENTS =====
  function onLangClick(lang) {
    // click gesture => we CAN speak here (Android allows)
    currentLang = (lang || "pl").toLowerCase().slice(0, 2);
    if (!["pl", "de", "nl", "en"].includes(currentLang)) currentLang = "pl";

    localStorage.setItem("sb_lang", currentLang);

    cancelSpeak();
    applyLang(currentLang);
    setAudioUI(ttsEnabled);
    restartAnimation();

    // ✅ Professional behavior: if TTS is enabled, auto-speak after language switch
    if (ttsEnabled) {
      speakNow(); // still inside onclick -> Android-friendly
    }
  }

  function onAudioClick() {
    // Toggle; if enabling => speak immediately in click
    ttsEnabled = !ttsEnabled;
    localStorage.setItem("sb_tts", ttsEnabled ? "1" : "0");
    setAudioUI(ttsEnabled);

    cancelSpeak();
    if (ttsEnabled) speakNow();
  }

  // ===== INIT =====
  function init() {
    if (hasTTS) {
      loadVoicesNow();
      window.speechSynthesis.onvoiceschanged = () => loadVoicesNow();
    }

    applyLang(currentLang);
    setAudioUI(ttsEnabled);

    langBtns.forEach((b) => b.addEventListener("click", () => onLangClick(b.dataset.lang)));
    if (els.btnAudio) els.btnAudio.addEventListener("click", onAudioClick);

    cancelSpeak();
    restartAnimation();
  }

  document.addEventListener("DOMContentLoaded", init);
})();