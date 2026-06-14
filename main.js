/* =============================================================
   PULSE VR — main.js
   Shared scripts for every page:
     - Custom cursor (desktop only)
     - Particle canvas background
     - Scroll reveal (IntersectionObserver)
     - Hamburger / mobile navigation
     - Active navigation state (URL-based)
     - Back-to-top button
   ============================================================= */

'use strict';

/* ---------------------------------------------------------------
   CUSTOM CURSOR
   Two elements: #cursor-dot (instant) + #cursor-ring (lerped).
   Only initialised on non-touch (pointer: fine) devices.
   Lerp factor 0.22 gives a subtle trail that still feels snappy.
   --------------------------------------------------------------- */
(function initCursor() {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const ring = document.getElementById('cursor-ring');
  const dot  = document.getElementById('cursor-dot');
  if (!ring || !dot) return;

  let mx = 0, my = 0;   // actual mouse position
  let rx = 0, ry = 0;   // ring's lerped position

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;
    // dot follows instantly — no interpolation
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  function animateRing() {
    // lerp toward mouse — 0.22 is responsive without looking robotic
    rx += (mx - rx) * 0.22;
    ry += (my - ry) * 0.22;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Expand cursor when hovering interactive elements
  document.addEventListener('mouseover', function (e) {
    var t = e.target;
    var clickable = (
      t.tagName === 'BUTTON' ||
      t.tagName === 'A'      ||
      t.tagName === 'SELECT' ||
      t.tagName === 'INPUT'  ||
      t.tagName === 'TEXTAREA' ||
      t.closest('.game-card') ||
      t.closest('.slot-btn')  ||
      t.closest('.soc')       ||
      t.closest('.pricing-toggle__btn')
    );
    document.body.classList.toggle('cursor--hover', !!clickable);
  });
}());


/* ---------------------------------------------------------------
   PARTICLE CANVAS
   Small floating dots (mix of purple and teal) slowly drift.
   Canvas is resized on window resize.
   --------------------------------------------------------------- */
(function initParticles() {
  var canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  var ctx    = canvas.getContext('2d');
  var WIDTH  = 0;
  var HEIGHT = 0;

  function resize() {
    WIDTH  = canvas.width  = window.innerWidth;
    HEIGHT = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Build 55 particles with random positions and drift velocities
  var particles = [];
  for (var i = 0; i < 55; i++) {
    particles.push({
      x:     Math.random() * window.innerWidth,
      y:     Math.random() * window.innerHeight,
      vx:    (Math.random() - 0.5) * 0.35,
      vy:    (Math.random() - 0.5) * 0.35,
      r:     Math.random() * 1.8 + 0.4,
      color: Math.random() > 0.6 ? 'rgba(26,188,156,' : 'rgba(155,89,182,',
      alpha: Math.random() * 0.5 + 0.1
    });
  }

  function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    for (var j = 0; j < particles.length; j++) {
      var p = particles[j];
      p.x += p.vx;
      p.y += p.vy;
      // Wrap around all four edges
      if (p.x < 0)      p.x = WIDTH;
      if (p.x > WIDTH)  p.x = 0;
      if (p.y < 0)      p.y = HEIGHT;
      if (p.y > HEIGHT) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.alpha + ')';
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  draw();
}());


/* ---------------------------------------------------------------
   SCROLL REVEAL
   IntersectionObserver adds .is-visible to .reveal elements when
   they enter the viewport. Once visible we stop watching them.
   --------------------------------------------------------------- */
(function initReveal() {
  var els = document.querySelectorAll('.reveal');
  if (!els.length || !window.IntersectionObserver) {
    // Fallback — just make them all visible immediately
    els.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(function (el) { observer.observe(el); });
}());


/* ---------------------------------------------------------------
   HAMBURGER / MOBILE NAVIGATION
   --------------------------------------------------------------- */
(function initHamburger() {
  var btn     = document.getElementById('nav-hamburger');
  var panel   = document.getElementById('mob-panel');
  var overlay = document.getElementById('mob-overlay');
  if (!btn || !panel || !overlay) return;

  function openMenu() {
    btn.classList.add('is-open');
    panel.classList.add('is-open');
    overlay.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    btn.classList.remove('is-open');
    panel.classList.remove('is-open');
    overlay.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  btn.addEventListener('click', function () {
    btn.classList.contains('is-open') ? closeMenu() : openMenu();
  });

  overlay.addEventListener('click', closeMenu);

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) {
      closeMenu();
    }
  });
}());


/* ---------------------------------------------------------------
   ACTIVE NAVIGATION STATE
   Reads the current page filename and marks the matching nav
   link as active on both the desktop and mobile menus.
   --------------------------------------------------------------- */
(function setActiveNav() {
  var path = window.location.pathname;
  // Get just the filename (e.g. "games.html") or "" for index
  var file = path.split('/').pop() || 'index.html';

  // Mark desktop links
  document.querySelectorAll('.nav__links a[href]').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href === file || (file === '' && href === 'index.html')) {
      a.classList.add('is-active');
    }
  });

  // Mark mobile links
  document.querySelectorAll('.mob-panel__links a[href]').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href === file || (file === '' && href === 'index.html')) {
      a.classList.add('is-active');
    }
  });
}());


/* ---------------------------------------------------------------
   BACK TO TOP BUTTON
   Appears after scrolling 400px; scrolls to top on click.
   --------------------------------------------------------------- */
(function initBackToTop() {
  var btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', function () {
    btn.classList.toggle('is-visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}());
