(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ready = false;

  /* =========================================================
     0. REAL VIDEO BACKGROUND MUSIC CONTROLLER
     ========================================================= */
  const bgMusic = $("bgMusic");
  const musicBtn = $("musicToggle");
  const musicLabel = musicBtn ? musicBtn.querySelector(".music-label") : null;
  const TARGET_VOL = 0.58;
  let userMuted = false;
  let fadeTimer = null;

  function syncMusicUI(playing) {
    if (!musicBtn) return;
    musicBtn.classList.toggle("playing", playing);
    musicBtn.setAttribute("aria-pressed", String(playing));
    if (musicLabel) musicLabel.textContent = playing ? "On" : "Sound";
  }

  if (bgMusic) {
    bgMusic.addEventListener("play", () => syncMusicUI(true));
    bgMusic.addEventListener("pause", () => syncMusicUI(false));
  }

  function fadeVolume(toVol, durationMs) {
    if (!bgMusic) return;
    if (fadeTimer) clearInterval(fadeTimer);
    const startVol = bgMusic.volume;
    const steps = 16;
    const stepTime = Math.max(16, durationMs / steps);
    let step = 0;
    fadeTimer = setInterval(() => {
      step++;
      const t = Math.min(1, step / steps);
      bgMusic.volume = Math.max(0, Math.min(1, startVol + (toVol - startVol) * t));
      if (t >= 1) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }, stepTime);
  }

  function startMusic(fromStart = false) {
    if (!bgMusic || userMuted) return Promise.resolve(false);
    if (fromStart) {
      try { bgMusic.currentTime = 0; } catch (_) {}
    }
    if (!bgMusic.paused) {
      syncMusicUI(true);
      return Promise.resolve(true);
    }
    bgMusic.volume = 0.08;
    const p = bgMusic.play();
    if (p && typeof p.then === "function") {
      return p
        .then(() => {
          fadeVolume(TARGET_VOL, 900);
          syncMusicUI(true);
          return true;
        })
        .catch(() => {
          syncMusicUI(false);
          return false;
        });
    }
    fadeVolume(TARGET_VOL, 900);
    syncMusicUI(true);
    return Promise.resolve(true);
  }

  function stopMusic() {
    if (!bgMusic) return;
    userMuted = true;
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
    bgMusic.pause();
    syncMusicUI(false);
  }

  if (musicBtn) {
    musicBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!bgMusic) return;
      if (bgMusic.paused) {
        userMuted = false;
        startMusic(false);
      } else {
        stopMusic();
      }
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "m" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (bgMusic && bgMusic.paused) {
        userMuted = false;
        startMusic(false);
      } else {
        stopMusic();
      }
    }
  });

  /* =========================================================
     1. EXACT 5-STAGE VIDEO SUSPENSE INTRO
        (Ball Drop -> "!" -> Sweeping Beam Reveals SYED IMAAZ ALI
         -> Scramble Morph to PORTFOLIO -> Glide Into Hero)
     ========================================================= */
  const loadEl = $("load");
  const loadStage = $("loadStage");
  const loadTxt = $("loadTxt");
  const ballEl = $("ball");
  const exclBar = $("exclBar");
  const sweepBeam = $("sweepBeam");
  const rippleEl = $("ripple");
  const skipBtn = $("skipIntro");
  const enterGate = $("enterGate");
  const enterWithSoundBtn = $("enterWithSound");
  const enterMutedBtn = $("enterMuted");
  const heroH1 = document.querySelector("#home h1");
  let introDone = false;
  let introStarted = false;

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function finishIntro() {
    if (introDone) return;
    introDone = true;
    ready = true;
    loadEl.classList.add("off");
    loadEl.setAttribute("aria-hidden", "true");
    wakePortrait();
  }

  function pulseRipple() {
    if (!rippleEl || !rippleEl.animate) return;
    rippleEl.animate(
      [
        { transform: "scale(0.4)", opacity: 0.72 },
        { transform: "scale(7.5)", opacity: 0 }
      ],
      { duration: 760, easing: "cubic-bezier(0.15, 0.75, 0.25, 1)", fill: "forwards" }
    );
  }

  async function runIntroSequence() {
    if (introStarted || introDone) return;
    introStarted = true;

    if (enterGate) enterGate.hidden = true;
    if (loadStage) loadStage.classList.remove("hidden-stage");
    if (skipBtn) skipBtn.hidden = false;

    if (still || !ballEl || !ballEl.animate) {
      finishIntro();
      return;
    }

    try {
      // STAGE 1: Pitch-black beat + vertical-trail white ball drop & suspense bounce
      await wait(180);
      if (introDone) return;

      const dropAnim = ballEl.animate(
        [
          { transform: "translate3d(0, -58vh, 0) scale(0.88, 1.24)", easing: "cubic-bezier(.65,0,1,1)" },
          { transform: "translate3d(0, 14px, 0) scale(1.24, 0.74)", offset: 0.44, easing: "cubic-bezier(0,0,.4,1)" },
          { transform: "translate3d(0, -18vh, 0) scale(0.92, 1.12)", offset: 0.68, easing: "cubic-bezier(.6,0,1,1)" },
          { transform: "translate3d(0, 14px, 0) scale(1.1, 0.88)", offset: 0.86, easing: "cubic-bezier(0,0,.45,1)" },
          { transform: "translate3d(0, 4px, 0) scale(0.98, 1.02)", offset: 0.94 },
          { transform: "translate3d(0, 14px, 0) scale(1, 1)" }
        ],
        { duration: 1240, fill: "forwards" }
      );
      setTimeout(() => { if (!introDone) pulseRipple(); }, 545);
      await dropAnim.finished;
      if (introDone) return;

      await wait(200);
      if (introDone) return;

      // STAGE 2: Iconic glowing chrome "!" forms right above the white ball
      if (exclBar) {
        await exclBar.animate(
          [
            { opacity: 0, transform: "translate3d(0, 14px, 0) scaleY(0)" },
            { opacity: 1, transform: "translate3d(0, 0, 0) scaleY(1.06)", offset: 0.72, easing: "cubic-bezier(.2,.9,.3,1)" },
            { opacity: 1, transform: "translate3d(0, 0, 0) scaleY(1)" }
          ],
          { duration: 420, fill: "forwards" }
        ).finished;
      }
      if (introDone) return;
      await wait(220);
      if (introDone) return;

      // STAGE 3: "!" tilts into a sweeping spotlight beam revealing "SYED IMAAZ ALI"
      const fullName = "SYED IMAAZ ALI";
      loadTxt.classList.remove("as-portfolio");
      loadTxt.innerHTML = [...fullName]
        .map((ch) => (ch === " " ? '<i class="sp">&nbsp;</i>' : `<i>${ch}</i>`))
        .join("");

      const letters = [...loadTxt.children];
      const halfW = loadTxt.offsetWidth / 2;

      if (sweepBeam) {
        sweepBeam.animate(
          [
            { opacity: 0, transform: `translate3d(${-halfW}px, 0, 0) scale(0.75)` },
            { opacity: 1, transform: `translate3d(${-halfW * 0.5}px, 0, 0) scale(1.05)`, offset: 0.2 },
            { opacity: 1, transform: `translate3d(${halfW * 0.95}px, 0, 0) scale(1.1)`, offset: 0.85 },
            { opacity: 0, transform: `translate3d(${halfW * 1.1}px, 0, 0) scale(0.8)` }
          ],
          { duration: 1400, easing: "cubic-bezier(.32,.05,.25,1)", fill: "forwards" }
        );
      }

      for (let i = 0; i < letters.length; i++) {
        if (introDone) return;
        const el = letters[i];
        const dx = el.offsetLeft + el.offsetWidth / 2 - halfW;
        const tilt = 42 - (i / Math.max(1, letters.length - 1)) * 16;

        if (exclBar) {
          exclBar.animate(
            [{ transform: `translate3d(${dx}px, 4px, 0) rotate(${tilt}deg) scaleY(1)`, opacity: 0.92 }],
            { duration: 95, fill: "forwards" }
          );
        }
        ballEl.animate(
          [{ transform: `translate3d(${dx - 16}px, 28px, 0) scale(0.95)` }],
          { duration: 95, fill: "forwards" }
        );

        el.classList.add("in");
        await wait(fullName[i] === " " ? 50 : 92);
      }
      if (introDone) return;

      if (exclBar) {
        exclBar.animate(
          [{ opacity: 0.9, transform: `translate3d(${halfW}px, 0, 0) scaleY(1)` }, { opacity: 0, transform: `translate3d(${halfW}px, -16px, 0) scaleY(0)` }],
          { duration: 240, fill: "forwards" }
        );
      }
      const iIndex = fullName.indexOf("I");
      const iEl = letters[iIndex];
      const iDx = iEl ? iEl.offsetLeft + iEl.offsetWidth / 2 - halfW : 0;
      const underY = Math.round(loadTxt.offsetHeight * 0.62);
      await ballEl.animate(
        [{ transform: `translate3d(${iDx}px, ${underY}px, 0) scale(1)` }],
        { duration: 280, easing: "cubic-bezier(.22,.88,.32,1)", fill: "forwards" }
      ).finished;
      if (introDone) return;

      await wait(340);
      if (introDone) return;

      ballEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" });
      await wait(460);
      if (introDone) return;

      // STAGE 4: Suspenseful left-to-right scramble morph: SYED IMAAZ ALI -> PORTFOLIO
      const target = "PORTFOLIO";
      const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const seed = "SYEDIMAAZ";
      loadTxt.classList.add("as-portfolio");
      loadTxt.innerHTML = [...seed].map((ch) => `<i class="in">${ch}</i>`).join("");
      const morphNodes = [...loadTxt.children];

      for (let idx = 0; idx < target.length; idx++) {
        if (introDone) return;
        const node = morphNodes[idx];
        node.classList.add("morphing");
        for (let f = 0; f < 2; f++) {
          if (introDone) return;
          node.textContent = glyphs[(idx * 7 + f * 5 + 3) % glyphs.length];
          await wait(30);
        }
        node.textContent = target[idx];
        node.classList.remove("morphing");
        await wait(55);
      }
      if (introDone) return;

      pulseRipple();
      await wait(360);
      if (introDone) return;

      // STAGE 5: Seamless glide of PORTFOLIO straight down into the exact Hero <h1> chest position!
      if (heroH1 && window.scrollY < 40) {
        const fromRect = loadTxt.getBoundingClientRect();
        const toRect = heroH1.getBoundingClientRect();
        const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
        const scale = Math.max(0.75, Math.min(1.25, toRect.height / Math.max(1, fromRect.height)));
        await loadTxt.animate(
          [
            { transform: "translate3d(0, 0, 0) scale(1)" },
            { transform: `translate3d(0, ${dy}px, 0) scale(${scale})` }
          ],
          { duration: 560, easing: "cubic-bezier(.22,.85,.3,1)", fill: "forwards" }
        ).finished;
      }
    } catch (_) {}
    finishIntro();
  }

  async function bootIntro() {
    if (still) {
      finishIntro();
      return;
    }
    const played = await startMusic(true);
    if (played) {
      runIntroSequence();
    } else {
      if (loadStage) loadStage.classList.add("hidden-stage");
      if (skipBtn) skipBtn.hidden = true;
      if (enterGate) enterGate.hidden = false;
    }
  }

  function launchFromGate(withAudio) {
    if (introStarted || introDone) return;
    if (withAudio) {
      userMuted = false;
      startMusic(true);
    } else {
      userMuted = true;
    }
    runIntroSequence();
  }

  if (enterWithSoundBtn) {
    enterWithSoundBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      launchFromGate(true);
    });
  }
  if (enterMutedBtn) {
    enterMutedBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      launchFromGate(false);
    });
  }
  loadEl.addEventListener("click", () => {
    if (!introStarted) launchFromGate(true);
    else finishIntro();
  });
  if (skipBtn) {
    skipBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!userMuted && bgMusic && bgMusic.paused) startMusic(false);
      finishIntro();
    });
  }
  window.addEventListener("keydown", (e) => {
    if (introDone) return;
    if (!introStarted && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      launchFromGate(true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      finishIntro();
    }
  });
  bootIntro();

  /* =========================================================
     2. ULTRA-FAST BATCHED HERO PARTICLE PORTRAIT (4 Draw Calls / Frame!)
     ========================================================= */
  const portraitCanvas = $("dots");
  const pCtx = portraitCanvas.getContext("2d", { alpha: true });
  const homeSec = $("home");
  let img = null;
  let rect = null;
  let fade = still ? 1 : 0;
  // 4 opacity buckets so we render thousands of particles in ONLY 4 GPU fill() calls!
  const BUCKET_ALPHAS = [0.24, 0.46, 0.70, 0.92];
  let buckets = [[], [], [], []];
  let pW = 0;
  let pH = 0;
  let portraitRaf = 0;
  let scrollDisperse = 0;
  const pointer = { x: -9999, y: -9999 };

  function wakePortrait() {
    if (!ready || portraitRaf || document.hidden) return;
    if (window.scrollY > pH * 1.15) return;
    portraitRaf = requestAnimationFrame(renderPortrait);
  }

  function buildPortrait() {
    pW = portraitCanvas.clientWidth;
    pH = portraitCanvas.clientHeight;
    if (!pW || !pH) return;

    // 1x native CSS pixel buffer keeps fill-rate blazingly fast while particles stay razor-sharp
    portraitCanvas.width = pW;
    portraitCanvas.height = pH;

    const off = document.createElement("canvas");
    off.width = pW;
    off.height = pH;
    const oCtx = off.getContext("2d", { willReadFrequently: true });

    if (img) {
      const isMobile = pW < 640;
      const maxH = isMobile ? pH * 0.72 : pH * 0.88;
      const maxW = isMobile ? pW * 1.24 : pW * 0.86;
      const scale = Math.min(maxW / img.width, maxH / img.height);
      const drawW = Math.round(img.width * scale);
      const drawH = Math.round(img.height * scale);
      const drawX = Math.round((pW - drawW) / 2);
      const drawY = Math.round(
        isMobile ? Math.max(88, pH - drawH - 110) : Math.max(58, pH - drawH + 14)
      );
      rect = [drawX, drawY, drawW, drawH];
      oCtx.drawImage(img, drawX, drawY, drawW, drawH);
    }

    const data = oCtx.getImageData(0, 0, pW, pH).data;
    // Balanced density (~2,600–3,500 crisp particles) -> <0.8ms per frame!
    const step = pW < 640 ? 6 : 7;
    buckets = [[], [], [], []];

    for (let y = 0; y < pH; y += step) {
      for (let x = 0; x < pW; x += step) {
        const idx = (y * pW + x) * 4;
        const alpha = data[idx + 3] / 255;
        if (alpha < 0.16) continue;
        const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
        if (lum > 0.06 || alpha > 0.7) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 110 + Math.random() * Math.max(pW, pH) * 0.48;
          const a = Math.min(0.92, (0.16 + lum * 0.72) * alpha);
          const bIdx = a < 0.34 ? 0 : a < 0.56 ? 1 : a < 0.78 ? 2 : 3;
          buckets[bIdx].push({
            x: still ? x : pW * 0.5 + Math.cos(ang) * dist,
            y: still ? y : pH * 0.44 + Math.sin(ang) * dist,
            tx: x + (Math.random() - 0.5) * 0.8,
            ty: y + (Math.random() - 0.5) * 0.8,
            dx: Math.cos(ang) * (80 + Math.random() * 250),
            dy: Math.sin(ang) * (60 + Math.random() * 200) - 36,
            vx: 0,
            vy: 0,
            s: lum > 0.64 ? 2.1 : 1.6
          });
        }
      }
    }
    wakePortrait();
  }

  function renderPortrait() {
    portraitRaf = 0;
    if (document.hidden || !ready || window.scrollY > pH * 1.15) return;

    pCtx.clearRect(0, 0, pW, pH);

    const disp = still ? 0 : scrollDisperse;
    if (rect && img) {
      fade = still ? 1 : Math.min(1, fade + 0.028);
      const baseAlpha = fade * 0.88 * Math.max(0, 1 - disp * 1.45);
      if (baseAlpha > 0.01) {
        pCtx.globalAlpha = baseAlpha;
        pCtx.drawImage(img, rect[0], rect[1], rect[2], rect[3]);
      }
    }

    const px = pointer.x;
    const py = pointer.y;
    const pointerOn = px > -1000;
    const radiusSq = 7600;
    let moving = fade < 1 || pointerOn;

    pCtx.fillStyle = "#ffffff";
    for (let b = 0; b < 4; b++) {
      const list = buckets[b];
      if (!list.length) continue;

      pCtx.globalAlpha = BUCKET_ALPHAS[b] * (1 - disp * 0.25);
      pCtx.beginPath();

      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const targetX = p.tx + p.dx * disp;
        const targetY = p.ty + p.dy * disp;

        if (!still) {
          if (pointerOn) {
            const mdx = p.x - px;
            const mdy = p.y - py;
            const distSq = mdx * mdx + mdy * mdy;
            if (distSq < radiusSq && distSq > 0.1) {
              const force = (1 - distSq / radiusSq) * 11;
              const invDist = 1 / Math.sqrt(distSq);
              p.vx += mdx * invDist * force;
              p.vy += mdy * invDist * force;
            }
          }
          const dtx = targetX - p.x;
          const dty = targetY - p.y;
          p.vx = (p.vx + dtx * 0.11) * 0.76;
          p.vy = (p.vy + dty * 0.11) * 0.76;
          p.x += p.vx;
          p.y += p.vy;
          if (!moving && (Math.abs(dtx) > 0.35 || Math.abs(dty) > 0.35 || Math.abs(p.vx) > 0.1 || Math.abs(p.vy) > 0.1)) {
            moving = true;
          }
        }

        pCtx.rect(p.x, p.y, p.s, p.s);
      }
      pCtx.fill();
    }
    pCtx.globalAlpha = 1;

    // True zero-CPU sleep when settled and pointer not interacting!
    if (!still && moving) {
      portraitRaf = requestAnimationFrame(renderPortrait);
    }
  }

  homeSec.addEventListener("pointermove", (e) => {
    const r = portraitCanvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    wakePortrait();
  }, { passive: true });

  homeSec.addEventListener("pointerleave", () => {
    pointer.x = -9999;
    pointer.y = -9999;
    wakePortrait();
  });

  const startPortrait = () => {
    const dataUri = window.PORTRAIT_DATA;
    if (dataUri) {
      img = new Image();
      img.onload = buildPortrait;
      img.src = dataUri;
    } else {
      buildPortrait();
    }
  };

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startPortrait);
  } else {
    startPortrait();
  }

  /* =========================================================
     3. RAF-THROTTLED SCROLL ENGINE (ZERO LAYOUT THRASHING!)
     ========================================================= */
  const copyEl = $("scrollRevealText");
  let wordSpans = [];
  let prevLitCount = -1;
  if (copyEl) {
    const words = copyEl.textContent.trim().split(/\s+/);
    copyEl.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(" ");
    wordSpans = [...copyEl.querySelectorAll(".w")];
    if (still) {
      wordSpans.forEach((s) => s.classList.add("lit"));
      prevLitCount = wordSpans.length;
    }
  }

  const revealItems = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !still) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("on");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.03 }
    );
    revealItems.forEach((el) => io.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("on"));
  }

  const navEl = $("primaryNav");
  const menuToggle = $("menuToggle");
  if (menuToggle && navEl) {
    const closeMenu = () => {
      navEl.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "Menu";
    };
    menuToggle.addEventListener("click", () => {
      const opening = !navEl.classList.contains("open");
      navEl.classList.toggle("open", opening);
      menuToggle.setAttribute("aria-expanded", String(opening));
      menuToggle.textContent = opening ? "Close" : "Menu";
    });
    navEl.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navEl.classList.contains("open")) closeMenu();
    });
  }

  // Smooth anchor scrolling only on explicit link clicks (keeps wheel/trackpad scroll 100% native & instant!)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const id = anchor.getAttribute("href");
      if (!id || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    });
  });

  const navLinks = [...document.querySelectorAll("nav a")];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href")));
  const barEl = $("bar");

  // Cache section top offsets & document height on resize so scroll does ZERO layout reflow reads!
  let cachedSecTops = [];
  let cachedCopyTop = 0;
  let cachedMaxScroll = 1;
  let cachedWinH = window.innerHeight;
  let lastActiveNav = -1;

  function measureLayout() {
    cachedWinH = window.innerHeight;
    cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - cachedWinH);
    cachedSecTops = sections.map((s) => (s ? s.offsetTop : 0));
    if (copyEl) {
      let el = copyEl;
      let top = 0;
      while (el) {
        top += el.offsetTop;
        el = el.offsetParent;
      }
      cachedCopyTop = top;
    }
  }

  let scrollQueued = false;
  function processScroll() {
    scrollQueued = false;
    const sy = window.scrollY;

    // 1. Scroll-driven particle dispersion in hero
    const nextDisp = Math.max(0, Math.min(1, sy / Math.max(360, cachedWinH * 0.72)));
    if (Math.abs(nextDisp - scrollDisperse) > 0.002) {
      scrollDisperse = nextDisp;
      wakePortrait();
    }

    // 2. Word-by-word illumination (only mutate changed spans!)
    if (!still && wordSpans.length) {
      const relTop = cachedCopyTop - sy;
      const prog = Math.max(0, Math.min(1, (cachedWinH * 0.88 - relTop) / (cachedWinH * 0.56)));
      const litCount = Math.round(prog * wordSpans.length);
      if (litCount !== prevLitCount) {
        const start = Math.min(Math.max(0, prevLitCount), litCount);
        const end = Math.max(Math.max(0, prevLitCount), litCount);
        for (let i = start; i < end; i++) {
          wordSpans[i].classList.toggle("lit", i < litCount);
        }
        prevLitCount = litCount;
      }
    }

    // 3. Active nav highlight (cached offsets, zero DOM reads!)
    let activeIdx = 0;
    const triggerY = sy + cachedWinH * 0.38;
    for (let i = 0; i < cachedSecTops.length; i++) {
      if (cachedSecTops[i] <= triggerY) activeIdx = i;
    }
    if (sy >= cachedMaxScroll - 24) activeIdx = navLinks.length - 1;
    if (activeIdx !== lastActiveNav) {
      navLinks.forEach((a, idx) => a.classList.toggle("on", idx === activeIdx));
      lastActiveNav = activeIdx;
    }

    // 4. GPU-composited progress bar scaleX (zero layout reflow!)
    barEl.style.transform = `scaleX(${Math.min(1, sy / cachedMaxScroll)})`;
  }

  function onScroll() {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(processScroll);
    }
  }

  let resizeTimer = null;
  let lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      measureLayout();
      processScroll();
      if (Math.abs(window.innerWidth - lastW) > 12) {
        lastW = window.innerWidth;
        buildPortrait();
      }
    }, 120);
  }, { passive: true });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("load", () => {
    measureLayout();
    processScroll();
  });
  measureLayout();
  processScroll();

  /* =========================================================
     4. CLIPBOARD EMAIL COPY
     ========================================================= */
  const copyBtn = $("copy");
  const copyStatus = $("copyStatus");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("imaaz2003@gmail.com");
        copyBtn.textContent = "Copied!";
        copyStatus.textContent = "imaaz2003@gmail.com copied to clipboard.";
      } catch (_) {
        copyBtn.textContent = "imaaz2003@gmail.com";
        copyStatus.textContent = "Select imaaz2003@gmail.com directly.";
      }
      setTimeout(() => { copyBtn.textContent = "Copy email"; }, 2400);
    });
  }

  /* =========================================================
     5. EXACT 5X7 ASCII MATRIX BRICK BREAKER (On-Demand Viewport RAF!)
     ========================================================= */
  const gCanvas = $("game");
  const gCtx = gCanvas.getContext("2d");
  const gScoreEl = $("gScore");
  const gRow1El = $("gRow1");
  const gRow2El = $("gRow2");
  const gActionBtn = $("gAction");
  const matrixProgEl = $("matrixProgress");
  const ballPips = [...document.querySelectorAll("#ballPips i")];

  const GW = 840;
  const GH = 470;
  const FONT = {
    A: "01110100011000111111100011000110001",
    I: "11111001000010000100001000010011111",
    T: "11111001000010000100001000010000100",
    H: "10001100011000111111100011000110001",
    S: "01111100001000001110000010000111110",
    P: "11110100011000111110100001000010000"
  };

  let bricks = [];
  let totalBricks = 1;
  let sparks = [];
  let ball = { x: GW / 2, y: 420, vx: 4.5, vy: -6.2 };
  let pad = GW / 2;
  let lives = 3;
  let running = false;
  let won = false;
  let score = 0;
  let gameVisible = false;
  let gameRaf = 0;
  const keys = { left: false, right: false };

  function syncGameHud() {
    let r1 = 0;
    let r2 = 0;
    for (let i = 0; i < bricks.length; i++) {
      if (bricks[i].row === 1) r1++;
      else r2++;
    }
    if (gRow1El) gRow1El.textContent = String(r1);
    if (gRow2El) gRow2El.textContent = String(r2);
    if (gScoreEl) gScoreEl.textContent = String(score);
    if (matrixProgEl) {
      matrixProgEl.style.width = `${Math.round((bricks.length / totalBricks) * 100)}%`;
    }
    ballPips.forEach((pip, i) => pip.classList.toggle("lost", i >= lives));
    if (gActionBtn) {
      gActionBtn.textContent = won ? "REBUILD MATRIX" : running ? "RESET MATRIX" : "LAUNCH MATRIX";
    }
  }

  function drawGameFrame() {
    gCtx.clearRect(0, 0, GW, GH);

    // Batched white 5x7 matrix bricks (1 GPU fill call!)
    gCtx.fillStyle = "#f4f5f9";
    gCtx.beginPath();
    for (let i = 0; i < bricks.length; i++) {
      gCtx.rect(bricks[i].x, bricks[i].y, 13, 13);
    }
    gCtx.fill();

    if (sparks.length) {
      gCtx.fillStyle = "#ff4424";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.055;
        if (sp.life <= 0) sparks.splice(i, 1);
        else {
          gCtx.globalAlpha = sp.life;
          gCtx.fillRect(sp.x, sp.y, 3, 3);
        }
      }
      gCtx.globalAlpha = 1;
    }

    // Glowing crimson paddle & ball (lightweight glow without expensive canvas shadowBlur!)
    gCtx.fillStyle = "rgba(255, 68, 36, 0.25)";
    gCtx.fillRect(pad - 66, 431, 132, 15);
    gCtx.fillStyle = "#ff4424";
    gCtx.fillRect(pad - 62, 434, 124, 9);

    gCtx.beginPath();
    gCtx.arc(ball.x, ball.y, 6.5, 0, Math.PI * 2);
    gCtx.fill();

    if (won) {
      gCtx.fillStyle = "#ffffff";
      gCtx.font = "500 13px 'IBM Plex Mono', monospace";
      gCtx.textAlign = "center";
      gCtx.fillText("MATRIX CLEARED — CLICK TO REBUILD", GW / 2, 236);
    }
  }

  function wakeGame() {
    if (gameRaf || !gameVisible || document.hidden) return;
    gameRaf = requestAnimationFrame(tickGame);
  }

  function parkBall() {
    running = false;
    ball = { x: pad, y: 420, vx: 4.5, vy: -6.2 };
    syncGameHud();
    drawGameFrame();
  }

  function resetGame() {
    bricks = [];
    sparks = [];
    score = 0;
    lives = 3;
    won = false;
    const rows = [
      ["AI THAT", 54, 1],
      ["SHIPS", 196, 2]
    ];
    rows.forEach(([text, y0, rowId]) => {
      const unit = 16;
      const x0 = (GW - text.length * 6 * unit + unit) / 2;
      [...text].forEach((ch, idx) => {
        const glyph = FONT[ch];
        if (!glyph) return;
        [...glyph].forEach((bit, i) => {
          if (bit === "1") {
            bricks.push({
              x: x0 + idx * 6 * unit + (i % 5) * unit,
              y: y0 + ((i / 5) | 0) * unit,
              row: rowId
            });
          }
        });
      });
    });
    totalBricks = Math.max(1, bricks.length);
    parkBall();
  }

  function spawnSparks(x, y) {
    if (still) return;
    for (let i = 0; i < 6; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 3.2;
      sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1 });
    }
  }

  function tickGame() {
    gameRaf = 0;
    if (!gameVisible || document.hidden) return;

    if (keys.left) pad = Math.max(66, pad - 9);
    if (keys.right) pad = Math.min(GW - 66, pad + 9);

    if (running) {
      ball.x += ball.vx;
      ball.y += ball.vy;

      if (ball.x < 7 || ball.x > GW - 7) {
        ball.vx *= -1;
        ball.x = Math.max(7, Math.min(GW - 7, ball.x));
      }
      if (ball.y < 7) ball.vy = Math.abs(ball.vy);

      if (ball.vy > 0 && ball.y >= 424 && ball.y <= 444 && Math.abs(ball.x - pad) <= 72) {
        ball.vy = -Math.abs(ball.vy);
        ball.vx = Math.max(-7.8, Math.min(7.8, (ball.x - pad) / 9));
      }

      const hitIdx = bricks.findIndex(
        (b) => ball.x > b.x - 6 && ball.x < b.x + 19 && ball.y > b.y - 6 && ball.y < b.y + 19
      );
      if (hitIdx >= 0) {
        const hit = bricks[hitIdx];
        bricks.splice(hitIdx, 1);
        ball.vy *= -1;
        score += 10;
        spawnSparks(hit.x + 6, hit.y + 6);
        if (bricks.length === 0) {
          won = true;
          running = false;
        }
        syncGameHud();
      }

      if (ball.y > GH + 14) {
        lives = Math.max(0, lives - 1);
        if (lives === 0) resetGame();
        else parkBall();
      }
    } else if (!won) {
      ball.x = pad;
    }

    drawGameFrame();

    // Only keep RAF spinning while actively playing or keys held or sparks fading!
    if (running || keys.left || keys.right || sparks.length > 0) {
      gameRaf = requestAnimationFrame(tickGame);
    }
  }

  if ("IntersectionObserver" in window) {
    const gameObserver = new IntersectionObserver(
      (entries) => {
        gameVisible = entries[0].isIntersecting;
        if (gameVisible) {
          drawGameFrame();
          if (running) wakeGame();
        }
      },
      { threshold: 0.05 }
    );
    gameObserver.observe(gCanvas);
  } else {
    gameVisible = true;
  }

  function movePaddle(e) {
    const r = gCanvas.getBoundingClientRect();
    pad = Math.max(66, Math.min(GW - 66, ((e.clientX - r.left) * GW) / r.width));
    if (!running && !won) ball.x = pad;
    drawGameFrame();
  }

  gCanvas.addEventListener("pointermove", movePaddle, { passive: true });
  gCanvas.addEventListener("pointerdown", (e) => {
    movePaddle(e);
    if (won) resetGame();
    running = true;
    syncGameHud();
    wakeGame();
  });

  if (gActionBtn) {
    gActionBtn.addEventListener("click", () => {
      if (won || running) resetGame();
      else {
        running = true;
        syncGameHud();
        wakeGame();
      }
    });
  }

  gCanvas.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a") { keys.left = true; wakeGame(); }
    if (e.key === "ArrowRight" || e.key === "d") { keys.right = true; wakeGame(); }
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (won) resetGame();
      running = true;
      syncGameHud();
      wakeGame();
    }
  });

  gCanvas.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d") keys.right = false;
  });

  resetGame();
})();
