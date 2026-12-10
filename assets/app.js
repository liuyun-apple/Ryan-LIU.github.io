(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const supportsIO = "IntersectionObserver" in window;
  const reveals = Array.from(document.querySelectorAll(".reveal"));

  /* ---------- Reveal on scroll ---------- */
  if (reduceMotion.matches || !supportsIO) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Tagline word reveal ---------- */
  const tagline = document.querySelector("[data-tagline]");
  let taglineWords = [];

  if (tagline) {
    const words = tagline.textContent.trim().split(/\s+/);
    tagline.textContent = "";

    words.forEach((word, index) => {
      const span = document.createElement("span");
      span.className = "tagline__word";
      span.textContent = word;
      tagline.appendChild(span);
      if (index < words.length - 1) tagline.appendChild(document.createTextNode(" "));
    });

    taglineWords = Array.from(tagline.querySelectorAll(".tagline__word"));

    if (reduceMotion.matches || !supportsIO) {
      taglineWords.forEach((word) => word.classList.add("is-lit"));
    } else {
      const wordObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-lit");
            wordObserver.unobserve(entry.target);
          });
        },
        { threshold: 0, rootMargin: "0px 0px -35% 0px" }
      );
      taglineWords.forEach((word) => wordObserver.observe(word));
    }
  }

  /* ---------- Mobile menu ---------- */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileMenu = document.getElementById("mobile-menu");
  const menuLinks = Array.from(document.querySelectorAll("[data-menu-link]"));
  const main = document.getElementById("main");
  const footer = document.querySelector(".footer");
  let lastFocused = null;

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;

    menuToggle.setAttribute("aria-expanded", String(open));
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.setAttribute("aria-hidden", String(!open));

    if (open) {
      mobileMenu.removeAttribute("inert");
      document.body.classList.add("menu-open");
      if (main) main.setAttribute("inert", "");
      if (footer) footer.setAttribute("inert", "");
      lastFocused = document.activeElement;
      window.setTimeout(() => {
        const firstLink = mobileMenu.querySelector("a");
        if (firstLink) firstLink.focus();
      }, 60);
    } else {
      mobileMenu.setAttribute("inert", "");
      document.body.classList.remove("menu-open");
      if (main) main.removeAttribute("inert");
      if (footer) footer.removeAttribute("inert");
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    menuLinks.forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        event.preventDefault();
        setMenu(false);
      }
    });

    mobileMenu.addEventListener("keydown", (event) => {
      if (event.key !== "Tab" || !mobileMenu.classList.contains("is-open")) return;

      const focusable = Array.from(
        mobileMenu.querySelectorAll("a[href], button:not([disabled])")
      ).filter((el) => el.offsetParent !== null);

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function closeMenuOnDesktop() {
    if (
      window.innerWidth > 1024 &&
      menuToggle &&
      menuToggle.getAttribute("aria-expanded") === "true"
    ) {
      setMenu(false);
    }
  }

  /* ---------- Parallax: cached offsets, transform only ---------- */
  const parallaxElements = Array.from(document.querySelectorAll("[data-parallax]"));
  let parallaxItems = [];
  let parallaxTicking = false;

  function measureParallax() {
    parallaxItems = parallaxElements.map((el) => {
      const previous = el.style.transform;
      el.style.transform = "none";
      const rect = el.getBoundingClientRect();
      el.style.transform = previous;

      return {
        el,
        speed: parseFloat(el.dataset.speed) || 0.1,
        rotate: parseFloat(el.dataset.rotate) || 0,
        axis: el.dataset.axis || "y",
        top: rect.top + window.scrollY,
        height: rect.height,
        last: null
      };
    });
    scheduleParallax();
  }

  function applyParallax() {
    parallaxTicking = false;
    if (reduceMotion.matches) return;

    const scrollY = window.scrollY;
    const viewportHeight = window.innerHeight;
    const mobileFactor = window.innerWidth <= 768 ? 0.6 : 1;
    const viewportMid = scrollY + viewportHeight * 0.5;

    for (const item of parallaxItems) {
      const elementMid = item.top + item.height * 0.5;
      const delta = viewportMid - elementMid;

      if (item.axis === "x") {
        let shift = -delta * item.speed * mobileFactor;
        shift = Math.max(-120, Math.min(0, shift));
        if (item.last === null || Math.abs(shift - item.last) > 0.1) {
          item.last = shift;
          item.el.style.transform = `translate3d(${shift.toFixed(2)}px, 0, 0)`;
        }
        continue;
      }

      const shift = -delta * item.speed * mobileFactor;
      const rotation = item.rotate ? -delta * item.rotate * mobileFactor : 0;

      if (item.last === null || Math.abs(shift - item.last) > 0.1) {
        item.last = shift;
        item.el.style.transform = rotation
          ? `translate3d(0, ${shift.toFixed(2)}px, 0) rotate(${rotation.toFixed(3)}deg)`
          : `translate3d(0, ${shift.toFixed(2)}px, 0)`;
      }
    }
  }

  function scheduleParallax() {
    if (parallaxTicking || reduceMotion.matches) return;
    parallaxTicking = true;
    window.requestAnimationFrame(applyParallax);
  }

  let resizeTimer = 0;
  window.addEventListener(
    "scroll",
    scheduleParallax,
    { passive: true }
  );
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measureParallax();
      closeMenuOnDesktop();
    }, 150);
  });

  measureParallax();
  window.addEventListener("load", measureParallax, { once: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measureParallax);
  }

  /* ---------- Reduced motion changes ---------- */
  function handleMotionChange() {
    if (reduceMotion.matches) {
      parallaxItems.forEach((item) => {
        item.el.style.transform = "";
        item.last = null;
      });
      reveals.forEach((el) => el.classList.add("is-visible"));
      taglineWords.forEach((word) => word.classList.add("is-lit"));
    } else {
      measureParallax();
    }
  }

  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", handleMotionChange);
  } else if (typeof reduceMotion.addListener === "function") {
    reduceMotion.addListener(handleMotionChange);
  }

  /* ---------- Scroll spy ---------- */
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));
  const spySections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (supportsIO && spySections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => link.removeAttribute("aria-current"));
          const active = navLinks.find(
            (link) => link.getAttribute("href") === `#${entry.target.id}`
          );
          if (active) active.setAttribute("aria-current", "location");
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    spySections.forEach((section) => spyObserver.observe(section));
  }

  /* ---------- Copy email ---------- */
  const copyButton = document.querySelector("[data-copy-email]");
  const copyLabel = copyButton
    ? copyButton.querySelector("[data-copy-label]")
    : null;
  const copyStatus = document.querySelector("[data-copy-status]");

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const email = copyButton.dataset.email || "";

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const area = document.createElement("textarea");
          area.value = email;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          area.remove();
        }

        if (copyLabel) copyLabel.textContent = "Copied";
        if (copyStatus) copyStatus.textContent = "Email address copied.";

        window.setTimeout(() => {
          if (copyLabel) copyLabel.textContent = "Copy email";
          if (copyStatus) copyStatus.textContent = "";
        }, 2200);
      } catch (error) {
        if (copyStatus) {
          copyStatus.textContent =
            "Could not copy. The address is liuyun11082025@163.com.";
        }
      }
    });
  }
})();
