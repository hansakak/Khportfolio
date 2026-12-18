/**
 * Kavindu Hansaka — Portfolio Interactive Script
 * Handles theme switching & persistence, mobile navigation, active nav tracking,
 * scroll reveal animations, back-to-top button, email copy, and form validation.
 */

(function () {
  'use strict';

  var THEME_STORAGE_KEY = 'kavindu-portfolio-theme';
  var EMAIL_ADDRESS = 'hansakak620@gmail.com';

  /* ==================== 0. PORTFOLIO PRELOADER ==================== */
  var preloader = document.getElementById('preloader');
  var preloaderHidden = false;

  function hidePreloader() {
    if (!preloader || preloaderHidden) return;
    preloaderHidden = true;
    preloader.classList.add('is-hidden');
    window.setTimeout(function () {
      if (preloader && preloader.parentNode) {
        preloader.parentNode.removeChild(preloader);
      }
    }, 650);
  }

  // Hide when the page and its assets are ready; include a failsafe.
  if (document.readyState === 'complete') {
    window.setTimeout(hidePreloader, 250);
  } else {
    window.addEventListener('load', hidePreloader, { once: true });
  }
  window.setTimeout(hidePreloader, 8000);

  var root = document.documentElement;
  var header = document.getElementById('site-header');
  var themeToggle = document.getElementById('theme-toggle');
  var themeToggleLabel = document.getElementById('theme-toggle-label');
  var navToggle = document.getElementById('nav-toggle');
  var navLinksList = document.getElementById('nav-links');
  var navLinks = document.querySelectorAll('.nav-link');
  var backToTopBtn = document.getElementById('back-to-top');
  var copyEmailBtn = document.getElementById('copy-email-btn');
  var copyFeedback = document.getElementById('copy-feedback');
  var contactForm = document.getElementById('contact-form');
  var formStatus = document.getElementById('form-status');
  var yearEl = document.getElementById('current-year');

  /* ==================== 1. THEME SWITCHER & PERSISTENCE ==================== */
  function getStoredTheme() {
    try {
      var saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch (err) {
      // Ignore storage errors in restricted browsing contexts
    }
    return 'dark';
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (err) {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  function applyTheme(theme) {
    var normalized = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', normalized);
    root.style.colorScheme = normalized;

    if (themeToggle) {
      var isLight = normalized === 'light';
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute(
        'aria-label',
        isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'
      );
      themeToggle.setAttribute(
        'title',
        isLight ? 'Light Mode active — Click for Dark Mode' : 'Dark Mode active — Click for Light Mode'
      );
    }

    if (themeToggleLabel) {
      themeToggleLabel.textContent = normalized === 'light' ? 'Light' : 'Dark';
    }
  }

  // Sync UI state with head anti-flash initialization
  applyTheme(getStoredTheme());

  // Enable smooth transitions only after first paint so initial load never flashes
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      root.classList.add('theme-ready');
    });
  });

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      saveTheme(next);
    });
  }

  /* ==================== 2. MOBILE NAVIGATION ==================== */
  function setMobileMenuOpen(isOpen) {
    if (!navLinksList || !navToggle) return;
    navLinksList.classList.toggle('is-open', isOpen);
    navToggle.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
  }

  if (navToggle && navLinksList) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinksList.classList.contains('is-open');
      setMobileMenuOpen(!isOpen);
    });

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenuOpen(false);
      });
    });

    document.addEventListener('click', function (event) {
      if (
        navLinksList.classList.contains('is-open') &&
        !navLinksList.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navLinksList.classList.contains('is-open')) {
        setMobileMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  /* ==================== 3. STICKY HEADER & BACK TO TOP ==================== */
  function handleScrollState() {
    var scrollY = window.scrollY || window.pageYOffset || 0;

    if (header) {
      header.classList.toggle('scrolled', scrollY > 16);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('visible', scrollY > 360);
    }
  }

  window.addEventListener('scroll', handleScrollState, { passive: true });
  handleScrollState();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==================== 4. ACTIVE NAVIGATION HIGHLIGHTING ==================== */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

  function setActiveNavLink(sectionId) {
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      var isMatch = href === '#' + sectionId;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateActiveSectionOnScroll() {
    var scrollPos = (window.scrollY || window.pageYOffset || 0) + 140;

    // If scrolled to the very bottom, highlight Contact
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20) {
      if (sections.length > 0) {
        setActiveNavLink(sections[sections.length - 1].id);
        return;
      }
    }

    var currentId = sections.length > 0 ? sections[0].id : 'home';
    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i];
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }
    setActiveNavLink(currentId);
  }

  window.addEventListener('scroll', updateActiveSectionOnScroll, { passive: true });
  updateActiveSectionOnScroll();

  /* ==================== 5. SCROLL REVEAL ANIMATIONS ==================== */
  var revealElements = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  function revealVisibleElements() {
    var viewportBottom = window.innerHeight || document.documentElement.clientHeight;
    revealElements.forEach(function (el) {
      if (el.classList.contains('is-visible')) return;
      var rect = el.getBoundingClientRect();
      if (rect.top <= viewportBottom + 60) {
        el.classList.add('is-visible');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.02,
        rootMargin: '0px 0px 60px 0px'
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealElements.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // Ensure elements inside a jumped-to section are immediately visible
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function () {
      var targetId = anchor.getAttribute('href').slice(1);
      if (!targetId) return;
      var targetSection = document.getElementById(targetId);
      if (targetSection) {
        targetSection.querySelectorAll('.reveal').forEach(function (el) {
          el.classList.add('is-visible');
        });
      }
      window.setTimeout(revealVisibleElements, 350);
    });
  });

  window.addEventListener('scroll', revealVisibleElements, { passive: true });
  revealVisibleElements();

  /* ==================== 6. COPY EMAIL ACTION ==================== */
  if (copyEmailBtn && copyFeedback) {
    var copyTimer = null;

    copyEmailBtn.addEventListener('click', function () {
      var showCopied = function () {
        copyFeedback.textContent = 'Email copied: ' + EMAIL_ADDRESS;
        if (copyTimer) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(function () {
          copyFeedback.textContent = '';
        }, 3200);
      };

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(EMAIL_ADDRESS).then(showCopied).catch(function () {
          fallbackCopyEmail(showCopied);
        });
      } else {
        fallbackCopyEmail(showCopied);
      }
    });
  }

  function fallbackCopyEmail(onSuccess) {
    var tempInput = document.createElement('input');
    tempInput.value = EMAIL_ADDRESS;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'absolute';
    tempInput.style.left = '-9999px';
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (err) {
      if (copyFeedback) {
        copyFeedback.textContent = 'Email: ' + EMAIL_ADDRESS;
      }
    }
    document.body.removeChild(tempInput);
  }

  /* ==================== 7. CONTACT FORM VALIDATION ==================== */
  if (contactForm && formStatus) {
    var fields = {
      name: {
        input: document.getElementById('contact-name'),
        error: document.getElementById('error-name'),
        validate: function (val) {
          if (!val) return 'Please enter your full name.';
          if (val.length < 2) return 'Name must be at least 2 characters.';
          return '';
        }
      },
      email: {
        input: document.getElementById('contact-email'),
        error: document.getElementById('error-email'),
        validate: function (val) {
          if (!val) return 'Please enter your email address.';
          var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
          if (!emailPattern.test(val)) return 'Please enter a valid email address.';
          return '';
        }
      },
      subject: {
        input: document.getElementById('contact-subject'),
        error: document.getElementById('error-subject'),
        validate: function (val) {
          if (!val) return 'Please enter a subject.';
          if (val.length < 3) return 'Subject must be at least 3 characters.';
          return '';
        }
      },
      message: {
        input: document.getElementById('contact-message'),
        error: document.getElementById('error-message'),
        validate: function (val) {
          if (!val) return 'Please enter a message.';
          if (val.length < 10) return 'Message must be at least 10 characters.';
          return '';
        }
      }
    };

    function validateField(key) {
      var field = fields[key];
      if (!field || !field.input || !field.error) return true;

      var value = field.input.value.trim();
      var errorMsg = field.validate(value);
      var group = field.input.closest('.form-group');

      field.error.textContent = errorMsg;
      if (group) {
        group.classList.toggle('has-error', Boolean(errorMsg));
      }
      field.input.setAttribute('aria-invalid', String(Boolean(errorMsg)));
      return !errorMsg;
    }

    Object.keys(fields).forEach(function (key) {
      var field = fields[key];
      if (!field.input) return;

      field.input.addEventListener('blur', function () {
        validateField(key);
      });

      field.input.addEventListener('input', function () {
        var group = field.input.closest('.form-group');
        if (group && group.classList.contains('has-error')) {
          validateField(key);
        }
      });
    });

    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();

      var allValid = true;
      var firstInvalid = null;

      Object.keys(fields).forEach(function (key) {
        var isValid = validateField(key);
        if (!isValid) {
          allValid = false;
          if (!firstInvalid && fields[key].input) {
            firstInvalid = fields[key].input;
          }
        }
      });

      formStatus.hidden = false;
      formStatus.innerHTML = '';

      if (!allValid) {
        formStatus.className = 'form-status is-error';
        formStatus.textContent = 'Please correct the highlighted fields before sending your message.';
        if (firstInvalid) {
          firstInvalid.focus();
        }
        return;
      }

      var senderName = fields.name.input.value.trim();
      var senderEmail = fields.email.input.value.trim();
      var subject = fields.subject.input.value.trim();
      var messageBody = fields.message.input.value.trim();

      var mailtoHref =
        'mailto:' +
        EMAIL_ADDRESS +
        '?subject=' +
        encodeURIComponent(subject + ' — from ' + senderName) +
        '&body=' +
        encodeURIComponent(
          'Name: ' + senderName + '\nEmail: ' + senderEmail + '\n\nMessage:\n' + messageBody
        );

      formStatus.className = 'form-status is-success';

      var successText = document.createElement('p');
      successText.textContent =
        'Thank you, ' +
        senderName +
        '! Your message passed validation. Because this is a static website, click below to send it directly via your email client.';
      formStatus.appendChild(successText);

      var actionsWrap = document.createElement('div');
      actionsWrap.className = 'form-status-actions';

      var mailLink = document.createElement('a');
      mailLink.href = mailtoHref;
      mailLink.className = 'btn btn-primary btn-sm';
      mailLink.textContent = 'Send via Email App';
      actionsWrap.appendChild(mailLink);

      formStatus.appendChild(actionsWrap);

      contactForm.reset();
      Object.keys(fields).forEach(function (key) {
        var input = fields[key].input;
        var error = fields[key].error;
        if (input) {
          input.setAttribute('aria-invalid', 'false');
          var group = input.closest('.form-group');
          if (group) group.classList.remove('has-error');
        }
        if (error) error.textContent = '';
      });
    });
  }

  /* ==================== 8. FOOTER YEAR ==================== */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();

const snowContainer = document.getElementById("snow-container");

function createSnowflake() {
    const snowflake = document.createElement("div");

    snowflake.classList.add("snowflake");
    snowflake.innerHTML = "❄";

    snowflake.style.left = Math.random() * 100 + "vw";
    snowflake.style.fontSize = Math.random() * 12 + 8 + "px";
    snowflake.style.animationDuration = Math.random() * 5 + 5 + "s";

    if (!snowContainer) return;
    snowContainer.appendChild(snowflake);

    setTimeout(() => {
        snowflake.remove();
    }, 10000);
}

setInterval(createSnowflake, 200);







const mouseGlow = document.querySelector(".mouse-glow");

document.addEventListener("mousemove", (e) => {
    mouseGlow.style.left = e.clientX + "px";
    mouseGlow.style.top = e.clientY + "px";
});

document.addEventListener("mouseleave", () => {
    if (mouseGlow) mouseGlow.style.opacity = "0";
});

document.addEventListener("mouseenter", () => {
    if (mouseGlow) mouseGlow.style.opacity = "1";
});