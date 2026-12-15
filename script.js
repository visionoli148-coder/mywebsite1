(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const initYear = () => {
    const el = $("#year");
    if (el) el.textContent = new Date().getFullYear();
  };

  const initPhoto = () => {
    const img = $("#heroPhoto");
    const fallback = $("#photoFallback");
    if (!img || !fallback) return;
    const showFallback = () => { img.style.display = "none"; fallback.style.display = "grid"; };
    const hideFallback = () => { fallback.style.display = "none"; };
    fallback.style.display = "none";
    img.addEventListener("error", showFallback);
    img.addEventListener("load", hideFallback);
    if (img.complete && img.naturalWidth === 0) showFallback();
  };

  const initParticles = () => {
    const wrap = $("#particles");
    if (!wrap) return;
    const count = 14;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "particle";
      const size = 4 + Math.random() * 8;
      p.style.width = size + "px";
      p.style.height = size + "px";
      p.style.left = Math.random() * 100 + "%";
      p.style.top = Math.random() * 100 + "%";
      p.style.setProperty("--dx", (Math.random() * 60 - 30).toFixed(0) + "px");
      p.style.setProperty("--dy", (Math.random() * 60 - 30).toFixed(0) + "px");
      p.style.setProperty("--dur", (6 + Math.random() * 7).toFixed(1) + "s");
      p.style.setProperty("--delay", (-Math.random() * 8).toFixed(1) + "s");
      wrap.appendChild(p);
    }
  };

  const initNav = () => {
    const nav = $("#navbar");
    const toggle = $("#navToggle");
    const menu = $("#navMenu");
    const links = $$(".nav-link");
    const progress = $(".scroll-progress");
    const toTop = $("#toTop");

    const closeMenu = () => {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    links.forEach((l) => l.addEventListener("click", closeMenu));

    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

    document.addEventListener("click", (e) => {
      if (!menu.contains(e.target) && !toggle.contains(e.target)) closeMenu();
    });

    window.addEventListener("resize", () => { if (window.innerWidth > 860) closeMenu(); });

    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      nav.classList.toggle("scrolled", y > 10);
      progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
      toTop.classList.toggle("show", y > 500);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });

    const sections = $$("main section[id]");
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + id));
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach((s) => spy.observe(s));
  };

  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    if (reduceMotion) { el.textContent = target; return; }
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const fillBars = (scope) => {
    $$(".bar i", scope).forEach((bar) => {
      bar.style.width = bar.dataset.level + "%";
    });
  };

  const initReveal = () => {
    const items = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => {
        el.classList.add("visible");
        fillBars(el);
        $$("[data-count]", el).forEach(animateCount);
      });
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const index = Array.from(el.parentElement.children).indexOf(el);
        el.style.transitionDelay = reduceMotion ? "0s" : Math.min(index * 0.08, 0.4) + "s";
        el.classList.add("visible");
        fillBars(el);
        $$("[data-count]", el).forEach(animateCount);
        obs.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    items.forEach((el) => io.observe(el));
  };

  const initTimeline = () => {
    $$(".t-head").forEach((btn) => {
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
      });
    });
  };

  const initFilters = () => {
    const buttons = $$(".filter");
    const cards = $$(".project-card");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const f = btn.dataset.filter;
        cards.forEach((c) => {
          const show = f === "all" || c.dataset.cat === f;
          c.classList.toggle("hide", !show);
          if (show) c.classList.add("visible");
        });
      });
    });
  };

  const initTilt = () => {
    if (!finePointer || reduceMotion) return;
    $$(".tilt").forEach((card) => {
      let frame = null;
      const reset = () => {
        card.style.transition = "transform 0.5s ease, box-shadow 0.3s, border-color 0.3s";
        card.style.transform = "";
      };
      card.addEventListener("mousemove", (e) => {
        if (!card.classList.contains("visible") && card.classList.contains("reveal")) return;
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transition = "transform 0.08s linear, box-shadow 0.3s, border-color 0.3s";
          card.style.transform = "perspective(900px) rotateX(" + (-y * 9).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg) translateY(-4px)";
        });
      });
      card.addEventListener("mouseleave", reset);
      card.addEventListener("blur", reset);
    });
  };

  const initCursor = () => {
    if (!finePointer || reduceMotion) return;
    const dot = $(".cursor-dot");
    const ring = $(".cursor-ring");
    if (!dot || !ring) return;
    document.body.classList.add("has-cursor");

    let mx = -100, my = -100, rx = -100, ry = -100;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
    }, { passive: true });

    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    const hoverSel = "a, button, .chip, .card, .t-head";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(hoverSel)) ring.classList.add("hover");
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(hoverSel)) ring.classList.remove("hover");
    });
    document.addEventListener("mouseleave", () => { dot.style.opacity = "0"; ring.style.opacity = "0"; });
    document.addEventListener("mouseenter", () => { dot.style.opacity = "1"; ring.style.opacity = "1"; });
  };

  const initRipple = () => {
    $$(".btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        if (reduceMotion) return;
        const r = btn.getBoundingClientRect();
        const size = Math.max(r.width, r.height);
        const span = document.createElement("span");
        span.className = "ripple";
        span.style.width = span.style.height = size + "px";
        span.style.left = (e.clientX - r.left - size / 2) + "px";
        span.style.top = (e.clientY - r.top - size / 2) + "px";
        btn.appendChild(span);
        setTimeout(() => span.remove(), 650);
      });
    });
  };

  const initFlip = () => {
    const card = $("#flipCard");
    const front = $("#flipFront");
    const back = $("#flipBack");
    if (!card) return;

    const setState = (showBack, focus) => {
      card.classList.toggle("flipped", showBack);
      front.toggleAttribute("inert", showBack);
      back.toggleAttribute("inert", !showBack);
      front.setAttribute("aria-hidden", String(showBack));
      back.setAttribute("aria-hidden", String(!showBack));
      if (!focus) return;
      const target = $(showBack ? "a, button" : "button", showBack ? back : front);
      if (target) setTimeout(() => target.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
    };

    setState(false, false);

    $$("[data-flip]").forEach((btn) => {
      btn.addEventListener("click", () => setState(btn.dataset.flip === "back", true));
    });
  };

  const initDemoLinks = () => {
    $$(".demo-link").forEach((a) => {
      a.addEventListener("click", (e) => {
        const target = $(a.getAttribute("href"));
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    initYear();
    initPhoto();
    initParticles();
    initNav();
    initReveal();
    initTimeline();
    initFilters();
    initTilt();
    initCursor();
    initRipple();
    initFlip();
    initDemoLinks();
  });
})();
