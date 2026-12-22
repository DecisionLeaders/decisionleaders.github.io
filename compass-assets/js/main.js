(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lang = "en"; /* English is the first-load default; Arabic remains one toggle away. */
  var heroProgress = 0;
  var header = document.getElementById("header");

  /* ---------- smooth scroll (Lenis) + GSAP ---------- */
  var lenis = null;
  if(!reduced && window.Lenis && window.gsap && window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(0);
    lenis = new Lenis({ duration: 1.25, smoothWheel: true, touchMultiplier: 1.4 });
    lenis.on("scroll", ScrollTrigger.update);
    (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  } else if(window.gsap && window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);
  }
  function scrollToTarget(el){
    var y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 72);
    if(lenis && !reduced){ lenis.scrollTo(y, { duration: 1.5, force: true }); }
    else { window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" }); }
  }
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener("click", function(e){
      var id = a.getAttribute("href");
      if(id.length > 1){
        var el = document.querySelector(id);
        if(el){ e.preventDefault(); setMenu(false); scrollToTarget(el); }
      }
    });
  });

  /* ---------- header state: theme blends gradually across the
     boundary of every dark zone (products, TRIVONAR demo, footer)
     and through the hero photo phase, never in one jump ---------- */
  var heroDarkMix = 0;
  var darkZones = Array.prototype.slice.call(
    document.querySelectorAll(".products-sec,.tri-demo-sec,footer"));
  function clamp01(v){ return Math.max(0, Math.min(1, v)); }
  function updateHeaderTheme(){
    var probe = 42, band = 110, mix = heroDarkMix;
    darkZones.forEach(function(zone){
      var r = zone.getBoundingClientRect();
      if(r.bottom < probe - band || r.top > probe + band) return;
      var depth = Math.min(probe - r.top, r.bottom - probe);
      mix = Math.max(mix, clamp01((depth + band) / (band * 2)));
    });
    header.style.setProperty("--head-mix", mix.toFixed(3));
    header.classList.toggle("on-dark", mix > 0.5);
  }
  function onScrollPos(y){
    header.classList.toggle("scrolled", y > 30);
    updateHeaderTheme();
  }
  if(lenis){ lenis.on("scroll", function(e){ onScrollPos(e.scroll); }); }
  window.addEventListener("scroll", function(){ onScrollPos(window.scrollY); }, { passive: true });
  window.addEventListener("resize", updateHeaderTheme, { passive: true });
  updateHeaderTheme();

  /* ---------- menu ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var menu = document.getElementById("menu");
  function setMenu(open){
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
    if(lenis){ open ? lenis.stop() : lenis.start(); }
    document.body.style.overflow = open ? "hidden" : "";
  }
  menuBtn.addEventListener("click", function(){ setMenu(!document.body.classList.contains("menu-open")); });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape") setMenu(false); });

  /* menu preview crossfades to the hovered destination */
  (function(){
    var imgA = document.getElementById("menuImgA"), imgB = document.getElementById("menuImgB");
    if(!imgA || !imgB) return;
    var front = imgA, back = imgB, current = imgA.getAttribute("src");
    document.querySelectorAll(".menu nav a[data-preview]").forEach(function(a){
      function swap(){
        var src = a.getAttribute("data-preview");
        if(src === current) return;
        current = src;
        back.src = src;
        back.classList.remove("ghost");
        front.classList.add("ghost");
        var tmp = front; front = back; back = tmp;
      }
      a.addEventListener("pointerenter", swap);
      a.addEventListener("focus", swap);
    });
  })();

  /* ---------- preloader: real asset progress, never traps ---------- */
  (function(){
    var pctEl = document.getElementById("curtainPct");
    var barEl = document.getElementById("curtainBar");
    var msgEl = document.getElementById("curtainMsg");
    var msgs = {
      ar: ["نجهّز الصورة كاملة…", "نجمع الإشارات…", "نحسب الأثر قبل القرار…"],
      en: ["Preparing the full picture…", "Gathering the signals…", "Calculating the impact before the decision…"]
    };
    var imgs = Array.prototype.slice.call(document.images);
    var total = Math.max(1, imgs.length), done = 0, shown = 0, finished = false;
    imgs.forEach(function(img){
      if(img.complete) done++;
      else {
        img.addEventListener("load", function(){ done++; }, { once: true });
        img.addEventListener("error", function(){ done++; }, { once: true });
      }
    });
    var start = performance.now();
    function finish(){
      if(finished) return; finished = true;
      if(pctEl) pctEl.textContent = "100";
      if(barEl) barEl.style.width = "100%";
      setTimeout(function(){ document.body.classList.add("loaded"); }, 140);
      setTimeout(function(){ var c = document.getElementById("curtain"); if(c) c.style.display = "none"; }, 900);
    }
    if(reduced){ finish(); return; }
    (function tick(now){
      var elapsed = now - start;
      var real = done / total;
      /* progress blends real loads with a minimum cinematic pace;
         hard cap 2.4s so nobody waits on a slow asset */
      var target = Math.min(1, Math.max(real, Math.min(0.92, elapsed / 750)));
      /* hold the curtain until the point compass is ready so the
         first hero frame is the particles, capped so a slow engine
         can never trap the page behind the preloader */
      if((window.__dlLoaded || elapsed > 1250) && (window.__dlCompassReady || elapsed > 5000)) target = 1;
      shown += (target - shown) * 0.14;
      if(target >= 1 && shown > 0.985) shown = 1;
      var pct = Math.round(shown * 100);
      if(pctEl) pctEl.textContent = pct;
      if(barEl) barEl.style.width = pct + "%";
      if(msgEl) msgEl.textContent = msgs[lang][Math.min(msgs[lang].length - 1, Math.floor(shown * msgs[lang].length))];
      if(shown >= 1 && elapsed > 400){ finish(); return; }
      requestAnimationFrame(tick);
    })(performance.now());
  })();

  /* hero visual: Codex compass/brain/mark WebGL engine (separate script) */
  var heroVisual = document.getElementById("heroVisual");

  /* ---------- orbit particle rings ---------- */
  var orbitCanvas = document.getElementById("orbitCanvas");
  var orbitVisible = false, orbitProgress = 0;
  if(orbitCanvas && !reduced){
    var oCtx = orbitCanvas.getContext("2d"), oSize = 0, oDots = [], oAnchors = [];
    var O_RINGS = [0.27, 0.365, 0.45];
    function buildOrbit(){
      var r = orbitCanvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      oSize = Math.max(280, r.width);
      orbitCanvas.width = oSize * dpr; orbitCanvas.height = oSize * dpr;
      oCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      /* spoke anchors = the pills' own centers, same coordinate system */
      oAnchors = [];
      var stage = document.getElementById("orbitStage");
      if(stage){
        var sr = stage.getBoundingClientRect();
        stage.querySelectorAll("[data-orbit-pill]").forEach(function(p){
          oAnchors.push([(p.offsetLeft) / sr.width, (p.offsetTop) / sr.height]);
        });
      }
      oDots = [];
      var n = window.innerWidth < 640 ? 420 : 760;
      for(var i = 0; i < n; i++){
        var ring = O_RINGS[i % 3];
        oDots.push({ ring: ring, a: Math.random() * Math.PI * 2,
          s: 0.8 + Math.random() * 1.9, gold: Math.random() < 0.5,
          sp: (ring === O_RINGS[1] ? -1 : 1) * (0.00005 + Math.random() * 0.00005),
          jitter: (Math.random() - .5) * 0.016 });
      }
    }
    buildOrbit();
    window.addEventListener("resize", function(){ setTimeout(buildOrbit, 240); });
    new IntersectionObserver(function(en){ orbitVisible = en[0].isIntersecting; }).observe(orbitCanvas);
    (function oLoop(t){
      requestAnimationFrame(oLoop);
      if(!orbitVisible) return;
      oCtx.clearRect(0, 0, oSize, oSize);
      var cx = oSize / 2, cy = oSize / 2;
      O_RINGS.forEach(function(ring, i){
        oCtx.beginPath();
        oCtx.arc(cx, cy, ring * oSize, 0, Math.PI * 2);
        oCtx.strokeStyle = i === 1 ? "rgba(138,95,28,.34)" : "rgba(5,32,44,.14)";
        oCtx.setLineDash(i === 2 ? [3, 9] : []);
        oCtx.lineWidth = 1.4; oCtx.stroke(); oCtx.setLineDash([]);
      });
      /* data spokes from the core to each pill, with travelling pulses */
      oAnchors.forEach(function(an, k){
        var ax = an[0] * oSize, ay = an[1] * oSize;
        oCtx.beginPath(); oCtx.moveTo(cx, cy); oCtx.lineTo(ax, ay);
        oCtx.strokeStyle = "rgba(138,95,28,.20)"; oCtx.lineWidth = 1.2; oCtx.stroke();
        var pt = ((t * 0.00016) + k / oAnchors.length) % 1;
        oCtx.beginPath();
        oCtx.arc(cx + (ax - cx) * pt, cy + (ay - cy) * pt, 3.4, 0, Math.PI * 2);
        oCtx.fillStyle = "rgba(169,118,42,.9)"; oCtx.fill();
      });
      for(var i = 0; i < oDots.length; i++){
        var d = oDots[i];
        var a = d.a + t * d.sp + orbitProgress * (d.ring === O_RINGS[1] ? -1.5 : 1.1);
        var rr = (d.ring + d.jitter + Math.sin(t * 0.001 + i) * 0.0035) * oSize;
        oCtx.beginPath();
        oCtx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, d.s, 0, Math.PI * 2);
        oCtx.fillStyle = d.gold ? "rgba(169,118,42,.82)" : "rgba(5,32,44,.5)";
        oCtx.fill();
      }
    })(0);
  }

  /* ---------- GSAP scroll choreography ---------- */
  if(window.gsap && window.ScrollTrigger && !reduced){
    var rtl = function(){ return document.documentElement.dir === "rtl"; };

    /* hero pinned transformation */
    gsap.set(heroVisual, { yPercent: 0 });
    gsap.set("#heroSceneCopy", { y: 70 });
    var heroTl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: "#heroWrap", start: "top top", end: "bottom bottom", scrub: 0.85,
        onUpdate: function(self){
          heroProgress = self.progress;
          var away = self.progress > 0.58;
          if(away !== document.documentElement.hasAttribute("data-compass-away")){
            document.documentElement.toggleAttribute("data-compass-away", away);
            document.dispatchEvent(new Event("dl:compass-away"));
          }
          heroDarkMix = clamp01((self.progress - 0.50) / 0.14) *
                        clamp01((1 - self.progress) / 0.05);
          updateHeaderTheme();
        },
        onLeave: function(){ heroDarkMix = 0; updateHeaderTheme(); },
        onLeaveBack: function(){ heroDarkMix = 0; updateHeaderTheme(); }
      }
    });
    heroTl
      .fromTo("#heroCopy", { y: 0, opacity: 1 }, { y: -130, opacity: 0, duration: 2.4, ease: "power1.in" }, 0.6)
      .fromTo("#heroSide", { y: 0, opacity: 1 }, { y: -60, opacity: 0, duration: 1.8 }, 0.6)
      .fromTo("[data-chip]", { y: 0, opacity: 1 }, { y: -110, opacity: 0, stagger: 0.22, duration: 2 }, 0.8)
      .fromTo("#compassControls", { y: 0, opacity: 1 }, { y: 60, opacity: 0, duration: 2, ease: "power1.in" }, 0.8)
      .set("#compassControls", { pointerEvents: "none" }, 2.8)
      .to("#heroWord", { xPercent: function(){ return rtl() ? 16 : -16; }, opacity: 0.18, duration: 6 }, 0)
      .to(heroVisual, { scale: 1.14, rotation: function(){ return rtl() ? -4 : 4; }, duration: 3.2, ease: "power1.inOut" }, 0.4)
      .to("#heroShadow", { scaleX: 1.18, opacity: 0.5, duration: 3.2 }, 0.4)
      .to(heroVisual, { scale: 0.86, x: function(){ return (rtl() ? 1 : -1) * window.innerWidth * 0.20; }, yPercent: -8, duration: 3.4, ease: "power1.inOut" }, 3.4)
      .fromTo("#heroPhoto",
        { clipPath: "inset(50% 50% 50% 50% round 48px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 4.6, ease: "power2.inOut" }, 3.6)
      .fromTo("#heroPhotoImg", { scale: 1.34 }, { scale: 1.05, duration: 6 }, 3.6)
      .to(heroVisual, { scale: 0.38, opacity: 0, rotation: function(){ return rtl() ? -14 : 14; }, duration: 2.8, ease: "power1.in" }, 5.6)
      .to("#heroShadow", { opacity: 0, duration: 2 }, 5.8)
      .fromTo("#heroSceneCopy", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 2.4, ease: "power2.out" }, 7.4)
      .set("#heroSceneCopy", { pointerEvents: "auto" }, 9)
      .to("#heroPhotoImg", { scale: 1.16, yPercent: 4, duration: 2.6 }, 9.8)
      .to("#heroSceneCopy", { y: -54, opacity: 0.92, duration: 2.6 }, 9.8);

    /* hero mouse depth */
    var layers = document.querySelectorAll("#heroVisual .layer[data-depth]");
    var layerTo = [];
    layers.forEach(function(l){
      layerTo.push({
        d: +l.getAttribute("data-depth"),
        x: gsap.quickTo(l, "x", { duration: 0.9, ease: "power3.out" }),
        y: gsap.quickTo(l, "y", { duration: 0.9, ease: "power3.out" })
      });
    });
    var chipTo = [];
    document.querySelectorAll("[data-chip]").forEach(function(c, i){
      chipTo.push({
        el: c,
        f: [0.5, 0.85, 0.65][i] || 0.6,
        x: gsap.quickTo(c, "x", { duration: 1.1, ease: "power3.out" })
      });
    });
    var heroShadowEl = document.getElementById("heroShadow");
    /* Studio mouse depth: the whole floating element, its shadow and
       the flying chips drift gently with the pointer, wherever it is
       in the hero — the centred readout stays put. CSS `translate`
       composes with the GSAP scroll transform instead of fighting it,
       and the needle / particle response runs independently. */
    document.getElementById("hero").addEventListener("pointermove", function(e){
      if(heroProgress > 0.3) return;
      var nx = e.clientX / window.innerWidth - 0.5;
      var ny = e.clientY / window.innerHeight - 0.5;
      var dir = rtl() ? -1 : 1;
      layerTo.forEach(function(l){ l.x(nx * l.d * dir); l.y(ny * l.d * 0.7); });
      heroVisual.style.translate = (nx * 32 * dir).toFixed(1) + "px " + (ny * 22).toFixed(1) + "px";
      if(heroShadowEl) heroShadowEl.style.translate = (nx * -14 * dir).toFixed(1) + "px 0px";
      chipTo.forEach(function(c){
        c.x(nx * 34 * c.f * dir);
        c.el.style.translate = "0px " + (ny * 26 * c.f).toFixed(1) + "px";
      });
    });

    /* marquee speed reacts to scroll velocity (CSS animation) */
    var marqueeAnim = document.getElementById("marqueeTrack").getAnimations()[0];
    if(marqueeAnim){
      ScrollTrigger.create({
        onUpdate: function(self){
          var v = Math.min(Math.abs(self.getVelocity()) / 700, 3.4);
          marqueeAnim.playbackRate = 1 + v;
        }
      });
      setInterval(function(){
        if(marqueeAnim.playbackRate > 1) marqueeAnim.playbackRate = Math.max(1, marqueeAnim.playbackRate - 0.25);
      }, 300);
    }

    /* entrance motion — content is visible by default; only a gentle
       rise is layered on top, triggered just before the element enters.
       Opacity/visibility are never touched, so static capture, anchor
       jumps, fast scroll and scroll-back all show full content. */
    gsap.utils.toArray(".rv").forEach(function(el){
      gsap.fromTo(el, { y: 38 }, {
        y: 0, duration: 1.05, ease: "power3.out", immediateRender: false, clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 104%", once: true }
      });
    });
    gsap.utils.toArray(".rv-line > span").forEach(function(el){
      gsap.fromTo(el, { y: 46 }, {
        y: 0, duration: 1.15, ease: "power3.out", immediateRender: false, clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 104%", once: true }
      });
    });
    function countUp(el, target){
      /* final value is already in the HTML; only animate once frames run,
         so a paused frame loop can never leave a stuck 0 on screen */
      var start = null, dur = 1600;
      function step(now){
        if(start === null) start = now;
        var p = Math.min(1, (now - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e);
        if(p < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
    }
    document.querySelectorAll("[data-count]").forEach(function(el){
      ScrollTrigger.create({ trigger: el, start: "top 92%", once: true,
        onEnter: function(){ countUp(el, +el.getAttribute("data-count")); } });
    });
    document.querySelectorAll("[data-bar]").forEach(function(el){
      ScrollTrigger.create({ trigger: el, start: "top 94%", once: true,
        onEnter: function(){
          el.style.width = "0%";
          void el.offsetWidth;
          el.style.width = el.getAttribute("data-bar") + "%";
        } });
    });
    /* image parallax inside frames */
    gsap.utils.toArray("[data-plx-img]").forEach(function(img){
      gsap.fromTo(img, { yPercent: -6, scale: 1.16 }, {
        yPercent: 6, scale: 1.16, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    });
    /* floating layers */
    gsap.utils.toArray("[data-plx]").forEach(function(el){
      var v = +el.getAttribute("data-plx");
      var rot = el.classList.contains("p-second") ? (el.closest(".kb") ? -3 : 3) : 0;
      gsap.fromTo(el, { y: -v, rotation: rot }, {
        y: v, rotation: rot, ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 }
      });
    });
    /* ghost titles drift */
    gsap.utils.toArray("[data-ghost]").forEach(function(el){
      gsap.fromTo(el, { xPercent: function(){ return rtl() ? 6 : -6; } }, {
        xPercent: function(){ return rtl() ? -10 : 10; }, ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.7 }
      });
    });
    /* act: pinned frame expands from card to near-fullscreen,
       headline dissolves upward as the image takes the stage */
    var actTl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: "#actPinWrap", start: "top top", end: "bottom bottom", scrub: 0.8 }
    });
    actTl
      .fromTo("#actFrame",
        { clipPath: "inset(16% 14% round 44px)", scale: 0.94 },
        { clipPath: "inset(0% 0% round 26px)", scale: 1, duration: 5, ease: "power1.inOut" }, 0)
      .fromTo(".act-stage .sec-head", { y: 0, opacity: 1 }, { y: -70, opacity: 0.12, duration: 3.4 }, 0.4)
      .fromTo(".act-cap", { y: 26, opacity: 0.35 }, { y: 0, opacity: 1, duration: 2.4 }, 3.4)
      .fromTo("#actFrame .frame-tag", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.8 }, 3.8);

    /* orbit: rings counter-rotate under scroll, pills arrive radially */
    ScrollTrigger.create({
      trigger: "#orbitSec", start: "top bottom", end: "bottom top", scrub: 0.7,
      onUpdate: function(self){ orbitProgress = self.progress; }
    });
    gsap.fromTo("#orbitStage", { scale: 0.82, rotation: function(){ return rtl() ? 7 : -7; } }, {
      scale: 1, rotation: 0, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: "#orbitSec", start: "top 92%", end: "top 18%", scrub: 0.7 }
    });
    /* xPercent/yPercent carry the CSS translate(-50%,-50%) centering through
       the tween; animating x/y alone would zero it and shift every pill
       right/down by half its size at rest */
    gsap.utils.toArray("[data-orbit-pill]").forEach(function(pill, i){
      var ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
      gsap.fromTo(pill, {
        xPercent: -50, yPercent: -50,
        x: Math.cos(ang) * -150, y: Math.sin(ang) * -150, scale: 0.7, opacity: 0
      }, {
        xPercent: -50, yPercent: -50,
        x: 0, y: 0, scale: 1, opacity: 1, ease: "power2.out", immediateRender: false,
        scrollTrigger: { trigger: "#orbitStage", start: "top 88%", end: "top 30%", scrub: 0.65 }
      });
    });
    gsap.fromTo(".orbit-core", { xPercent: -50, yPercent: -50, scale: 0.72 }, {
      xPercent: -50, yPercent: -50, scale: 1, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: "#orbitStage", start: "top 90%", end: "top 34%", scrub: 0.65 }
    });

    /* products: media unclips while body slides in; exit settles back */
    gsap.utils.toArray(".product").forEach(function(prod, idx){
      var media = prod.querySelector(".p-photo-wrap");
      var body = prod.querySelector(".p-body");
      var dir = (idx % 2 === 0 ? 1 : -1) * (rtl() ? 1 : -1);
      gsap.fromTo(media,
        { clipPath: "inset(12% 8% round 40px)", scale: 0.96 },
        { clipPath: "inset(0% 0% round 32px)", scale: 1, ease: "none", immediateRender: false,
          scrollTrigger: { trigger: prod, start: "top 96%", end: "top 30%", scrub: 0.7 } });
      gsap.fromTo(body, { x: 70 * dir, opacity: 0.25 }, {
        x: 0, opacity: 1, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: prod, start: "top 94%", end: "top 34%", scrub: 0.7 } });
      gsap.fromTo(prod, { scale: 1 }, {
        scale: 0.985, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: prod, start: "bottom 92%", end: "bottom 30%", scrub: 0.7 } });
    });

    /* KB4UD phone: rises into the scene with the media unclip, then a
       light counter-parallax while the scene passes. Entrance lives on
       the stage, parallax on its inner wrapper, float on the next layer
       in, and hover on the button itself — no transform fights. */
    var kbPhoneStage = document.getElementById("kbPhoneStage");
    if(kbPhoneStage){
      gsap.fromTo(kbPhoneStage,
        { y: 74, opacity: 0.25, rotation: function(){ return rtl() ? 2.5 : -2.5; } },
        { y: 0, opacity: 1, rotation: 0, ease: "none", immediateRender: false,
          scrollTrigger: { trigger: "#kb4ud", start: "top 96%", end: "top 34%", scrub: 0.7 } });
      gsap.fromTo(kbPhoneStage.querySelector(".kb-phone-parallax"),
        { y: 22 },
        { y: -22, ease: "none", immediateRender: false,
          scrollTrigger: { trigger: "#kb4ud", start: "top bottom", end: "bottom top", scrub: 0.7 } });
    }

    /* principles rows slide from alternating sides under scrub */
    gsap.utils.toArray(".principle").forEach(function(row, i){
      var dir = (i % 2 === 0 ? 1 : -1) * (rtl() ? 1 : -1);
      gsap.fromTo(row, { x: 90 * dir, opacity: 0.3 }, {
        x: 0, opacity: 1, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: row, start: "top 102%", end: "top 58%", scrub: 0.65 } });
    });

    /* scroll-velocity skew on marquee + film cards (decays smoothly) */
    var skewSetter = gsap.quickSetter("[data-skew]", "skewY", "deg");
    var skewProxy = { skew: 0 };
    ScrollTrigger.create({
      onUpdate: function(self){
        var skew = gsap.utils.clamp(-4.5, 4.5, self.getVelocity() / -320);
        if(Math.abs(skew) > Math.abs(skewProxy.skew)){
          skewProxy.skew = skew;
          gsap.to(skewProxy, {
            skew: 0, duration: 0.9, ease: "power3.out", overwrite: true,
            onUpdate: function(){ skewSetter(skewProxy.skew); }
          });
        }
      }
    });

    /* magnetic buttons (fine pointers) */
    if(window.matchMedia("(pointer: fine)").matches){
      document.querySelectorAll(".btn, .pill, .menu-btn, .lang-btn").forEach(function(el){
        var xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
        var yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
        el.addEventListener("pointermove", function(e){
          var r = el.getBoundingClientRect();
          xTo((e.clientX - r.left - r.width / 2) * 0.22);
          yTo((e.clientY - r.top - r.height / 2) * 0.30);
        });
        el.addEventListener("pointerleave", function(){ xTo(0); yTo(0); });
      });
    }

    /* filmstrip horizontal journey */
    var track = document.getElementById("filmTrack");
    var filmDist = function(){ return Math.max(0, track.scrollWidth - window.innerWidth + 40); };
    gsap.to(track, {
      x: function(){ return (rtl() ? 1 : -1) * filmDist(); }, ease: "none",
      scrollTrigger: { trigger: "#filmWrap", start: "top top", end: "bottom bottom", scrub: 0.85, invalidateOnRefresh: true }
    });
    gsap.utils.toArray("[data-film-img]").forEach(function(img){
      gsap.fromTo(img, { xPercent: function(){ return rtl() ? 5 : -5; }, scale: 1.14 },
        { xPercent: function(){ return rtl() ? -5 : 5; }, scale: 1.14, ease: "none",
          scrollTrigger: { trigger: "#filmWrap", start: "top top", end: "bottom bottom", scrub: 0.6 } });
    });
    /* film cards breathe at alternating depths while travelling */
    gsap.utils.toArray(".film-card").forEach(function(card, i){
      gsap.fromTo(card, { y: i % 2 ? 44 : -18, rotation: i % 2 ? 1.1 : -1.1 }, {
        y: i % 2 ? -18 : 44, rotation: i % 2 ? -1.1 : 1.1, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: "#filmWrap", start: "top top", end: "bottom bottom", scrub: 0.8 } });
    });
    gsap.fromTo(".film-head", { x: function(){ return rtl() ? -60 : 60; }, opacity: 0.4 }, {
      x: 0, opacity: 1, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: "#filmWrap", start: "top 92%", end: "top 30%", scrub: 0.7 } });

    /* footer wordmark rises and its tracking settles; the end points
       stay reachable at the page bottom so it fully settles above the
       copyright line in both languages */
    gsap.fromTo("#footMark", { y: 110, opacity: 0.2 }, {
      y: 0, opacity: 1, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: "#footMark", start: "top 106%", end: "top 82%", scrub: 0.6 }
    });
    gsap.fromTo("#footMark .word", { letterSpacing: "0.14em" }, {
      letterSpacing: "0.01em", ease: "none", immediateRender: false,
      scrollTrigger: { trigger: "#footMark", start: "top 106%", end: "top 80%", scrub: 0.6 }
    });
    gsap.fromTo(".foot-cta h2", { y: 60, opacity: 0.3 }, {
      y: 0, opacity: 1, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: "footer", start: "top 96%", end: "top 44%", scrub: 0.65 }
    });
    /* KB4UD demo entrance: ghost and glow drift, scenarios rise, and
       controls/results arrive from opposite sides — the same system
       as the TRIVONAR demo, so the handover from the KB4UD scene and
       on to the TRIVONAR scene stays melted */
    gsap.fromTo("[data-kb-ghost]",
      { xPercent: function(){ return rtl() ? 6 : -6; } },
      { xPercent: function(){ return rtl() ? -10 : 10; }, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: ".tool-sec", start: "top bottom", end: "bottom top", scrub: 0.7 } });
    gsap.fromTo("[data-kb-glow]", { y: -70 }, { y: 90, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: ".tool-sec", start: "top bottom", end: "bottom top", scrub: 0.7 } });
    gsap.fromTo(".tool-sec .scenarios", { y: 34, opacity: 0.3 }, {
      y: 0, opacity: 1, ease: "none", immediateRender: false,
      scrollTrigger: { trigger: ".tool-sec .scenarios", start: "top 102%", end: "top 62%", scrub: 0.6 } });
    gsap.fromTo(".tool-sec .controls",
      { x: function(){ return rtl() ? 56 : -56; }, opacity: 0.35 },
      { x: 0, opacity: 1, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: ".tool-grid", start: "top 96%", end: "top 34%", scrub: 0.65 } });
    gsap.fromTo(".tool-sec .results",
      { x: function(){ return rtl() ? -56 : 56; }, opacity: 0.35 },
      { x: 0, opacity: 1, ease: "none", immediateRender: false,
        scrollTrigger: { trigger: ".tool-grid", start: "top 96%", end: "top 34%", scrub: 0.65 } });

    /* product media tilt toward cursor */
    if(window.matchMedia("(pointer: fine)").matches){
      document.querySelectorAll("[data-tilt]").forEach(function(media){
        var wrap = media.querySelector(".p-photo-wrap");
        var rX = gsap.quickTo(wrap, "rotationX", { duration: 0.8, ease: "power3.out" });
        var rY = gsap.quickTo(wrap, "rotationY", { duration: 0.8, ease: "power3.out" });
        gsap.set(wrap, { transformPerspective: 1100 });
        media.addEventListener("pointermove", function(e){
          var r = media.getBoundingClientRect();
          var nx = (e.clientX - r.left) / r.width - 0.5;
          var ny = (e.clientY - r.top) / r.height - 0.5;
          rY(nx * 5 * (rtl() ? -1 : 1)); rX(-ny * 5);
        });
        media.addEventListener("pointerleave", function(){ rX(0); rY(0); });
      });
    }
  } else {
    /* reduced motion / no GSAP: everything visible, counters final */
    document.querySelectorAll(".rv,.rv-line>span").forEach(function(el){
      el.style.opacity = "1"; el.style.transform = "none";
    });
    document.querySelectorAll("[data-count]").forEach(function(el){ el.textContent = el.getAttribute("data-count"); });
    document.querySelectorAll("[data-bar]").forEach(function(bar){ bar.style.width = bar.getAttribute("data-bar") + "%"; });
    gsap.set(heroVisual, { yPercent: 0 });
  }

  /* ---------- KB4UD app-image gallery ---------- */
  var syncGalleryLang = function(){};
  (function(){
    var dialog = document.getElementById("kbGallery");
    var phone = document.getElementById("kbPhone");
    if(!dialog || !phone) return;
    var img = document.getElementById("kbGalleryImg");
    var figure = document.getElementById("kbGalleryFigure");
    var caption = document.getElementById("kbGalleryCaption");
    var count = document.getElementById("kbGalleryCount");
    var closeBtn = document.getElementById("kbGalleryClose");
    var prevBtn = document.getElementById("kbGalleryPrev");
    var nextBtn = document.getElementById("kbGalleryNext");
    var backdrop = document.getElementById("kbGalleryBackdrop");
    var thumbs = Array.prototype.slice.call(dialog.querySelectorAll(".kb-gallery-thumb"));
    var pageRegions = ["header", "menu", "top", "contact"].map(function(id){ return document.getElementById(id); }).filter(Boolean);
    var index = 0, lastOpener = null, closing = false;

    function showSlide(next, step, animate){
      index = (next + thumbs.length) % thumbs.length;
      var thumb = thumbs[index];
      thumbs.forEach(function(t, i){ t.setAttribute("aria-current", String(i === index)); });
      img.src = thumb.getAttribute("data-src-" + lang);
      img.setAttribute("data-alt-ar", thumb.getAttribute("data-alt-ar"));
      img.setAttribute("data-alt-en", thumb.getAttribute("data-alt-en"));
      img.alt = thumb.getAttribute("data-alt-" + lang);
      caption.textContent = thumb.getAttribute("data-caption-" + lang);
      count.textContent = (index + 1) + " / " + thumbs.length;
      if(animate && !reduced && window.gsap){
        var sign = step > 0 ? (lang === "ar" ? -1 : 1) : (lang === "ar" ? 1 : -1);
        gsap.fromTo(img, { x: 38 * sign, opacity: 0.55, scale: 0.985 },
          { x: 0, opacity: 1, scale: 1, duration: 0.52, ease: "power3.out", clearProps: "transform,opacity" });
        gsap.fromTo(caption, { y: 8, opacity: 0.55 },
          { y: 0, opacity: 1, duration: 0.45, ease: "power3.out", clearProps: "transform,opacity" });
        /* if the animation ticker stalls, never leave the slide faded */
        window.setTimeout(function(){ gsap.set([img, caption], { clearProps: "transform,opacity" }); }, 650);
      }
    }
    syncGalleryLang = function(){
      var raw = phone.querySelector(".kb-phone-screen img");
      if(raw) raw.src = raw.getAttribute("data-src-" + lang);
      thumbs.forEach(function(t){
        var mini = t.querySelector("img");
        if(mini) mini.src = mini.getAttribute("data-src-" + lang);
      });
      showSlide(index, 1, false);
    };

    function cleanup(){
      document.body.classList.remove("gallery-open");
      pageRegions.forEach(function(el){ el.removeAttribute("inert"); });
      if(lenis) lenis.start();
      closing = false;
      if(lastOpener && document.contains(lastOpener)) lastOpener.focus({ preventScroll: true });
      lastOpener = null;
    }
    function finishClose(){
      if(!dialog.open && !dialog.hasAttribute("open")) return;
      if(window.gsap) gsap.set(dialog, { clearProps: "transform,opacity" });
      if(dialog.open) dialog.close();
      else { dialog.removeAttribute("open"); cleanup(); }
    }
    function requestClose(){
      if(!dialog.open && !dialog.hasAttribute("open")) return;
      if(closing) return;
      closing = true;
      if(!reduced && window.gsap){
        gsap.to(dialog, { y: 18, scale: 0.97, opacity: 0, duration: 0.32, ease: "power2.in",
          onComplete: finishClose });
        /* close on time even if the animation ticker stalls */
        window.setTimeout(finishClose, 400);
      } else finishClose();
    }
    function openGallery(opener){
      if(dialog.open || dialog.hasAttribute("open")) return;
      lastOpener = opener;
      closing = false;
      showSlide(0, 1, false);
      if(typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
      document.body.classList.add("gallery-open");
      pageRegions.forEach(function(el){ el.setAttribute("inert", ""); });
      if(lenis) lenis.stop();
      /* focus after the opening key/click finishes, so the same
         Enter/Space press cannot leak onto the close button */
      window.setTimeout(function(){ if(dialog.open || dialog.hasAttribute("open")) closeBtn.focus({ preventScroll: true }); }, 0);
      if(!reduced && window.gsap){
        /* visible from the first frame; motion is a settle, not a fade-in */
        gsap.fromTo(dialog, { y: 22, scale: 0.975, opacity: 0.96 },
          { y: 0, scale: 1, opacity: 1, duration: 0.55, ease: "power3.out", clearProps: "transform,opacity" });
        gsap.fromTo([img, caption], { y: 18, opacity: 0.55 },
          { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.07, clearProps: "transform,opacity" });
        window.setTimeout(function(){
          if(!closing) gsap.set([dialog, img, caption], { clearProps: "transform,opacity" });
        }, 750);
      }
    }

    phone.addEventListener("click", function(){ openGallery(phone); });
    closeBtn.addEventListener("click", requestClose);
    prevBtn.addEventListener("click", function(){ showSlide(index - 1, -1, true); });
    nextBtn.addEventListener("click", function(){ showSlide(index + 1, 1, true); });
    thumbs.forEach(function(thumb, i){
      thumb.addEventListener("click", function(){ showSlide(i, i >= index ? 1 : -1, true); });
    });
    dialog.addEventListener("click", function(e){ if(e.target === dialog || e.target === backdrop) requestClose(); });
    dialog.addEventListener("cancel", function(e){ e.preventDefault(); requestClose(); });
    dialog.addEventListener("close", cleanup);
    dialog.addEventListener("keydown", function(e){
      if(e.key === "Tab"){
        var focusables = [closeBtn, prevBtn, nextBtn].concat(thumbs);
        var first = focusables[0], last = focusables[focusables.length - 1];
        if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
        else if(focusables.indexOf(document.activeElement) === -1){ e.preventDefault(); first.focus(); }
      }
      else if(e.key === "ArrowLeft"){ e.preventDefault(); showSlide(index + (lang === "ar" ? 1 : -1), lang === "ar" ? 1 : -1, true); }
      else if(e.key === "ArrowRight"){ e.preventDefault(); showSlide(index + (lang === "ar" ? -1 : 1), lang === "ar" ? -1 : 1, true); }
      else if(e.key === "Home"){ e.preventDefault(); showSlide(0, -1, true); }
      else if(e.key === "End"){ e.preventDefault(); showSlide(thumbs.length - 1, 1, true); }
      else if(e.key === "Escape"){ e.preventDefault(); requestClose(); }
    });

    /* swipe between the two store images */
    var swipe = null;
    figure.addEventListener("pointerdown", function(e){ swipe = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    figure.addEventListener("pointerup", function(e){
      if(!swipe || e.pointerId !== swipe.id) return;
      var dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
      swipe = null;
      if(Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      var step = dx < 0 ? (lang === "ar" ? -1 : 1) : (lang === "ar" ? 1 : -1);
      showSlide(index + step, step, true);
    });
    figure.addEventListener("pointercancel", function(){ swipe = null; });

    /* warm the forecast artwork before the first open */
    var warmed = false;
    [phone].forEach(function(el){
      ["pointerenter", "focus"].forEach(function(ev){
        el.addEventListener(ev, function(){
          if(warmed) return; warmed = true;
          var pre = new Image(); pre.src = thumbs[1].getAttribute("data-src-" + lang);
        });
      });
    });
  })();

  /* ---------- budget tool (animated) ---------- */
  var ids = ["income","expenses","installments","price","savePct","horizon"];
  var inputs = {}, outputs = {};
  ids.forEach(function(id){
    inputs[id] = document.getElementById(id);
    outputs[id] = document.getElementById(id + "Out");
    inputs[id].addEventListener("input", function(){ clearScenarios(); updateTool(true); });
  });
  var scenarios = {
    car:     { income:12000, expenses:5500, installments:2750, price:90000,  savePct:70, horizon:60 },
    phone:   { income:9000,  expenses:4500, installments:1200, price:4500,   savePct:60, horizon:24 },
    home:    { income:22000, expenses:9000, installments:3500, price:180000, savePct:75, horizon:96 },
    project: { income:16000, expenses:7000, installments:2000, price:60000,  savePct:65, horizon:48 }
  };
  var scenBtns = document.querySelectorAll("[data-scenario]");
  function clearScenarios(){ scenBtns.forEach(function(b){ b.setAttribute("aria-pressed","false"); }); }
  scenBtns.forEach(function(btn){
    btn.addEventListener("click", function(){
      clearScenarios();
      btn.setAttribute("aria-pressed","true");
      var s = scenarios[btn.getAttribute("data-scenario")];
      ids.forEach(function(id){ inputs[id].value = s[id]; });
      updateTool(true);
    });
  });

  function fmt(n){ return Math.round(n).toLocaleString("en-US"); }
  function money(n){ return (n < 0 ? "-$" : "$") + fmt(Math.abs(n)); }
  function monthsAr(n){
    if(n === 1) return "شهر واحد";
    if(n === 2) return "شهران";
    if(n >= 3 && n <= 10) return n + " أشهر";
    return n + " شهرًا";
  }
  function fill(input){
    var pct = (input.value - input.min) / (input.max - input.min) * 100;
    input.style.setProperty("--fill", pct + "%");
  }
  var verdict = document.getElementById("verdict");
  var shown = { surplus: 0, ratio: 0, saved: 0 };
  function renderStats(){
    document.getElementById("statSurplus").textContent = money(shown.surplus);
    document.getElementById("statRatio").innerHTML = Math.round(shown.ratio) + "<small>%</small>";
    document.getElementById("statSaved").textContent = money(shown.saved);
  }
  function updateTool(animate){
    ids.forEach(function(id){ fill(inputs[id]); });
    var income = +inputs.income.value, expenses = +inputs.expenses.value,
        inst = +inputs.installments.value, price = +inputs.price.value,
        savePct = +inputs.savePct.value, horizon = +inputs.horizon.value;
    outputs.income.textContent = money(income);
    outputs.expenses.textContent = money(expenses);
    outputs.installments.textContent = money(inst);
    outputs.price.textContent = money(price);
    outputs.savePct.textContent = savePct + "%";
    outputs.horizon.textContent = lang === "ar" ? monthsAr(horizon) : horizon + " mo";

    var surplus = income - expenses - inst;
    var ratio = income > 0 ? inst / income * 100 : 0;
    var monthlySave = Math.max(0, surplus) * savePct / 100;
    var saved = monthlySave * horizon;
    var monthsToGoal = monthlySave > 0 ? Math.ceil(price / monthlySave) : Infinity;

    var nowMs = Date.now();
    var rapid = updateTool._last && (nowMs - updateTool._last < 700);
    updateTool._last = nowMs;
    if(!reduced && animate && !rapid){
      var fromS = { surplus: shown.surplus, ratio: shown.ratio, saved: shown.saved };
      /* render the true final values first: if the frame loop is paused
         (hidden tab, throttling) the numbers on screen are still correct,
         and the count animation only takes over once frames actually run */
      shown.surplus = surplus; shown.ratio = ratio; shown.saved = saved; renderStats();
      if(updateTool._t) cancelAnimationFrame(updateTool._t);
      var t1 = null;
      var stepS = function(now){
        if(t1 === null) t1 = now;
        var p = Math.min(1, (now - t1) / 650);
        var e = 1 - Math.pow(1 - p, 3);
        shown.surplus = fromS.surplus + (surplus - fromS.surplus) * e;
        shown.ratio = fromS.ratio + (ratio - fromS.ratio) * e;
        shown.saved = fromS.saved + (saved - fromS.saved) * e;
        renderStats();
        if(p < 1) updateTool._t = requestAnimationFrame(stepS);
      };
      updateTool._t = requestAnimationFrame(stepS);
    } else {
      if(updateTool._t) cancelAnimationFrame(updateTool._t);
      shown.surplus = surplus; shown.ratio = ratio; shown.saved = saved; renderStats();
    }

    var msg;
    if(surplus <= 0){
      msg = lang === "ar"
        ? "الفائض الحالي <span class='gold'>لا يغطي ادخارًا</span> — خفّف المصروفات أو الالتزامات أولًا، ثم أعد تجربة السيناريو."
        : "Your current surplus <span class='gold'>leaves nothing to save</span> — ease spending or commitments first, then try the scenario again.";
    } else if(monthsToGoal <= horizon){
      msg = lang === "ar"
        ? "تصل إلى هدفك خلال <span class='gold'>" + monthsAr(monthsToGoal) + "</span> بادخار " + money(monthlySave) + " شهريًا — داخل أفق التوقع الذي اخترته."
        : "You reach your goal in <span class='gold'>" + monthsToGoal + " months</span> by saving " + money(monthlySave) + " a month — inside your chosen horizon.";
    } else {
      msg = lang === "ar"
        ? "بهذا الإيقاع تحتاج <span class='gold'>" + monthsAr(monthsToGoal) + "</span> للوصول إلى الهدف. ارفع نسبة الادخار أو خفّف الالتزامات لتقصير الطريق."
        : "At this pace you need <span class='gold'>" + monthsToGoal + " months</span> to reach the goal. Raise the saving share or ease commitments to shorten the road.";
    }
    if(ratio > 40 && surplus > 0){
      msg += lang === "ar" ? " تنبيه: التزاماتك تتجاوز 40% من دخلك."
                           : " Note: your commitments exceed 40% of income.";
    }
    if(verdict.innerHTML !== msg){
      verdict.innerHTML = msg;
    }
    var level = (surplus <= 0 || ratio > 50) ? "bad"
              : (ratio > 35 || monthsToGoal > horizon) ? "warn" : "ok";
    var badge = document.getElementById("verdictBadge");
    badge.setAttribute("data-level", level);
    document.getElementById("verdictBadgeText").textContent =
      lang === "ar" ? (level === "bad" ? "خطر" : level === "warn" ? "ضاغط" : "مريح")
                    : (level === "bad" ? "At risk" : level === "warn" ? "Tight" : "Comfortable");

    /* chart */
    var padL = 8, padR = 552, base = 216, top = 18;
    var maxY = Math.max(price, saved) * 1.12 || 1;
    function X(m){ return padL + (padR - padL) * (m / horizon); }
    function Y(v){ return base - (base - top) * (v / maxY); }
    var pts = [];
    for(var m = 0; m <= horizon; m += Math.max(1, Math.floor(horizon / 40))){
      pts.push([X(m), Y(monthlySave * m)]);
    }
    pts.push([X(horizon), Y(saved)]);
    var line = pts.map(function(p,i){ return (i===0?"M":"L") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
    document.getElementById("saveLine").setAttribute("d", line);
    document.getElementById("saveArea").setAttribute("d", line + " L" + padR + " " + base + " L" + padL + " " + base + " Z");
    var pl = document.getElementById("priceLine");
    pl.setAttribute("y1", Y(price)); pl.setAttribute("y2", Y(price));
    var dot = document.getElementById("goalDot");
    if(monthsToGoal <= horizon){
      dot.style.display = "";
      dot.setAttribute("cx", X(monthsToGoal));
      dot.setAttribute("cy", Y(price));
    } else {
      dot.style.display = "none";
    }
  }

  /* ---------- language ---------- */
  var langBtn = document.getElementById("langBtn");
  function setLang(next){
    lang = next;
    try { sessionStorage.setItem("dl-language", next); } catch(e) {}
    try { if(window.parent !== window) window.parent.DLReviewLanguage = next; } catch(e) {}
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-ar]").forEach(function(el){
      el.textContent = el.getAttribute("data-" + next);
    });
    document.querySelectorAll("[data-alt-ar]").forEach(function(el){
      el.alt = el.getAttribute("data-alt-" + next);
    });
    document.querySelectorAll("[data-aria-ar]").forEach(function(el){
      el.setAttribute("aria-label", el.getAttribute("data-aria-" + next));
    });
    document.querySelectorAll("[data-href-ar]").forEach(function(el){
      el.setAttribute("href", el.getAttribute("data-href-" + next));
    });
    syncGalleryLang();
    document.title = next === "ar" ? "Decision Leaders | اعرف الأثر قبل أن تقرّر" : "Decision Leaders | See the impact before you decide";
    langBtn.textContent = next === "ar" ? "EN" : "عربي";
    langBtn.setAttribute("aria-label", next === "ar" ? "Switch to English" : "التبديل إلى العربية");
    menuBtn.setAttribute("aria-label", next === "ar" ? "القائمة" : "Menu");
    document.getElementById("chart").setAttribute("aria-label", next === "ar" ? "رسم توقع الادخار" : "Savings forecast chart");
    document.getElementById("scenarios").setAttribute("aria-label", next === "ar" ? "السيناريوهات" : "Scenarios");
    if(window.__dlCompassSetLang) window.__dlCompassSetLang(next === "ar");
    updateTool(false);
    if(window.ScrollTrigger) ScrollTrigger.refresh();
  }
  langBtn.addEventListener("click", function(){ setLang(lang === "ar" ? "en" : "ar"); });

  var remembered = "en";
  try { remembered = sessionStorage.getItem("dl-language") || remembered; } catch(e) {}
  try { if(window.parent !== window && window.parent.DLReviewLanguage) remembered = window.parent.DLReviewLanguage; } catch(e) {}
  setLang(remembered === "ar" ? "ar" : "en");
  if(window.ScrollTrigger) setTimeout(function(){ ScrollTrigger.refresh(); }, 350);
})();

