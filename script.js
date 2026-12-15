/* ===== EDIT HERE ===== */
const CONFIG = {
  // Local time of the event. Change the time (T00:00:00) if you want the countdown to end at a specific hour.
  eventDate: "2026-12-27T00:00:00",
  mapsUrl: "https://maps.app.goo.gl/TAqoHnMTnyZkeYKC8?g_st=aw",
  particleCount: 26,
  musicFile: "music/romantic.mp3", // put your audio file here (see instructions)
  musicVolume: 0.35                // 0 (silent) to 1 (full). 0.3-0.4 is soft and comfortable
};

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const intro = $("intro"), envelope = $("envelope"), openBtn = $("openBtn");
  const invite = $("invite"), box = $("particles");

  $("mapBtn").href = CONFIG.mapsUrl;

  /* ---------- Floating particles (gold dust + faint petals) ---------- */
  function makeParticles() {
    for (let i = 0; i < CONFIG.particleCount; i++) {
      const p = document.createElement("span");
      const petal = i % 4 === 0;
      const size = petal ? 8 + Math.random() * 8 : 3 + Math.random() * 6;
      p.className = "particle" + (petal ? " petal" : "");
      p.style.cssText =
        `left:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
        `--dx:${(Math.random() * 120 - 60).toFixed(0)}px;` +
        `animation-duration:${12 + Math.random() * 14}s;animation-delay:${-Math.random() * 20}s;`;
      box.appendChild(p);
    }
  }
  makeParticles();

  /* ---------- Open the envelope ---------- */
  let opened = false;
  function openInvitation() {
    if (opened) return;
    opened = true;
    intro.classList.add("opening");
    envelope.classList.add("open");
    startMusic();                            // must run inside the click so mobile browsers allow audio

    setTimeout(() => {                       // envelope finished -> reveal invitation
      intro.classList.add("leaving");
      invite.classList.add("show");
      invite.removeAttribute("aria-hidden");
      document.body.classList.remove("locked");
      window.scrollTo(0, 0);
      startReveal();
    }, 2300);
    setTimeout(() => intro.remove(), 3500);
  }
  openBtn.addEventListener("click", openInvitation);
  envelope.addEventListener("click", openInvitation);

  /* ---------- Background music ---------- */
  const audio = $("bgMusic"), musicBtn = $("musicBtn");
  let fadeTimer = null, wantPlaying = false;
  audio.src = CONFIG.musicFile;
  audio.volume = 0;
  audio.addEventListener("error", () => musicBtn.classList.add("unavailable")); // file missing -> hide button

  function setState(playing) {
    wantPlaying = playing;
    musicBtn.classList.toggle("playing", playing);
    musicBtn.classList.toggle("paused", !playing);
    musicBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  }

  function fadeTo(vol, ms, done) {
    clearInterval(fadeTimer);
    const from = audio.volume, steps = 20; let i = 0;
    fadeTimer = setInterval(() => {
      i++;
      audio.volume = Math.min(1, Math.max(0, from + (vol - from) * (i / steps)));
      if (i >= steps) { clearInterval(fadeTimer); if (done) done(); }
    }, ms / steps);
  }

  function playMusic() {
    const p = audio.play();
    setState(true);
    fadeTo(CONFIG.musicVolume, 2500);
    if (p && p.catch) p.catch(() => setState(false)); // blocked or failed -> show "paused" so the visitor can tap
  }

  function startMusic() {
    musicBtn.classList.add("show");
    playMusic();
  }

  musicBtn.addEventListener("click", () => {
    if (audio.paused) playMusic();
    else { setState(false); fadeTo(0, 600, () => audio.pause()); }
  });

  // Pause when the tab/app is in the background, resume when the visitor returns
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) audio.pause();
    else if (wantPlaying) audio.play().catch(() => setState(false));
  });

  /* ---------- Scroll reveal ---------- */
  function startReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.25 });
    els.forEach((e) => io.observe(e));
  }

  /* ---------- Countdown ---------- */
  const target = new Date(CONFIG.eventDate).getTime();
  const cd = { d: $("cd-days"), h: $("cd-hours"), m: $("cd-mins"), s: $("cd-secs") };
  const pad = (n) => String(n).padStart(2, "0");

  function setVal(el, v) {
    if (el.textContent !== v) {
      el.textContent = v;
      el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
    }
  }

  function updateCountdown() {
    const diff = target - Date.now();
    if (diff <= 0) {
      $("countdown").hidden = true;
      $("cdDone").hidden = false;
      clearInterval(timer);
      return;
    }
    setVal(cd.d, pad(Math.floor(diff / 864e5)));
    setVal(cd.h, pad(Math.floor(diff / 36e5) % 24));
    setVal(cd.m, pad(Math.floor(diff / 6e4) % 60));
    setVal(cd.s, pad(Math.floor(diff / 1e3) % 60));
  }
  const timer = setInterval(updateCountdown, 1000);
  updateCountdown();
})();