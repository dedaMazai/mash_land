/**
 * Code of Discovery — Landing Page JS
 * Vanilla JS, no dependencies
 */

(function () {
  "use strict";

  // ============================================================
  // NAVIGATION — scroll behavior + hamburger
  // ============================================================
  const nav = document.getElementById("nav");
  const hamburger = document.querySelector(".nav__hamburger");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileLinks = document.querySelectorAll(".nav__mobile-link");

  // Scroll-based nav background
  function onScroll() {
    if (window.scrollY > 60) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }

    // Floating CTA visibility
    const floatingCta = document.getElementById("floating-cta");
    if (floatingCta) {
      const heroHeight = document.getElementById("hero").offsetHeight;
      if (window.scrollY > heroHeight) {
        floatingCta.classList.add("visible");
        floatingCta.querySelector("a").removeAttribute("tabindex");
        floatingCta.removeAttribute("aria-hidden");
      } else {
        floatingCta.classList.remove("visible");
        floatingCta.querySelector("a").setAttribute("tabindex", "-1");
        floatingCta.setAttribute("aria-hidden", "true");
      }
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Hamburger toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener("click", function () {
      const isOpen = hamburger.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", isOpen);
      mobileMenu.classList.toggle("open", isOpen);
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    // Close on link click
    mobileLinks.forEach(link => {
      link.addEventListener("click", function () {
        hamburger.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
        mobileMenu.classList.remove("open");
        document.body.style.overflow = "";
      });
    });

    // Close on overlay click
    mobileMenu.addEventListener("click", function (e) {
      if (e.target === mobileMenu) {
        hamburger.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
        mobileMenu.classList.remove("open");
        document.body.style.overflow = "";
      }
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileMenu.classList.contains("open")) {
        hamburger.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
        mobileMenu.classList.remove("open");
        document.body.style.overflow = "";
        hamburger.focus();
      }
    });
  }

  // ============================================================
  // SMOOTH SCROLL for anchor links
  // ============================================================
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = nav ? nav.offsetHeight : 0;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top: targetTop, behavior: "smooth" });
      }
    });
  });

  // ============================================================
  // SECTION ANIMATIONS — Intersection Observer
  // ============================================================
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReducedMotion) {
    const animateEls = document.querySelectorAll(".section-animate");
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    animateEls.forEach(el => observer.observe(el));
  } else {
    document.querySelectorAll(".section-animate").forEach(el => {
      el.classList.add("in-view");
    });
  }

  // ============================================================
  // KPI COUNTERS — count-up animation
  // ============================================================
  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || "0");
    const duration = 1500;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutExpo(progress);
      const current = eased * target;
      el.textContent = decimals > 0 ? current.toFixed(decimals) : Math.floor(current).toString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = decimals > 0 ? target.toFixed(decimals) : target.toString();
    }

    requestAnimationFrame(step);
  }

  const kpiSection = document.getElementById("results");
  if (kpiSection) {
    let countersStarted = false;
    const kpiObserver = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !countersStarted) {
          countersStarted = true;
          document.querySelectorAll(".kpi-count").forEach(el => {
            if (!prefersReducedMotion) {
              animateCounter(el);
            } else {
              const t = el.dataset.target;
              const d = parseInt(el.dataset.decimals || "0");
              el.textContent = d > 0 ? parseFloat(t).toFixed(d) : t;
            }
          });
          // Track analytics
          trackEvent("section_view_results");
          kpiObserver.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    kpiObserver.observe(kpiSection);
  }

  // ============================================================
  // FAQ ACCORDION
  // ============================================================
  const faqItems = document.querySelectorAll(".faq__item");

  faqItems.forEach(item => {
    const btn = item.querySelector(".faq__question");
    const answer = item.querySelector(".faq__answer");
    const icon = item.querySelector(".faq__icon");

    if (!btn || !answer) return;

    btn.addEventListener("click", function () {
      const isOpen = item.classList.contains("faq__item--open");

      // Close all
      faqItems.forEach(i => {
        i.classList.remove("faq__item--open");
        const q = i.querySelector(".faq__question");
        const a = i.querySelector(".faq__answer");
        const ic = i.querySelector(".faq__icon");
        if (q) q.setAttribute("aria-expanded", "false");
        if (a) a.setAttribute("hidden", "");
        if (ic) ic.textContent = "+";
        // Collapse
        if (a) a.style.maxHeight = "0";
      });

      // Open this one if it was closed
      if (!isOpen) {
        item.classList.add("faq__item--open");
        btn.setAttribute("aria-expanded", "true");
        answer.removeAttribute("hidden");
        icon.textContent = "−";
        // Set explicit max-height for animation
        answer.style.maxHeight = answer.scrollHeight + "px";
        trackEvent("faq_open");
      }
    });

    // Initialize open state
    if (item.classList.contains("faq__item--open")) {
      answer.style.maxHeight = answer.scrollHeight + "px";
    }
  });

  // ============================================================
  // LEAD FORM VALIDATION & SUBMISSION
  // ============================================================
  const demoForm = document.getElementById("demo-form");
  const formSuccess = document.getElementById("form-success");

  if (demoForm) {
    // Track form start
    const firstInput = demoForm.querySelector("input, select");
    if (firstInput) {
      let formStarted = false;
      firstInput.addEventListener("focus", function () {
        if (!formStarted) {
          formStarted = true;
          trackEvent("form_start");
        }
      });
    }

    demoForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      // Clear previous errors
      demoForm.querySelectorAll(".form-error").forEach(el => (el.textContent = ""));
      demoForm.querySelectorAll("input, select").forEach(el => el.classList.remove("error"));

      // Validate
      const fields = demoForm.querySelectorAll("[required]");
      let valid = true;

      fields.forEach(field => {
        const errorEl = field.parentElement.querySelector(".form-error");
        if (!field.value.trim()) {
          valid = false;
          field.classList.add("error");
          if (errorEl) errorEl.textContent = "This field is required.";
        } else if (field.type === "email") {
          const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRe.test(field.value.trim())) {
            valid = false;
            field.classList.add("error");
            if (errorEl) errorEl.textContent = "Please enter a valid email address.";
          }
        }
      });

      if (!valid) return;

      // Submit button loading state
      const submitBtn = demoForm.querySelector('[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = "Sending...";
      submitBtn.disabled = true;

      // Collect data
      const formData = new FormData(demoForm);
      const data = Object.fromEntries(formData.entries());

      try {
        // Try Formspree or custom endpoint — fallback to success state directly
        let submitted = false;

        // Attempt POST (replace with real endpoint)
        const endpoint = demoForm.dataset.endpoint;
        if (endpoint) {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(data),
          });
          submitted = res.ok;
        } else {
          // Demo mode: simulate success after short delay
          await new Promise(r => setTimeout(r, 800));
          submitted = true;
        }

        if (submitted) {
          demoForm.style.display = "none";
          formSuccess.removeAttribute("hidden");
          formSuccess.style.display = "flex";
          trackEvent("form_submit_success");
        } else {
          throw new Error("Submission failed");
        }
      } catch (err) {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        const firstError = demoForm.querySelector(".form-error");
        if (firstError)
          firstError.textContent =
            "Something went wrong. Please try emailing us directly at aa.khromov@cd-it.ru";
      }
    });
  }

  // ============================================================
  // ANALYTICS EVENT TRACKING (stub)
  // ============================================================
  function trackEvent(eventName, params) {
    // Google Analytics 4
    if (typeof gtag === "function") {
      gtag("event", eventName, params || {});
    }
    // Console log for development
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      console.log("[Analytics]", eventName, params || "");
    }
  }

  // Attach data-event tracking to all tagged elements
  document.querySelectorAll("[data-event]").forEach(el => {
    el.addEventListener("click", function () {
      trackEvent(this.dataset.event);
    });
  });

  // ============================================================
  // FAQ — initialize first item visible
  // ============================================================
  window.addEventListener("load", function () {
    const firstFaqAnswer = document.querySelector(".faq__item--open .faq__answer");
    if (firstFaqAnswer) {
      firstFaqAnswer.style.maxHeight = firstFaqAnswer.scrollHeight + "px";
    }
  });
})();
