/**
 * Deema Wattegedara — portfolio behaviour.
 * No dependencies. Every feature degrades gracefully if its element is absent.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Theme ─────────────────────────────────────────────────────────────── */

  var themeToggle = document.getElementById("theme-toggle");

  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {
      /* private browsing — the in-memory theme still applies */
    }
  }

  if (themeToggle) {
    applyTheme(root.dataset.theme === "light" ? "light" : "dark");
    themeToggle.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  /* ── Mobile navigation ─────────────────────────────────────────────────── */

  var navToggle = document.getElementById("nav-toggle");
  var navLinks = document.getElementById("nav-links");

  function closeNav() {
    if (!navLinks) return;
    navLinks.classList.remove("is-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    }
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    navLinks.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navLinks.classList.contains("is-open")) {
        closeNav();
        navToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        navLinks.classList.contains("is-open") &&
        !navLinks.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeNav();
      }
    });
  }

  /* ── Scroll reveal ─────────────────────────────────────────────────────────
     Deliberately driven by the throttled scroll pass rather than an
     IntersectionObserver: a fast flick or an in-page anchor jump can move an
     element from below the viewport to above it inside a single frame, which
     crosses no IO threshold, fires no callback, and would strand that element
     at opacity 0 forever. A geometry check every frame cannot miss.           */

  var pending = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  function revealInView() {
    if (!pending.length) return;
    var limit = window.innerHeight * 0.9;

    pending = pending.filter(function (el) {
      // Keep only what is still below the reveal band; everything else shows.
      if (el.getBoundingClientRect().top > limit) return true;
      el.classList.add("is-visible");
      return false;
    });
  }

  function revealAll() {
    pending.forEach(function (el) {
      el.classList.add("is-visible");
    });
    pending = [];
  }

  if (reduceMotion) {
    revealAll();
  } else {
    // Stagger siblings so groups cascade in instead of popping together.
    pending.forEach(function (el) {
      var index = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.transitionDelay = Math.min(index, 4) * 60 + "ms";
    });
    revealInView();
    // Safety net for layout shifts (late fonts, rotation) that outrun scrolling.
    window.addEventListener("resize", revealInView, { passive: true });
    window.addEventListener("load", revealInView);
    // Last resort: an animation that never plays beats content that never shows.
    setTimeout(revealAll, 3000);
  }

  /* ── Header state + scroll progress ────────────────────────────────────── */

  var header = document.getElementById("site-header");
  var progress = document.querySelector(".scroll-progress");
  var toTop = document.getElementById("to-top");

  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle("is-stuck", y > 8);
    if (toTop) toTop.classList.toggle("is-visible", y > window.innerHeight * 0.6);
    if (progress) {
      progress.style.setProperty("--progress", max > 0 ? String(y / max) : "0");
    }
    revealInView();
  }

  var ticking = false;
  window.addEventListener(
    "scroll",
    function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        onScroll();
        ticking = false;
      });
    },
    { passive: true }
  );
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ── Animated stat counters ────────────────────────────────────────────── */

  var counters = document.querySelectorAll("[data-count]");

  if (counters.length && "IntersectionObserver" in window && !reduceMotion) {
    var countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          countObserver.unobserve(entry.target);
          countUp(entry.target);
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach(function (el) {
      countObserver.observe(el);
    });
  }

  function countUp(el) {
    var target = parseInt(el.dataset.count, 10);
    if (isNaN(target)) return;

    var duration = 900;
    var start = null;

    function step(timestamp) {
      if (start === null) start = timestamp;
      var t = Math.min((timestamp - start) / duration, 1);
      // easeOutCubic
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(eased * target));
      if (t < 1) requestAnimationFrame(step);
    }

    el.textContent = "0";
    requestAnimationFrame(step);
  }

  /* ── Scrollspy for nav links ───────────────────────────────────────────── */

  var sections = Array.prototype.slice.call(
    document.querySelectorAll("main section[id]")
  );
  var linkFor = {};

  document.querySelectorAll('.nav-links a[href^="#"]').forEach(function (link) {
    linkFor[link.getAttribute("href").slice(1)] = link;
  });

  if (sections.length && "IntersectionObserver" in window) {
    var visible = new Set();

    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        });

        // Highlight the topmost section currently in the viewport band.
        var current = sections
          .filter(function (s) {
            return visible.has(s.id);
          })
          .map(function (s) {
            return s.id;
          })[0];

        Object.keys(linkFor).forEach(function (id) {
          linkFor[id].classList.toggle("is-active", id === current);
          if (id === current) linkFor[id].setAttribute("aria-current", "true");
          else linkFor[id].removeAttribute("aria-current");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  /* ── Card pointer spotlight ────────────────────────────────────────────── */

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".card").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", event.clientX - rect.left + "px");
        card.style.setProperty("--my", event.clientY - rect.top + "px");
      });
    });
  }

  /* ── Copy email ────────────────────────────────────────────────────────── */

  var toast = document.getElementById("toast");
  var toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  var copyBtn = document.getElementById("copy-email");

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.dataset.email;
      var label = copyBtn.querySelector("[data-copy-label]");

      function done() {
        showToast("Email copied to clipboard");
        if (label) {
          label.textContent = "Copied";
          setTimeout(function () {
            label.textContent = "Copy email";
          }, 2000);
        }
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done, fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        var field = document.createElement("textarea");
        field.value = email;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        try {
          document.execCommand("copy");
          done();
        } catch (e) {
          showToast(email);
        }
        document.body.removeChild(field);
      }
    });
  }

  /* ── Footer year ───────────────────────────────────────────────────────── */

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
