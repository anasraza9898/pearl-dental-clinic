/* ============================================================
   Pearl Dental Care — Main JavaScript File
   Version: 1.0 | Demo Website
   ============================================================ */

/* ============================================================
   1. SITE CONFIGURATION
   Edit this object to customise the clinic details.
   ============================================================ */
const SITE_CONFIG = {
  whatsappNumber: "923001234567",   // Replace with real WhatsApp number
  phoneDisplay:   "+92 300 123 4567", // Display version
  clinicName:     "Pearl Dental Care"
};

/* ============================================================
   2. UTILITY — safe element selector
   ============================================================ */
function qs(selector, scope) {
  return (scope || document).querySelector(selector);
}
function qsa(selector, scope) {
  return Array.from((scope || document).querySelectorAll(selector));
}

/* ============================================================
   3. REDUCED MOTION PREFERENCE
   ============================================================ */
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

/* ============================================================
   4. DYNAMIC FOOTER YEAR
   ============================================================ */
function initFooterYear() {
  const el = qs("#footer-year");
  if (el) el.textContent = new Date().getFullYear();
}

/* ============================================================
   5. NAVBAR — SCROLL STATE
   Adds .scrolled class after user scrolls 10px
   ============================================================ */
function initNavbarScroll() {
  const navbar = qs("#navbar");
  if (!navbar) return;

  function onScroll() {
    if (window.scrollY > 10) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // Run on load in case page is refreshed mid-scroll
}

/* ============================================================
   6. NAVBAR — ACTIVE LINK
   Marks the current page link with .active and aria-current
   ============================================================ */
function initActiveNav() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";

  // Desktop links
  qsa(".navbar__link").forEach(function (link) {
    const href = link.getAttribute("href");
    if (!href) return;
    const linkPage = href.split("/").pop().split("?")[0];
    if (linkPage === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  // Mobile links
  qsa(".mobile-menu__link").forEach(function (link) {
    const href = link.getAttribute("href");
    if (!href) return;
    const linkPage = href.split("/").pop().split("?")[0];
    if (linkPage === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

/* ============================================================
   7. MOBILE NAVIGATION
   Hamburger open/close, Escape key, outside click, body lock
   ============================================================ */
function initMobileNav() {
  const hamburger  = qs("#hamburger");
  const mobileMenu = qs("#mobile-menu");
  if (!hamburger || !mobileMenu) return;

function openMenu() {
  mobileMenu.hidden = false;
  hamburger.setAttribute("aria-expanded", "true");
  hamburger.setAttribute("aria-label", "Close navigation menu");
  document.body.style.overflow = "hidden";

  const firstLink = qs("a, button", mobileMenu);
  if (firstLink) firstLink.focus();
}

  function closeMenu() {
    mobileMenu.hidden = true;
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Open navigation menu");
    document.body.style.overflow = "";
  }

  function isOpen() {
    return hamburger.getAttribute("aria-expanded") === "true";
  }

  // Toggle on hamburger click
  hamburger.addEventListener("click", function () {
    if (isOpen()) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close on Escape key
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen()) {
      closeMenu();
      hamburger.focus();
    }
  });

  // Close when clicking outside the menu/hamburger
  document.addEventListener("click", function (e) {
    if (
      isOpen() &&
      !mobileMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMenu();
    }
  });

  // Close after clicking a mobile menu link
  qsa(".mobile-menu__link", mobileMenu).forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  // Also close if the CTA button inside menu is clicked
  const mobileCta = qs(".mobile-menu__cta", mobileMenu);
  if (mobileCta) {
    mobileCta.addEventListener("click", closeMenu);
  }
  window.addEventListener("resize", function () {
  if (window.innerWidth > 900 && isOpen()) {
    closeMenu();
  }
});
}

/* ============================================================
   8. REVEAL ANIMATIONS
   Uses IntersectionObserver to fade-up elements with .reveal
   Respects prefers-reduced-motion
   ============================================================ */
function initRevealAnimations() {
  if (prefersReducedMotion) return;

  const targets = qsa(".reveal");
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // Animate only once
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  targets.forEach(function (el) {
    observer.observe(el);
  });
}

/* ============================================================
   9. ANIMATED COUNTERS
   Counts up to data-target value when section is visible.
   Runs only once per counter. Respects reduced motion.
   ============================================================ */
function initCounters() {
  const statCards = qsa(".stat-card[data-target]");
  if (!statCards.length) return;

  if (prefersReducedMotion) {
    // Just set the final values without animation
    statCards.forEach(function (card) {
      const counter = qs(".counter", card);
      if (counter) counter.textContent = card.dataset.target;
    });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        const card    = entry.target;
        const counter = qs(".counter", card);
        if (!counter) return;

        const target   = parseInt(card.dataset.target, 10);
        const duration = 1400; // ms
        const start    = performance.now();

        function tick(now) {
          const elapsed  = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // Ease-out cubic
          const eased    = 1 - Math.pow(1 - progress, 3);
          counter.textContent = Math.floor(eased * target);

          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            counter.textContent = target;
          }
        }

        requestAnimationFrame(tick);
        observer.unobserve(card); // Count only once
      });
    },
    { threshold: 0.5 }
  );

  statCards.forEach(function (card) {
    observer.observe(card);
  });
}

/* ============================================================
   10. FAQ ACCORDION
   Keyboard accessible. One item open at a time.
   ============================================================ */
function initFAQ() {
  const questions = qsa(".faq-question");
  if (!questions.length) return;

  questions.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const answerId = btn.getAttribute("aria-controls");
      const answer   = qs("#" + answerId);
      const isOpen   = btn.getAttribute("aria-expanded") === "true";

      // Close all other open items
      questions.forEach(function (otherBtn) {
        if (otherBtn === btn) return;
        const otherId     = otherBtn.getAttribute("aria-controls");
        const otherAnswer = qs("#" + otherId);
        otherBtn.setAttribute("aria-expanded", "false");
        if (otherAnswer) otherAnswer.hidden = true;
      });

      // Toggle current
      if (isOpen) {
        btn.setAttribute("aria-expanded", "false");
        if (answer) answer.hidden = true;
      } else {
        btn.setAttribute("aria-expanded", "true");
        if (answer) answer.hidden = false;
      }
    });

    // Also support Enter and Space keys (already default for buttons,
    // but adding for explicit clarity)
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = btn.closest(".faq-item").nextElementSibling;
        if (next) {
          const nextBtn = qs(".faq-question", next);
          if (nextBtn) nextBtn.focus();
        }
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        const prev = btn.closest(".faq-item").previousElementSibling;
        if (prev) {
          const prevBtn = qs(".faq-question", prev);
          if (prevBtn) prevBtn.focus();
        }
      }
    });
  });
}

/* ============================================================
   11. BACK TO TOP BUTTON
   ============================================================ */
function initBackToTop() {
  const btn = qs("#back-to-top");
  if (!btn) return;

  function toggleVisibility() {
    if (window.scrollY > 400) {
      btn.hidden = false;
    } else {
      btn.hidden = true;
    }
  }

  window.addEventListener("scroll", toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener("click", function () {
    if (prefersReducedMotion) {
      window.scrollTo(0, 0);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
}

/* ============================================================
   12. CONTACT FORM — URL SERVICE PRESELECTION
   Reads ?service= from URL and preselects the dropdown
   ============================================================ */
function initServicePreselection() {
  const serviceSelect = qs("#service");
  if (!serviceSelect) return;

  const params  = new URLSearchParams(window.location.search);
  const service = params.get("service");
  if (!service) return;

  // Try to match the value (case-insensitive)
  const options = Array.from(serviceSelect.options);
  const match   = options.find(function (opt) {
    return opt.value.toLowerCase() === service.toLowerCase();
  });

  if (match) {
    serviceSelect.value = match.value;
  }
}

/* ============================================================
   13. CONTACT FORM — VALIDATION & WHATSAPP SUBMISSION
   ============================================================ */
function initAppointmentForm() {
  const form = qs("#appointment-form");
  if (!form) return;

  const statusBox = qs("#form-status");

  /* ---- Helper: show inline error ---- */
  function showError(fieldId, message) {
    const errorEl = qs("#" + fieldId + "-error");
    const inputEl = qs("#" + fieldId);
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add("visible");
    }
    if (inputEl) {
      inputEl.classList.add("error");
      inputEl.setAttribute("aria-invalid", "true");
    }
  }

  /* ---- Helper: clear inline error ---- */
  function clearError(fieldId) {
    const errorEl = qs("#" + fieldId + "-error");
    const inputEl = qs("#" + fieldId);
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.remove("visible");
    }
    if (inputEl) {
      inputEl.classList.remove("error");
      inputEl.removeAttribute("aria-invalid");
    }
  }

  /* ---- Live clear errors on input ---- */
  qsa(".form-input, .form-select, .form-textarea", form).forEach(function (el) {
    el.addEventListener("input", function () {
      if (el.id) clearError(el.id);
    });
    el.addEventListener("change", function () {
      if (el.id) clearError(el.id);
    });
  });

  /* ---- Prevent past dates ---- */
  const dateInput = qs("#preferred-date");
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", today);
  }

  /* ---- Form submit ---- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Clear all previous errors
    qsa(".field-error", form).forEach(function (el) {
      el.textContent = "";
      el.classList.remove("visible");
    });
    qsa(".form-input, .form-select, .form-textarea", form).forEach(function (el) {
      el.classList.remove("error");
      el.removeAttribute("aria-invalid");
    });
    if (statusBox) {
      statusBox.className = "";
      statusBox.textContent = "";
      statusBox.style.display = "none";
    }

    /* ---- Collect values ---- */
    const fullName      = (qs("#full-name",      form) || {}).value || "";
    const phone         = (qs("#phone",           form) || {}).value || "";
    const email         = (qs("#email",           form) || {}).value || "";
    const service       = (qs("#service",         form) || {}).value || "";
    const prefDate      = (qs("#preferred-date",  form) || {}).value || "";
    const prefTime      = (qs("#preferred-time",  form) || {}).value || "";
    const patientType   = (qs("#patient-type",    form) || {}).value || "";
    const message       = (qs("#message",         form) || {}).value || "";
    const consent       = qs("#consent",          form);

    let valid = true;

    /* ---- Validate full name ---- */
    if (fullName.trim().length < 2) {
      showError("full-name", "Please enter your full name (at least 2 characters).");
      valid = false;
    }

    /* ---- Validate phone ---- */
   const phoneClean = phone.replace(/[^\d]/g, "");

if (phoneClean.length < 10 || phoneClean.length > 15) {
  showError("phone", "Please enter a valid phone number using 10–15 digits.");
  valid = false;
}

    /* ---- Validate email (optional but must be valid if entered) ---- */
    if (email.trim() !== "") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        showError("email", "Please enter a valid email address or leave this field empty.");
        valid = false;
      }
    }

    /* ---- Validate service ---- */
    if (!service) {
      showError("service", "Please select a treatment or service.");
      valid = false;
    }

    /* ---- Validate preferred date ---- */
    if (!prefDate) {
      showError("preferred-date", "Please select your preferred appointment date.");
      valid = false;
    } else {
      const selectedDate = new Date(prefDate);
      const todayDate    = new Date();
      todayDate.setHours(0, 0, 0, 0);
      if (selectedDate < todayDate) {
        showError("preferred-date", "Please select a date that is today or in the future.");
        valid = false;
      }
    }

    /* ---- Validate preferred time ---- */
    if (!prefTime) {
      showError("preferred-time", "Please select your preferred appointment time.");
      valid = false;
    }

    /* ---- Validate patient type ---- */
    if (!patientType) {
      showError("patient-type", "Please let us know if you are a new or existing patient.");
      valid = false;
    }

    /* ---- Validate consent ---- */
    if (consent && !consent.checked) {
      showError("consent", "You must agree to the terms before submitting.");
      valid = false;
    }

    /* ---- If invalid, show summary and stop ---- */
    if (!valid) {
      if (statusBox) {
        statusBox.textContent =
          "Please correct the highlighted fields and try again.";
        statusBox.className = "error";
        statusBox.style.display = "block";
        statusBox.setAttribute("role", "alert");
      }
      // Scroll to first error
      const firstError = qs(".field-error.visible", form);
      if (firstError) {
        firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    /* ---- Build WhatsApp message ---- */
    const lines = [
      "Hello " + SITE_CONFIG.clinicName + ",",
      "",
      "I would like to request a dental appointment.",
      "",
      "Name: "           + fullName.trim(),
      "Phone: "          + phone.trim(),
      email.trim()
        ? "Email: "      + email.trim()
        : null,
      "Treatment: "      + service,
      "Preferred Date: " + formatDate(prefDate),
      "Preferred Time: " + prefTime,
      "Patient Type: "   + patientType,
      message.trim()
        ? "Message: "    + message.trim()
        : null,
      "",
      "Please confirm availability at your earliest convenience.",
      "Thank you."
    ]
      .filter(function (l) { return l !== null; })
      .join("\n");

    const encodedMsg = encodeURIComponent(lines);
    const waURL      = "https://wa.me/" + SITE_CONFIG.whatsappNumber +
                       "?text=" + encodedMsg;

    /* ---- Show confirmation before opening WhatsApp ---- */
    if (statusBox) {
      statusBox.textContent =
        "Thank you, " + fullName.trim().split(" ")[0] +
        "! Your details have been prepared. Opening WhatsApp now to send your request…";
      statusBox.className = "success";
      statusBox.style.display = "block";
      statusBox.setAttribute("role", "status");
      statusBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    /* ---- Open WhatsApp after brief delay so user sees confirmation ---- */
    setTimeout(function () {
      window.open(waURL, "_blank", "noopener,noreferrer");
    }, 900);
  });

  /* ---- Helper: format date as readable string ---- */
  function formatDate(dateStr) {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr + "T00:00:00");
      return d.toLocaleDateString("en-PK", {
        weekday: "long",
        year:    "numeric",
        month:   "long",
        day:     "numeric"
      });
    } catch (err) {
      return dateStr;
    }
  }
}

/* ============================================================
   14. SERVICES PAGE — URL SERVICE HIGHLIGHT
   On services.html, if ?service= is in the URL,
   scroll to and softly highlight the matching card
   ============================================================ */
function initServiceHighlight() {
  // Only run on services page
  if (!document.body.dataset.page &&
      !window.location.pathname.includes("services")) return;

  const params  = new URLSearchParams(window.location.search);
  const service = params.get("service");
  if (!service) return;

  const cards = qsa(".service-card");
  cards.forEach(function (card) {
    const title = qs(".service-card__title", card);
    if (!title) return;
    if (
      title.textContent.trim().toLowerCase() ===
      service.toLowerCase()
    ) {
      card.style.borderColor  = "var(--blue-500)";
      card.style.boxShadow    = "0 0 0 3px rgba(43,145,212,.20)";
      card.style.background   = "var(--blue-50)";
      setTimeout(function () {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 400);
    }
  });
}

/* ============================================================
   15. SERVICE CARD BUTTONS — pre-fill contact page
   "Ask About This Treatment" buttons on services page
   ============================================================ */
function initServiceButtons() {
  qsa(".service-card__ask-btn").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      const card    = btn.closest(".service-card");
      const titleEl = qs(".service-card__title", card);
      if (!titleEl) {
        window.location.href = "contact.html";
        return;
      }
      const service = encodeURIComponent(titleEl.textContent.trim());
      window.location.href = "contact.html?service=" + service;
    });
  });
}

/* ============================================================
   16. SMOOTH SCROLL FOR ANCHOR LINKS
   Only for same-page hash anchors.
   Respects reduced motion.
   ============================================================ */
function initSmoothScroll() {
  if (prefersReducedMotion) return;

  document.addEventListener("click", function (e) {
    const link = e.target.closest("a[href^='#']");
    if (!link) return;

    const targetId = link.getAttribute("href").slice(1);
    if (!targetId) return;

    const target = qs("#" + targetId);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });

    // Update URL without triggering scroll
    history.pushState(null, "", "#" + targetId);
  });
}

/* ============================================================
   17. WHATSAPP FLOATING LINK — click-to-whatsapp utility
   Any element with data-whatsapp="true" gets the number injected
   ============================================================ */
function initWhatsAppLinks() {
  qsa("[data-whatsapp]").forEach(function (el) {
    const msg = el.dataset.whatsappMsg || "Hello, I would like to enquire about an appointment.";
    const url = "https://wa.me/" + SITE_CONFIG.whatsappNumber +
                "?text=" + encodeURIComponent(msg);
    if (el.tagName === "A") {
      el.href   = url;
      el.target = "_blank";
      el.rel    = "noopener noreferrer";
    }
  });
}

/* ============================================================
   18. STAGGERED CARD REVEAL
   Adds a small delay offset to grid children so they
   animate in sequence rather than all at once.
   ============================================================ */
function initStaggeredReveal() {
  if (prefersReducedMotion) return;

  const grids = qsa(
    ".treatments-grid, .why-us__grid, .stats-grid, " +
    ".dentists-grid, .testimonials-grid, .process-steps, " +
    ".services-grid-full, .team-values-grid, .contact-cards-grid"
  );

  grids.forEach(function (grid) {
    const children = qsa(":scope > *", grid);
    children.forEach(function (child, i) {
      child.style.transitionDelay = (i * 80) + "ms";
    });
  });
}

/* ============================================================
   19. NAVBAR — HIDE TOP BAR ON SCROLL (optional enhancement)
   Shrinks the interface on mobile scroll to give more space
   ============================================================ */
function initTopBarHide() {
  const topBar = qs(".top-bar");
  if (!topBar) return;

  let lastY = 0;
  window.addEventListener(
    "scroll",
    function () {
      const y = window.scrollY;
      if (y > 80 && y > lastY) {
        // Scrolling down past 80px — the top bar is already hidden
        // on mobile via CSS; nothing extra needed on desktop
      }
      lastY = y;
    },
    { passive: true }
  );
}

/* ============================================================
   20. GALLERY — simple accessible lightbox (optional / minimal)
   Opens image in a new tab when clicked. No external library.
   ============================================================ */
function initGalleryLinks() {
  qsa(".gallery-item").forEach(function (item) {
    const img = qs("img", item);
    if (!img) return;

    item.style.cursor = "pointer";
    item.setAttribute("role", "button");
    item.setAttribute("tabindex", "0");
    item.setAttribute(
      "aria-label",
      "View larger: " + (img.getAttribute("alt") || "gallery image")
    );

    function openImage() {
      window.open(img.src, "_blank", "noopener,noreferrer");
    }

    item.addEventListener("click", openImage);
    item.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openImage();
      }
    });
  });
}

/* ============================================================
   21. FORM — MIN DATE ENFORCEMENT (extra safety)
   Prevents manual typing of past dates
   ============================================================ */
function initDateValidation() {
  const dateInput = qs("#preferred-date");
  if (!dateInput) return;

  dateInput.addEventListener("change", function () {
    const today    = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(dateInput.value + "T00:00:00");
    if (selected < today) {
      dateInput.value = "";
      const errorEl = qs("#preferred-date-error");
      if (errorEl) {
        errorEl.textContent = "Past dates are not available. Please select today or a future date.";
        errorEl.classList.add("visible");
      }
      dateInput.classList.add("error");
    }
  });
}

/* ============================================================
   22. ACCESSIBILITY — FOCUS TRAP IN MOBILE MENU
   Keeps Tab focus inside the mobile menu when it is open
   ============================================================ */
function initMenuFocusTrap() {
  const menu      = qs("#mobile-menu");
  const hamburger = qs("#hamburger");
  if (!menu || !hamburger) return;

  document.addEventListener("keydown", function (e) {
    if (hamburger.getAttribute("aria-expanded") !== "true") return;
    if (e.key !== "Tab") return;

    const focusable = qsa(
      "a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])",
      menu
    ).filter(function (el) {
      return !el.closest("[hidden]");
    });

    if (!focusable.length) return;

    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

/* ============================================================
   23. CLINIC GALLERY — interior gallery on about page
   Same treatment as main gallery
   ============================================================ */
// Handled by initGalleryLinks() above — applies to all .gallery-item

/* ============================================================
   24. PERFORMANCE — DEFER NON-CRITICAL ATTRIBUTE SETUP
   Sets loading="lazy" dynamically on images that do not have it
   (belt-and-suspenders; HTML should already have it)
   ============================================================ */
function initLazyImages() {
  qsa("img:not([loading])").forEach(function (img) {
    // Do NOT lazy-load hero images (they have fetchpriority="high")
    if (!img.closest(".hero")) {
      img.setAttribute("loading", "lazy");
    }
  });
}

/* ============================================================
   25. CONSOLE BRANDING (harmless, dev-friendly)
   ============================================================ */
function initConsoleBranding() {
  /* global console */
  console.log(
    "%c" + SITE_CONFIG.clinicName + " %c— Demo Website",
    "color:#1478c9;font-weight:800;font-size:14px;",
    "color:#607488;font-size:12px;"
  );
  console.log(
    "%cAll content is sample/demo data only.",
    "color:#607488;font-size:11px;"
  );
}

/* ============================================================
   26. INIT — Run everything on DOMContentLoaded
   Safe null checks mean each function handles missing elements.
   ============================================================ */
document.addEventListener("DOMContentLoaded", function () {

  // Core UI
  initFooterYear();
  initNavbarScroll();
  initActiveNav();
  initMobileNav();
  initMenuFocusTrap();

  // Animations & interactions
  initRevealAnimations();
  initStaggeredReveal();
  initCounters();
  initFAQ();
  initBackToTop();
  initSmoothScroll();

  // Page-specific
  initServicePreselection();   // contact.html — preselect dropdown from URL
  initAppointmentForm();       // contact.html — form validation + WhatsApp
  initServiceHighlight();      // services.html — highlight card from URL
  initServiceButtons();        // services.html — ask-about buttons

  // Enhancements
  initWhatsAppLinks();
  initGalleryLinks();
  initDateValidation();
  initLazyImages();
  initTopBarHide();

  // Dev
  initConsoleBranding();

});

/* ============================================================
   END OF script.js
   Pearl Dental Care — Demo Website
   Replace SITE_CONFIG values before going live.
   ============================================================ */