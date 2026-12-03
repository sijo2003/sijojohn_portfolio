/* ==========================================================================
   Sijo John — Portfolio Interactive Script (Vanilla JavaScript)
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  const navbarWrapper = document.querySelector(".navbar-wrapper");
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const themeToggle = document.getElementById("theme-toggle");
  const backToTopBtn = document.getElementById("back-to-top");
  const typingTarget = document.getElementById("typing-text");
  const downloadResumeBtn = document.getElementById("download-resume-btn");
  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");
  const toastEl = document.getElementById("toast");
  const currentYearEl = document.getElementById("current-year");

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Theme Toggle (Light default, switches between Light and Dark)
     ------------------------------------------------------------------------ */
  function applyTheme(themeName, announce) {
    const validTheme = themeName === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", validTheme);
    localStorage.setItem("sijo-portfolio-theme", validTheme);

    if (themeToggle) {
      const isDark = validTheme === "dark";
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }

    if (announce) {
      showToast(`Switched to ${validTheme} mode`);
    }
  }

  const savedTheme = localStorage.getItem("sijo-portfolio-theme");
  applyTheme(savedTheme === "dark" ? "dark" : "light", false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "light";
      applyTheme(current === "light" ? "dark" : "light", true);
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Hamburger Menu
     ------------------------------------------------------------------------ */
  function setMenuOpen(isOpen) {
    if (!hamburgerBtn || !navMenu) return;
    hamburgerBtn.classList.toggle("open", isOpen);
    navMenu.classList.toggle("open", isOpen);
    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    hamburgerBtn.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  }

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener("click", () => {
      const isOpen = !navMenu.classList.contains("open");
      setMenuOpen(isOpen);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("open")) {
        setMenuOpen(false);
        hamburgerBtn.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("open") &&
        !navMenu.contains(event.target) &&
        !hamburgerBtn.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Smooth Scrolling Navigation
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetSection = document.querySelector(targetId);
      if (!targetSection) return;

      event.preventDefault();
      setMenuOpen(false);

      const navHeight = navbarWrapper ? navbarWrapper.offsetHeight : 0;
      const top =
        targetSection.getBoundingClientRect().top + window.scrollY - navHeight + 2;

      window.scrollTo({
        top: Math.max(0, top),
        behavior: "smooth",
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Active Navigation Link on Scroll & Sticky Header / Back-to-Top
     ------------------------------------------------------------------------ */
  const trackedSections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      const section = id ? document.querySelector(id) : null;
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  function updateScrollState() {
    const scrollY = window.scrollY;

    if (navbarWrapper) {
      navbarWrapper.classList.toggle("scrolled", scrollY > 16);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", scrollY > 420);
    }

    const navHeight = navbarWrapper ? navbarWrapper.offsetHeight : 74;
    const probeY = scrollY + navHeight + 120;
    const nearBottom =
      window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24;

    let currentActive = trackedSections[0] || null;

    if (nearBottom && trackedSections.length > 0) {
      currentActive = trackedSections[trackedSections.length - 1];
    } else {
      for (const item of trackedSections) {
        if (probeY >= item.section.offsetTop) {
          currentActive = item;
        }
      }
    }

    navLinks.forEach((link) => link.classList.remove("active"));
    if (currentActive) {
      currentActive.link.classList.add("active");
    }
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     6. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("in-view"));
  }

  /* ------------------------------------------------------------------------
     7. Typing Animation for Professional Titles
     ------------------------------------------------------------------------ */
  if (typingTarget) {
    const titles = [
      "MCA Graduate | Aspiring Software Developer",
      "Python & Django Web Developer",
      "REST API & MySQL Builder",
      "B.Sc. Computer Science Graduate",
    ];

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!prefersReducedMotion) {
      let titleIndex = 0;
      let charIndex = titles[0].length;
      let isDeleting = true;

      const stepTyping = () => {
        const currentTitle = titles[titleIndex];

        if (isDeleting) {
          charIndex -= 1;
          typingTarget.textContent = currentTitle.slice(0, charIndex);
          if (charIndex <= 0) {
            isDeleting = false;
            titleIndex = (titleIndex + 1) % titles.length;
            setTimeout(stepTyping, 360);
            return;
          }
          setTimeout(stepTyping, 32);
        } else {
          charIndex += 1;
          typingTarget.textContent = currentTitle.slice(0, charIndex);
          if (charIndex >= currentTitle.length) {
            isDeleting = true;
            setTimeout(stepTyping, 2200);
            return;
          }
          setTimeout(stepTyping, 58);
        }
      };

      setTimeout(stepTyping, 2000);
    }
  }

  /* ------------------------------------------------------------------------
     8. Download Resume Button Feedback
     ------------------------------------------------------------------------ */
  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener("click", () => {
      showToast("Downloading Sijo_John_Resume.pdf...");
    });
  }

  /* ------------------------------------------------------------------------
     9. Placeholder Social Link Reminder
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-placeholder-link]").forEach((link) => {
    link.addEventListener("click", () => {
      const label = link.getAttribute("data-placeholder-link") || "Profile";
      showToast(`${label} URL is currently a placeholder link.`);
    });
  });

  /* ------------------------------------------------------------------------
     10. Direct Contact Email Form (FormSubmit AJAX + mailto Fallback)
     ------------------------------------------------------------------------ */
  if (contactForm) {
    const submitBtn = document.getElementById("contact-submit-btn");
    const submitLabel = document.getElementById("contact-submit-label");

    function setFeedback(text, type) {
      if (!formFeedback) return;
      formFeedback.textContent = text;
      formFeedback.classList.remove("error", "success");
      if (type) formFeedback.classList.add(type);
    }

    function openMailtoFallback(name, email, subject, message) {
      const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const mailtoUrl =
        `mailto:sijojohnanchal2003@gmail.com` +
        `?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoUrl;
    }

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const honey = contactForm.querySelector('input[name="_honey"]')?.value || "";
      if (honey) return;

      const name = document.getElementById("sender-name")?.value.trim() || "";
      const email = document.getElementById("sender-email")?.value.trim() || "";
      const subject = document.getElementById("sender-subject")?.value.trim() || "";
      const message = document.getElementById("sender-message")?.value.trim() || "";

      if (!name || !email || !subject || !message) {
        setFeedback("Please fill in your name, email, subject, and message.", "error");
        return;
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        setFeedback("Please enter a valid email address.", "error");
        return;
      }

      if (window.location.protocol === "file:") {
        setFeedback(
          "Opened your email client. Host the site on HTTP/HTTPS for direct one-click web sending.",
          "success"
        );
        showToast("Opening email client...");
        openMailtoFallback(name, email, subject, message);
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending...";
      setFeedback("Sending your email...", "");

      try {
        const response = await fetch(
          "https://formsubmit.co/ajax/sijojohnanchal2003@gmail.com",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              name,
              email,
              _replyto: email,
              _subject: `Portfolio Contact: ${subject}`,
              _template: "table",
              message,
            }),
          }
        );

        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === "false" || result.success === false) {
          throw new Error(result.message || "Unable to send directly.");
        }

        contactForm.reset();
        setFeedback("Email sent! Thank you for contacting Sijo John.", "success");
        showToast("Email sent to Sijo John!");
      } catch (err) {
        setFeedback(
          "Direct web send unavailable right now — opening your email client instead.",
          "error"
        );
        showToast("Opening email client fallback...");
        openMailtoFallback(name, email, subject, message);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "Send Email";
      }
    });
  }
})();
