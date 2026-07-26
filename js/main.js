(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Current year in footer ---- */
  var yearEl = document.getElementById("ano-atual");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---- Mobile nav toggle ---- */
  var navToggle = document.querySelector(".nav-toggle");
  var siteNav = document.getElementById("nav-principal");

  if (navToggle && siteNav) {
    var navLinks = siteNav.querySelectorAll("a");
    var desktopNavQuery = window.matchMedia("(min-width: 860px)");
    var navToggleLabel = navToggle.querySelector(".visually-hidden");

    function syncNavAccessibility(isOpen, shouldFocusToggle) {
      var isDesktop = desktopNavQuery.matches;
      navToggle.setAttribute("aria-expanded", String(isOpen && !isDesktop));
      siteNav.classList.toggle("is-open", isOpen && !isDesktop);

      if (navToggleLabel) {
        navToggleLabel.textContent = isOpen && !isDesktop ? "Fechar menu" : "Abrir menu";
      }

      if (isDesktop || isOpen) {
        siteNav.removeAttribute("aria-hidden");
        navLinks.forEach(function (link) {
          link.removeAttribute("tabindex");
        });
      } else {
        siteNav.setAttribute("aria-hidden", "true");
        navLinks.forEach(function (link) {
          link.setAttribute("tabindex", "-1");
        });
      }

      if (!isOpen && shouldFocusToggle && !isDesktop) {
        navToggle.focus();
      }
    }

    syncNavAccessibility(false);

    navToggle.addEventListener("click", function () {
      var isOpen = navToggle.getAttribute("aria-expanded") === "true";
      syncNavAccessibility(!isOpen);
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        syncNavAccessibility(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        syncNavAccessibility(false, true);
      }
    });

    if (desktopNavQuery.addEventListener) {
      desktopNavQuery.addEventListener("change", function () {
        syncNavAccessibility(false);
      });
    } else if (desktopNavQuery.addListener) {
      desktopNavQuery.addListener(function () {
        syncNavAccessibility(false);
      });
    }
  }

  /* ---- Scroll reveal (respects prefers-reduced-motion) ---- */
  var revealEls = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("in-view");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---- Sticky mobile CTA: appears after hero is scrolled past ---- */
  var hero = document.querySelector(".hero");
  var stickyCta = document.getElementById("sticky-cta");

  var stickyCtaLink = stickyCta ? stickyCta.querySelector("a") : null;

  if (hero && stickyCta && "IntersectionObserver" in window) {
    var ctaObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var show = !entry.isIntersecting;
          stickyCta.classList.toggle("is-visible", show);
          if (stickyCtaLink) {
            if (show) {
              stickyCtaLink.removeAttribute("tabindex");
            } else {
              stickyCtaLink.setAttribute("tabindex", "-1");
            }
          }
        });
      },
      { threshold: 0 }
    );
    ctaObserver.observe(hero);
  }
})();
