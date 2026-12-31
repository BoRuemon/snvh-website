/* SNVH — site interactions
   Vanilla ES2017+. No libraries. No console.log.
   Responsibilities:
     1. Gate class (js-enabled) on <html>
     2. Scroll reveal via IntersectionObserver
     3. Mobile nav toggle (nav-open on <body>)
     4. Active nav link tracking on scroll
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
}());
