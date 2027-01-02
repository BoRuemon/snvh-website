/* SNVH — site interactions
   Vanilla ES2017+. No libraries. No console.log.
   Responsibilities:
     1. Gate class (js-enabled) on <html>
     2. Scroll reveal via IntersectionObserver
     3. Mobile nav toggle (nav-open on <body>)
     4. Active nav link tracking on scroll
     5. Quote request form
*/

// 1. Gate class — must be first so CSS transitions apply immediately
document.documentElement.classList.add('js-enabled');

(function () {
  'use strict';

  /* ── Scroll reveal ──────────────────────────────────────────────────── */

  const revealElements = document.querySelectorAll('.reveal');

  function revealAll() {
    revealElements.forEach(el => el.classList.add('visible'));
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
    revealAll();
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target); // reveal once
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach(el => revealObserver.observe(el));
  }

  /* ── Mobile nav ─────────────────────────────────────────────────────── */

  const navToggle = document.querySelector('.nav-toggle');
  const navMenu   = document.querySelector('.nav-menu');

  function isNavOpen() {
    return document.body.classList.contains('nav-open');
  }

  function openNav() {
    document.body.classList.add('nav-open');
    navToggle.setAttribute('aria-expanded', 'true');
  }

  function closeNav() {
    document.body.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      isNavOpen() ? closeNav() : openNav();
    });

    // Close when any nav link is clicked (smooth scroll + keeps menu tidy)
    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        if (isNavOpen()) closeNav();
      });
    });

    // Escape key closes the menu and returns focus to the toggle button
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isNavOpen()) {
        closeNav();
        navToggle.focus();
      }
    });

    // Tabbing past the last item closes the menu so it never covers the focused element
    navToggle.closest('.site-nav').addEventListener('focusout', function (e) {
      if (isNavOpen() && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closeNav();
    });
  }

  /* ── Active nav link tracking ───────────────────────────────────────── */

  const sections   = document.querySelectorAll('main > [id]');
  const navLinks   = document.querySelectorAll('.nav-link');

  // Active = last section whose top has passed just below the fixed header;
  // at the very bottom of the page, always the last section.
  function updateActiveLink() {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let activeId = null;
    sections.forEach(function (section) {
      if (atBottom || section.getBoundingClientRect().top <= 160) activeId = section.id;
    });
    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + activeId);
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  window.addEventListener('resize', updateActiveLink);
  updateActiveLink();

  /* ── Quote form ─────────────────────────────────────────────────────── */

  const quoteForm = document.querySelector('.quote-form');

  if (quoteForm) {
    const submitButton = quoteForm.querySelector('[type="submit"]');
    const success = document.querySelector('.quote-success');
    const failure = quoteForm.querySelector('.quote-error');
    const mailLink = failure.querySelector('a');

    const fields = quoteForm.querySelectorAll('.field input, .field textarea');

    document.querySelector('.quote-fallback').hidden = true;
    quoteForm.classList.add('ready');

    // Entries stay visible but locked while sending, so what is shown is what was sent
    const setSending = function (sending) {
      submitButton.disabled = sending;
      fields.forEach(function (field) { field.readOnly = sending; });
    };

    // Subject and labels come from the page, so each language supplies its own
    const updateMailLink = function () {
      const lines = Array.from(quoteForm.querySelectorAll('.field'), function (field) {
        return field.querySelector('.field-label').textContent + ': ' +
          field.querySelector('input, textarea').value;
      });
      const subject = mailLink.dataset.subject + ' - ' + quoteForm.elements.namedItem('company').value;
      mailLink.href = 'mailto:sales@snvh.co.th?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\r\n'));
    };

    quoteForm.addEventListener('input', function () {
      if (!failure.hidden) updateMailLink();
    });

    quoteForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (submitButton.disabled) return;
      setSending(true);
      failure.hidden = true;

      const controller = new AbortController();
      const timer = setTimeout(function () { controller.abort(); }, 20000);

      try {
        const response = await fetch(quoteForm.getAttribute('action'), {
          method: 'POST',
          body: new URLSearchParams(new FormData(quoteForm)),
          signal: controller.signal
        });
        const data = response.ok ? await response.json() : null;
        if (!data || data.ok !== true) throw new Error('Quote request not accepted');
        quoteForm.hidden = true;
        success.hidden = false;
        success.focus();
      } catch (error) {
        updateMailLink();
        failure.hidden = false;
        failure.focus();
      } finally {
        clearTimeout(timer);
        setSending(false);
      }
    });
  }
}());
