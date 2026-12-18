(function () {
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("nav-menu");
  const links = menu ? Array.from(menu.querySelectorAll("a[href^='#']")) : [];

  if (!nav || !toggle || !menu) return;

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", function () {
    setOpen(!nav.classList.contains("is-open"));
  });

  links.forEach(function (link) {
    link.addEventListener("click", function () {
      setOpen(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setOpen(false);
  });

  document.addEventListener("click", function (event) {
    if (!nav.contains(event.target)) setOpen(false);
  });

  const sections = links
    .map(function (link) {
      const id = link.getAttribute("href").slice(1);
      return document.getElementById(id);
    })
    .filter(Boolean);

  function markCurrent() {
    const marker = window.scrollY + 96;
    let current = sections[0];
    sections.forEach(function (section) {
      if (section.offsetTop <= marker) current = section;
    });
    links.forEach(function (link) {
      const match = current && link.getAttribute("href") === "#" + current.id;
      if (match) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("scroll", markCurrent, { passive: true });
  markCurrent();
})();

(function () {
  const root = document.querySelector(".typewriter");
  if (!root) return;
  const text = root.getAttribute("data-text") || "";
  const out = root.querySelector(".typewriter-text");
  if (!out) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function showStatic() {
    out.textContent = text;
    root.classList.add("is-static");
    root.classList.add("is-complete");
  }

  function typeLine() {
    out.textContent = "";
    root.classList.remove("is-static");
    let index = 0;
    function step() {
      if (motion.matches) {
        showStatic();
        return;
      }
      if (index >= text.length) {
        root.classList.add("is-complete");
        return;
      }
      out.textContent += text.charAt(index);
      index += 1;
      window.setTimeout(step, 40);
    }
    window.setTimeout(step, 250);
  }

  if (motion.matches) showStatic();
  else typeLine();

  if (typeof motion.addEventListener === "function") {
    motion.addEventListener("change", function (event) {
      if (event.matches) showStatic();
    });
  }
})();

/* Clip has stereo audio. Stay muted for autoplay; the sound button unmutes. */
(function () {
  const video = document.getElementById("off-grid-video");
  const button = document.getElementById("off-grid-toggle");
  const soundButton = document.getElementById("off-grid-mute");
  if (!video || !button || !soundButton) return;

  const reel = video.closest(".reel");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let userChosePlay = false;

  video.muted = true;
  video.defaultMuted = true;
  video.volume = 1;
  video.playsInline = true;

  function setPaused(paused) {
    if (reel) reel.classList.toggle("is-paused", paused);
    button.setAttribute("aria-label", paused ? "Play video" : "Pause video");
  }

  function setMuted(muted) {
    video.muted = muted;
    if (!muted) video.volume = 1;
    if (reel) reel.classList.toggle("is-unmuted", !muted);
    soundButton.setAttribute("aria-pressed", muted ? "false" : "true");
    soundButton.setAttribute("aria-label", muted ? "Unmute video" : "Mute video");
  }

  function holdForMotion() {
    return motion.matches && !userChosePlay;
  }

  function pauseForMotion() {
    if (!holdForMotion()) return;
    video.autoplay = false;
    if (!video.paused) video.pause();
    setPaused(true);
  }

  function toggle() {
    if (video.paused) {
      userChosePlay = true;
      const pending = video.play();
      if (pending && typeof pending.catch === "function") {
        pending.catch(function () {
          setPaused(true);
        });
      }
    } else {
      userChosePlay = false;
      video.pause();
    }
  }

  button.addEventListener("click", function (event) {
    event.stopPropagation();
    toggle();
  });

  soundButton.addEventListener("click", function (event) {
    event.stopPropagation();
    setMuted(!video.muted);
  });

  if (reel) {
    reel.addEventListener("click", function (event) {
      if (event.target.closest("a, button")) return;
      toggle();
    });
  }

  video.addEventListener("play", function () {
    if (holdForMotion()) {
      video.pause();
      setPaused(true);
      return;
    }
    setPaused(false);
  });

  video.addEventListener("pause", function () {
    setPaused(true);
  });

  video.addEventListener("error", function () {
    setPaused(true);
  });

  video.addEventListener("volumechange", function () {
    const muted = video.muted || video.volume === 0;
    if (reel) reel.classList.toggle("is-unmuted", !muted);
    soundButton.setAttribute("aria-pressed", muted ? "false" : "true");
    soundButton.setAttribute("aria-label", muted ? "Unmute video" : "Mute video");
  });

  setMuted(true);
  pauseForMotion();

  if (typeof motion.addEventListener === "function") {
    motion.addEventListener("change", function () {
      if (motion.matches) {
        userChosePlay = false;
        video.autoplay = false;
        video.pause();
        setPaused(true);
      }
    });
  }
})();

(function () {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const nodes = Array.from(document.querySelectorAll(
    ".hero-photo, .hero-copy, .hero-graphic, .section-label, .section h2, .lead, .about-highlights, .job, .contact-card, .edu-card, .skill-group, .chips-wide, .reel, .section-cta .hero-actions"
  ));

  if (!nodes.length || motion.matches || !("IntersectionObserver" in window)) {
    document.documentElement.classList.remove("js-motion");
    return;
  }

  nodes.forEach(function (el) {
    const parent = el.parentElement;
    if (!parent) return;
    const group = Array.from(parent.children).filter(function (child) {
      return nodes.indexOf(child) !== -1;
    });
    const index = group.indexOf(el);
    if (index > 0) el.style.transitionDelay = Math.min(index, 5) * 70 + "ms";
  });

  function markInView() {
    nodes.forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        el.classList.add("is-in");
      }
    });
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.12 });

  nodes.forEach(function (el) {
    observer.observe(el);
  });

  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(markInView);
  });

  window.setTimeout(markInView, 900);

  if (typeof motion.addEventListener === "function") {
    motion.addEventListener("change", function () {
      if (motion.matches) {
        document.documentElement.classList.remove("js-motion");
        nodes.forEach(function (el) {
          el.classList.add("is-in");
        });
      }
    });
  }
})();
