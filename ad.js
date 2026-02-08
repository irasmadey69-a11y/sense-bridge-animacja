/* Sense Bridge Animation — FINAL
   - 9:16 timeline ~40s
   - 4 languages
   - Audio starts only after tapping 🔊 (required on mobile)
   - Language switch restarts timeline and voice (if enabled)
*/

const APP_LINK = "https://majestic-empanada-18482c.netlify.app/app";
const KEY_LANG = "sb_ad_lang_v1";
const KEY_AUDIO = "sb_ad_audio_v1";

const UI = {
  pl: {
    tagline: "Zrozum pismo, zanim zdecydujesz.",
    open: "Otwórz aplikację",
    kicker: "W 40 sekund",
    h1: "Zrozum pismo urzędowe w obcym języku.",
    p: "Sense Bridge pokazuje sens, ryzyka i neutralne szkice odpowiedzi — bez porad i bez presji.",
    s1: "Wklejasz treść pisma",
    s2: "Wybierasz swój język",
    s3: "Dostajesz jasny wynik",
    pill1: "Bez porad",
    pill2: "Bez presji",
    pill3: "Ty decydujesz",
    chipA: "Urzędy • banki • ubezpieczenia",
    chipB: "PL • DE • NL • EN",
    sub2: "Wejdź do aplikacji i przetestuj na swoim piśmie.",
    fine: "Sense Bridge pomaga zrozumieć komunikat i ryzyka językowe. Nie jest poradą prawną.",
    tap: "Dotknij 🔊 aby włączyć lektora."
  },
  de: {
    tagline: "Verstehe das Schreiben, bevor du entscheidest.",
    open: "App öffnen",
    kicker: "In 40 Sekunden",
    h1: "Verstehe amtliche Schreiben in einer Fremdsprache.",
    p: "Sense Bridge zeigt Sinn, Risiken und neutrale Antwortentwürfe — ohne Ratschläge und ohne Druck.",
    s1: "Text einfügen",
    s2: "Deine Sprache wählen",
    s3: "Klares Ergebnis bekommen",
    pill1: "Ohne Rat",
    pill2: "Ohne Druck",
    pill3: "Du entscheidest",
    chipA: "Behörden • Banken • Versicherungen",
    chipB: "PL • DE • NL • EN",
    sub2: "Öffne die App und teste es mit deinem Schreiben.",
    fine: "Sense Bridge hilft beim Verstehen und bei sprachlichen Risiken. Keine Rechtsberatung.",
    tap: "Tippe 🔊 um den Sprecher zu starten."
  },
  nl: {
    tagline: "Begrijp de brief voordat je beslist.",
    open: "App openen",
    kicker: "In 40 seconden",
    h1: "Begrijp een officiële brief in een vreemde taal.",
    p: "Sense Bridge toont betekenis, risico’s en neutrale antwoord-schetsen — zonder advies en zonder druk.",
    s1: "Plak de tekst",
    s2: "Kies jouw taal",
    s3: "Krijg een helder resultaat",
    pill1: "Geen advies",
    pill2: "Geen druk",
    pill3: "Jij beslist",
    chipA: "Overheid • bank • verzekering",
    chipB: "PL • DE • NL • EN",
    sub2: "Open de app en test het met jouw brief.",
    fine: "Sense Bridge helpt begrijpen en taalkundige risico’s zien. Geen juridisch advies.",
    tap: "Tik op 🔊 om de stem te starten."
  },
  en: {
    tagline: "Understand the letter before you decide.",
    open: "Open app",
    kicker: "In 40 seconds",
    h1: "Understand an official letter in a foreign language.",
    p: "Sense Bridge shows meaning, risks, and neutral reply drafts — without advice and without pressure.",
    s1: "Paste the text",
    s2: "Choose your language",
    s3: "Get a clear result",
    pill1: "No advice",
    pill2: "No pressure",
    pill3: "You decide",
    chipA: "Government • bank • insurance",
    chipB: "PL • DE • NL • EN",
    sub2: "Open the app and test it with your letter.",
    fine: "Sense Bridge helps you understand and spot language risks. Not legal advice.",
    tap: "Tap 🔊 to start narration."
  }
};

const SCRIPT = {
  // Keep phrases short for better TTS
  pl: [
    "Masz pismo z urzędu po holendersku albo niemiecku?",
    "Wklejasz treść. Wybierasz swój język.",
    "Dostajesz: sens pisma, ryzyka komunikacyjne i neutralne szkice odpowiedzi.",
    "Bez porad. Bez presji. Ty decydujesz.",
    "Kliknij: Otwórz aplikację. I przetestuj na swoim piśmie."
  ],
  de: [
    "Hast du ein Schreiben von einer Behörde auf Niederländisch oder Deutsch?",
    "Text einfügen. Sprache wählen.",
    "Du bekommst: Bedeutung, Kommunikationsrisiken und neutrale Antwortentwürfe.",
    "Ohne Rat. Ohne Druck. Du entscheidest.",
    "Klicke auf: App öffnen. Und teste es mit deinem Schreiben."
  ],
  nl: [
    "Heb je een brief van de overheid in een vreemde taal?",
    "Plak de tekst. Kies jouw taal.",
    "Je krijgt: betekenis, communicatierisico’s en neutrale antwoord-schetsen.",
    "Geen advies. Geen druk. Jij beslist.",
    "Klik op: App openen. En test het met jouw brief."
  ],
  en: [
    "Got an official letter in a foreign language?",
    "Paste the text. Choose your language.",
    "You get: meaning, communication risks, and neutral reply drafts.",
    "No advice. No pressure. You decide.",
    "Tap: Open app. And test it with your letter."
  ]
};

const TIMELINE_MS = 40000; // ~40s

let state = {
  lang: "pl",
  audioEnabled: false,
  startedAt: 0,
  raf: 0,
  speaking: false
};

function $(id){ return document.getElementById(id); }

function setActiveLangButton(lang){
  document.querySelectorAll(".langBtn").forEach(b=>{
    b.classList.toggle("isActive", b.dataset.lang === lang);
  });
}

function applyLang(lang){
  state.lang = lang;
  localStorage.setItem(KEY_LANG, lang);

  const t = UI[lang] || UI.pl;
  $("tagline").textContent = t.tagline;
  $("btnOpen").textContent = t.open;
  $("kicker").textContent = t.kicker;
  $("h1").textContent = t.h1;
  $("p").textContent = t.p;
  $("s1").textContent = t.s1;
  $("s2").textContent = t.s2;
  $("s3").textContent = t.s3;
  $("pill1").textContent = t.pill1;
  $("pill2").textContent = t.pill2;
  $("pill3").textContent = t.pill3;
  $("chipA").textContent = t.chipA;
  $("chipB").textContent = t.chipB;
  $("sub2").textContent = t.sub2;
  $("fine").textContent = t.fine;
  $("caption").textContent = tts.enabled ? "" : t.tap;

  setActiveLangButton(lang);
  restart();
}

function restart(){
  cancelAnimationFrame(state.raf);
  state.startedAt = performance.now();
  $("bar").style.width = "0%";
  tick();
  // If audio enabled, restart narration in chosen language
  if(tts.enabled){
    stopSpeech();
    speakCurrentScreen();
  }
}

function tick(){
  const elapsed = performance.now() - state.startedAt;
  const p = Math.max(0, Math.min(1, elapsed / TIMELINE_MS));
  $("bar").style.width = (p*100).toFixed(2) + "%";
  // Subtle motion / emphasis steps
  pulseByTime(elapsed);
  state.raf = requestAnimationFrame(tick);
  if(p >= 1){
    // Loop smoothly
    state.startedAt = performance.now();
  }
}

function pulseByTime(ms){
  // simple emphasis: highlight steps sequentially
  const stepEls = $("steps").querySelectorAll(".step");
  stepEls.forEach(el => el.classList.remove("hot"));
  const idx = (ms < 14000) ? 0 : (ms < 26000) ? 1 : 2;
  if(stepEls[idx]) stepEls[idx].classList.add("hot");
}


  // --------- TTS (SpeechSynthesis) ---------
  const tts = {
    enabled: false,          // UI toggle state
    userActivated: false,    // true only after user clicks speaker in this session
    speaking: false,
    currentUtter: null,
    voices: [],
    lastFallback: null,      // {want:"pl", used:"en"}
  };

  const hintEl = () => document.getElementById("ttsHint");

  function setTtsHint(msg){
    const el = hintEl();
    if(!el) return;
    if(!msg){
      el.textContent = "";
      el.classList.remove("show");
      return;
    }
    el.textContent = msg;
    el.classList.add("show");
    // auto-hide after a moment (still accessible via aria-live)
    window.clearTimeout(setTtsHint._t);
    setTtsHint._t = window.setTimeout(() => {
      el.classList.remove("show");
    }, 3500);
  }

  function stopSpeech(){
    try{
      if(window.speechSynthesis){
        window.speechSynthesis.cancel();
      }
    }catch(e){}
    tts.speaking = false;
    tts.currentUtter = null;
  }

  function normLang(l){
    return String(l || "pl").toLowerCase().slice(0,2);
  }

  function loadVoices(){
    if(!window.speechSynthesis) return [];
    const v = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    tts.voices = Array.isArray(v) ? v : [];
    return tts.voices;
  }

  function voiceMatchesLang(voice, lang2){
    if(!voice) return false;
    const vLang = (voice.lang || "").toLowerCase();
    return vLang === lang2 || vLang.startsWith(lang2 + "-");
  }

  function pickVoiceFor(lang2){
    lang2 = normLang(lang2);
    loadVoices();

    // Prefer exact language voices
    let v = tts.voices.find(vc => voiceMatchesLang(vc, lang2));
    if(v) return { voice: v, usedLang: lang2, fallback: false };

    // Some Android voices report "pl_PL" etc
    v = tts.voices.find(vc => (vc.lang || "").toLowerCase().replace("_","-").startsWith(lang2 + "-"));
    if(v) return { voice: v, usedLang: lang2, fallback: false };

    // Fallback to English
    loadVoices();
    const en = tts.voices.find(vc => voiceMatchesLang(vc, "en")) || tts.voices[0] || null;
    return { voice: en, usedLang: "en", fallback: true };
  }

  function speakCurrentScreen(){
    if(!tts.enabled || !tts.userActivated) return;
    if(!window.speechSynthesis) return;

    stopSpeech();

    const baseLang = normLang(state.lang);
    const script = (SCRIPT[baseLang] && SCRIPT[baseLang][state.idx]) ? SCRIPT[baseLang][state.idx] : "";
    if(!script) return;

    const { voice, usedLang, fallback } = pickVoiceFor(baseLang);

    // Inform user about fallback only when needed
    if(fallback){
      const msg = (baseLang === "pl")
        ? "Brak głosu dla języka — używam EN"
        : (baseLang === "de")
          ? "Keine Stimme verfügbar — EN wird benutzt"
          : (baseLang === "nl")
            ? "Geen stem beschikbaar — EN wordt gebruikt"
            : "No voice available — using EN";
      setTtsHint(msg);
    }else{
      setTtsHint("");
    }

    const utter = new SpeechSynthesisUtterance(script);
    utter.lang = (usedLang === "en") ? "en-US" : (baseLang + "-" + baseLang.toUpperCase());
    if(voice) utter.voice = voice;

    utter.rate = 1.02;
    utter.pitch = 1.0;

    utter.onend = () => { tts.speaking = false; };
    utter.onerror = () => { tts.speaking = false; };

    tts.currentUtter = utter;
    tts.speaking = true;
    window.speechSynthesis.speak(utter);
  }

  function setAudioEnabled(on, fromUser){
    tts.enabled = !!on;
    if(fromUser){
      // any click on speaker counts as explicit activation
      tts.userActivated = tts.enabled;
    }

    audioBtn.classList.toggle("on", tts.enabled);

    // IMPORTANT: never auto-speak on load; only after user click
    if(tts.enabled && fromUser){
      speakCurrentScreen();
    }else{
      stopSpeech();
    }

    try{ localStorage.setItem("sb_audio", tts.enabled ? "1" : "0"); }catch(e){}
  }

  // Keep voices fresh on Android
  if(window.speechSynthesis){
    try{
      window.speechSynthesis.onvoiceschanged = () => loadVoices();
    }catch(e){}
  }


function init(){
  // Link
  $("btnOpen").setAttribute("href", APP_LINK);

  // Load lang
  const savedLang = (localStorage.getItem(KEY_LANG) || "pl").toLowerCase();
  const lang = UI[savedLang] ? savedLang : "pl";
  setActiveLangButton(lang);

  // Audio enabled?
  const savedAudio = localStorage.getItem(KEY_AUDIO) === "1";
  tts.enabled = savedAudio;

  // Buttons
  document.querySelectorAll(".langBtn").forEach(btn => {
    btn.addEventListener("click", () => {
      applyLang(btn.dataset.lang);
    });
  });

  $("btnAudio").addEventListener("click", () => {
    // Must be direct user gesture
    setAudioEnabled(!tts.enabled, true);
  });

  // If voices load later, keep them available
  if(window.speechSynthesis){
    window.speechSynthesis.onvoiceschanged = () => {};
  }

  applyLang(lang);
  setAudioEnabled(savedAudio, false); // sets UI, may start speaking if enabled
}

document.addEventListener("DOMContentLoaded", init);
