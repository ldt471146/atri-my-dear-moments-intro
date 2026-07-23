(() => {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasST = typeof window.ScrollTrigger !== "undefined";

  if (hasGSAP && hasST) {
    gsap.registerPlugin(ScrollTrigger);
  }

  if (window.lucide) {
    window.lucide.createIcons({ attrs: { "stroke-width": 1.5 } });
  }

  /* ---------- Boot ---------- */
  const boot = document.getElementById("boot");
  const bootLog = document.getElementById("boot-log");
  const bootBar = document.getElementById("boot-bar");
  const lines = [
    "> INIT ATRI.OS ...",
    "> LOAD MEMORY_BANKS ...... OK",
    "> CALIBRATE OPTICS ...... CYAN",
    "> IMPORT VISUAL_PACK ...... OK",
    "> SEA_LEVEL_SENSOR ...... +1.84m",
    "> HEART_MODULE ...... NOT FOUND",
    "> EMOTION_EMULATOR ...... ONLINE",
    "> PERFORMANCE LEVEL ...... MAX",
    "> OPEN SUMMER_SIGNAL ......",
  ];

  document.body.classList.add("is-booting");

  function wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function runBoot() {
    if (!boot || !bootLog || !bootBar) {
      finishBoot();
      return;
    }

    if (reduced) {
      bootLog.textContent = lines.join("\n");
      bootBar.style.width = "100%";
      finishBoot();
      return;
    }

    for (let i = 0; i < lines.length; i++) {
      bootLog.textContent += (i ? "\n" : "") + lines[i];
      if (hasGSAP) {
        gsap.to(bootBar, { width: `${((i + 1) / lines.length) * 100}%`, duration: 0.12, ease: "none" });
      } else {
        bootBar.style.width = `${((i + 1) / lines.length) * 100}%`;
      }
      await wait(70 + Math.random() * 55);
    }
    await wait(220);
    finishBoot();
  }

  function finishBoot() {
    if (boot) boot.classList.add("is-done");
    document.body.classList.remove("is-booting");
    document.body.classList.add("is-ready");
    if (hasGSAP && !reduced) {
      gsap.from("main", { opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.05 });
    }
    initMotion();
    revealVisible();
  }

  /* ---------- Cursor ---------- */
  const cursor = document.querySelector(".cursor");
  const dot = document.querySelector(".cursor__dot");
  const ring = document.querySelector(".cursor__ring");
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;

  function initCursor() {
    if (!cursor || !dot || !ring || coarse || reduced) return;

    window.addEventListener(
      "pointermove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        ocean.wake(mx, my);
      },
      { passive: true }
    );

    const hoverSel = "a, button, [data-magnetic], [data-magnetic-soft], .feature, .world__card, .moment, .atri__thumb, .story__shots img";
    document.querySelectorAll(hoverSel).forEach((el) => {
      el.addEventListener("pointerenter", () => {
        cursor.classList.add("is-hover");
        if (el.classList.contains("btn--coral") || el.closest("#atri") || el.closest(".moment")) {
          cursor.classList.add("is-emotion");
        }
      });
      el.addEventListener("pointerleave", () => {
        cursor.classList.remove("is-hover", "is-emotion");
      });
    });

    const tick = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Magnetic ---------- */
  function initMagnetic() {
    if (coarse || reduced) return;
    document.querySelectorAll("[data-magnetic], [data-magnetic-soft]").forEach((el) => {
      const strength = el.hasAttribute("data-magnetic-soft") ? 10 : 16;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${(x / r.width) * strength}px, ${(y / r.height) * strength}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* ---------- Reveal (fallback) ---------- */
  let observer;
  function initRevealFallback() {
    const nodes = document.querySelectorAll("[data-reveal], [data-reveal-stagger]");
    if (reduced) {
      nodes.forEach((n) => n.classList.add("is-in"));
      return;
    }
    if (hasGSAP) return;
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    nodes.forEach((n) => observer.observe(n));
  }

  function revealVisible() {
    document.querySelectorAll("[data-reveal], [data-reveal-stagger]").forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92) n.classList.add("is-in");
    });
  }

  /* ---------- GSAP Motion ---------- */
  function initMotion() {
    if (!hasGSAP || reduced) {
      document.querySelectorAll("[data-reveal], [data-reveal-stagger]").forEach((n) => n.classList.add("is-in"));
      return;
    }

    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 48, filter: "blur(10px)" },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none none",
          },
          onStart: () => el.classList.add("is-in"),
        }
      );
    });

    document.querySelectorAll("[data-reveal-stagger]").forEach((wrap) => {
      const lines = wrap.querySelectorAll(".line");
      gsap.fromTo(
        lines,
        { autoAlpha: 0, y: 56, filter: "blur(12px)" },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 1.15,
          stagger: 0.12,
          ease: "power4.out",
          scrollTrigger: {
            trigger: wrap,
            start: "top 85%",
            toggleActions: "play none none none",
          },
          onStart: () => wrap.classList.add("is-in"),
        }
      );
    });

    // Parallax images
    document.querySelectorAll("[data-parallax]").forEach((img) => {
      const speed = parseFloat(img.getAttribute("data-parallax") || "0.12");
      gsap.to(img, {
        yPercent: speed * 100,
        ease: "none",
        scrollTrigger: {
          trigger: img.closest("section") || img.parentElement,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    // Floating portraits
    document.querySelectorAll("[data-float]").forEach((img) => {
      gsap.to(img, {
        y: -12,
        duration: 3.2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
      gsap.to(img, {
        scale: 1.03,
        duration: 5.5,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    });

    // Ken burns on moment images
    document.querySelectorAll("[data-kenburns]").forEach((img, i) => {
      gsap.fromTo(
        img,
        { scale: 1.05, xPercent: i % 2 === 0 ? -2 : 2 },
        {
          scale: 1.18,
          xPercent: i % 2 === 0 ? 2 : -2,
          ease: "none",
          scrollTrigger: {
            trigger: img.closest(".moment") || img,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    });

    // World cards stagger enter
    gsap.from(".world__card", {
      autoAlpha: 0,
      y: 60,
      rotateZ: 1.5,
      stagger: 0.14,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: "#world-strip",
        start: "top 80%",
      },
    });

    // Feature cards
    gsap.from(".feature", {
      autoAlpha: 0,
      y: 50,
      stagger: 0.12,
      duration: 0.95,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".features__grid",
        start: "top 82%",
      },
    });

    // Story visual clip reveal
    const storyVisual = document.querySelector(".story__visual");
    if (storyVisual) {
      gsap.from(storyVisual, {
        clipPath: "inset(12% 12% 12% 12%)",
        autoAlpha: 0.4,
        duration: 1.3,
        ease: "power3.out",
        scrollTrigger: {
          trigger: storyVisual,
          start: "top 80%",
        },
      });
    }

    // Hero entrance after boot
    gsap.from(".hero__frame", {
      autoAlpha: 0,
      x: 60,
      rotateZ: 2,
      duration: 1.3,
      ease: "power3.out",
      delay: 0.15,
    });

    gsap.from(".hero__bg-img", {
      scale: 1.2,
      duration: 2.2,
      ease: "power2.out",
    });

    // Horizontal drift on world strip while scrolling (desktop)
    if (window.innerWidth >= 900) {
      gsap.to(".world__card--offset", {
        y: -30,
        ease: "none",
        scrollTrigger: {
          trigger: "#world",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }

    // CTA pulse on coral button
    gsap.to(".btn--coral", {
      boxShadow: "0 0 36px oklch(0.72 0.14 25 / 0.45)",
      duration: 1.6,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
  }

  /* ---------- Scroll chrome ---------- */
  const nav = document.getElementById("nav");
  const railProgress = document.getElementById("rail-progress");
  const railLabel = document.getElementById("rail-label");
  const sections = [...document.querySelectorAll("[data-section]")];

  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? window.scrollY / max : 0;
    if (nav) nav.classList.toggle("is-solid", window.scrollY > 40);
    if (railProgress) railProgress.style.height = `${p * 100}%`;

    let active = sections[0];
    for (const s of sections) {
      if (s.getBoundingClientRect().top <= window.innerHeight * 0.35) active = s;
    }
    if (railLabel && active) railLabel.textContent = active.dataset.section || "00";
    ocean.setIntensity(p);
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    const toggle = document.getElementById("menu-toggle");
    const panel = document.getElementById("mobile-nav");
    if (!toggle || !panel) return;
    toggle.addEventListener("click", () => {
      const open = panel.hasAttribute("hidden");
      if (open) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", String(open));
    });
    panel.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        panel.setAttribute("hidden", "");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Portrait gallery ---------- */
  function initGallery() {
    const main = document.querySelector(".atri__img");
    const thumbs = document.querySelectorAll(".atri__thumb");
    if (!main || !thumbs.length) return;

    thumbs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = btn.getAttribute("data-src");
        if (!src || main.getAttribute("src") === src) return;
        thumbs.forEach((t) => t.classList.remove("is-active"));
        btn.classList.add("is-active");

        if (hasGSAP && !reduced) {
          gsap.to(main, {
            autoAlpha: 0,
            scale: 1.04,
            duration: 0.25,
            ease: "power2.in",
            onComplete: () => {
              main.src = src;
              gsap.fromTo(
                main,
                { autoAlpha: 0, scale: 1.06 },
                { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power2.out" }
              );
            },
          });
        } else {
          main.src = src;
        }
      });
    });
  }

  /* ---------- Ocean canvas ---------- */
  const ocean = (() => {
    const canvas = document.getElementById("ocean");
    if (!canvas) {
      return { wake() {}, setIntensity() {}, start() {} };
    }
    const ctx = canvas.getContext("2d", { alpha: true });
    let w = 0;
    let h = 0;
    let dpr = 1;
    let t = 0;
    let intensity = 0.35;
    let raf = 0;
    const waves = [];
    const particles = [];
    const wakes = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      waves.length = 0;
      particles.length = 0;
      for (let i = 0; i < 6; i++) {
        waves.push({
          amp: 10 + i * 7,
          len: 0.0028 + i * 0.0011,
          speed: 0.0045 + i * 0.0016,
          y: h * (0.5 + i * 0.07),
          phase: Math.random() * Math.PI * 2,
          alpha: 0.035 + i * 0.012,
        });
      }
      const count = Math.floor((w * h) / 14000);
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.8 + 0.35,
          s: Math.random() * 0.35 + 0.08,
          a: Math.random() * 0.4 + 0.08,
          tw: Math.random() * Math.PI * 2,
        });
      }
    }

    function wake(x, y) {
      if (reduced) return;
      wakes.push({ x, y, r: 6, life: 1 });
      if (wakes.length > 24) wakes.shift();
    }

    function setIntensity(p) {
      intensity = 0.22 + Math.sin(p * Math.PI) * 0.5 + p * 0.18;
    }

    function drawBackground() {
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "oklch(0.14 0.035 235 / 0.35)");
      g.addColorStop(0.55, "oklch(0.12 0.03 240 / 0.2)");
      g.addColorStop(1, "oklch(0.1 0.028 245 / 0.45)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    function drawWaves() {
      for (const wave of waves) {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 7) {
          const y =
            wave.y +
            Math.sin(x * wave.len + t * wave.speed * 60 + wave.phase) * wave.amp * intensity +
            Math.sin(x * wave.len * 2.2 - t * 0.9 + wave.phase) * wave.amp * 0.4 * intensity;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = `oklch(0.55 0.07 210 / ${wave.alpha * intensity})`;
        ctx.fill();
      }
    }

    function drawParticles() {
      for (const p of particles) {
        p.tw += 0.025;
        p.x += Math.sin(p.tw) * 0.22 * intensity;
        p.y -= p.s * (0.7 + intensity);
        if (p.y < -4) {
          p.y = h + 4;
          p.x = Math.random() * w;
        }
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        const a = p.a * (0.45 + 0.55 * Math.sin(p.tw * 2));
        ctx.beginPath();
        ctx.fillStyle = `oklch(0.88 0.08 200 / ${a})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawWakes() {
      for (let i = wakes.length - 1; i >= 0; i--) {
        const wk = wakes[i];
        wk.life -= 0.018;
        wk.r += 2.2;
        if (wk.life <= 0) {
          wakes.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.strokeStyle = `oklch(0.82 0.11 200 / ${wk.life * 0.4})`;
        ctx.lineWidth = 1.2;
        ctx.arc(wk.x, wk.y, wk.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    function frame() {
      t += 0.016;
      drawBackground();
      if (!reduced) {
        drawWaves();
        drawParticles();
        drawWakes();
      }
      raf = requestAnimationFrame(frame);
    }

    function start() {
      resize();
      seed();
      frame();
      window.addEventListener("resize", () => {
        resize();
        seed();
        if (hasST) ScrollTrigger.refresh();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) cancelAnimationFrame(raf);
        else frame();
      });
    }

    return { wake, setIntensity, start };
  })();

  /* ---------- Init ---------- */
  ocean.start();
  initCursor();
  initMagnetic();
  initRevealFallback();
  initMenu();
  initGallery();
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  runBoot();
})();
