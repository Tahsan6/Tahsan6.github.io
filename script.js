/**
 * Tahsan Design — script.js
 * Handles: navbar scroll, mobile menu, gallery filter,
 *          scroll-reveal animations, back-to-top, active nav link
 */
 
(function () {
  'use strict';
 
  /* ── Helpers ─────────────────────────────────────────────── */
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];
 
  /* ── DOM refs ─────────────────────────────────────────────── */
  const navbar    = $('#navbar');
  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  const backToTop  = $('#backToTop');
  const yearSpan   = $('#year');
  const navLinks   = $$('.nav-link');
  const sections   = $$('section[id], footer[id]');
 
  /* ── Set current year in footer ───────────────────────────── */
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();
 
  /* ── Navbar: add .scrolled class on scroll ────────────────── */
  function onScroll () {
    const scrollY = window.scrollY;
 
    // Navbar shadow
    navbar.classList.toggle('scrolled', scrollY > 20);
 
    // Back-to-top visibility
    backToTop.classList.toggle('visible', scrollY > 400);
 
    // Active nav link (based on section in view)
    let currentSection = '';
    sections.forEach(section => {
      const top = section.offsetTop - 100;
      if (scrollY >= top) currentSection = section.id;
    });
    navLinks.forEach(link => {
      const href = link.getAttribute('href').replace('#', '');
      link.classList.toggle('active', href === currentSection);
    });
  }
 
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
 
  /* ── Mobile menu toggle ───────────────────────────────────── */
  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });
 
  // Close mobile menu when a link is clicked
  $$('.mobile-link, .mobile-cta').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });
 
  // Close mobile menu on outside click
  document.addEventListener('click', e => {
    if (!navbar.contains(e.target)) {
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
 
  /* ── Smooth scroll for all anchor links ───────────────────── */
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const href = anchor.getAttribute('href');
      if (href === '#') { e.preventDefault(); return; }
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      const navH = navbar.offsetHeight;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });
 
  /* ── Back-to-top ──────────────────────────────────────────── */
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
 
  /* ── Gallery filter ───────────────────────────────────────── */
  const filterBtns  = $$('.filter-btn');
  const galleryItems = $$('.gallery-item');
 
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
 
      const filter = btn.dataset.filter;
 
      galleryItems.forEach(item => {
        const cat = item.dataset.cat;
        const show = filter === 'all' || cat === filter;
 
        if (show) {
          item.classList.remove('hidden');
          // Animate in
          item.style.opacity = '0';
          item.style.transform = 'scale(0.9)';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              item.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
              item.style.opacity = '1';
              item.style.transform = 'scale(1)';
            });
          });
        } else {
          item.style.transition = 'opacity 0.2s ease';
          item.style.opacity = '0';
          setTimeout(() => item.classList.add('hidden'), 200);
        }
      });
    });
  });
 
  /* ── Scroll-reveal with IntersectionObserver ──────────────── */
  // Add .reveal class to elements we want to animate in
  const revealTargets = [
    ...$$('.service-card'),
    ...$$('.gallery-item'),
    ...$$('.step'),
    ...$$('.ab-card'),
    ...$$('.stat'),
    ...$$('.about-quote-bubble'),
  ];
 
  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
  });
 
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
 
  $$('.reveal').forEach(el => revealObserver.observe(el));
 
  /* ── Section header reveal (class-based) ─────────────────── */
  const headerObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          headerObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  $$('.section-header').forEach(h => headerObserver.observe(h));
 
  /* ── Service card colour accent on hover (extra polish) ────── */
  $$('.service-card').forEach(card => {
    const colorMap = {
      green : 'rgba(45,184,75,.06)',
      blue  : 'rgba(30,92,179,.06)',
      red   : 'rgba(230,51,41,.06)',
      orange: 'rgba(245,130,31,.06)',
    };
    const color = card.dataset.color;
    card.addEventListener('mouseenter', () => {
      card.style.backgroundColor = colorMap[color] || '';
    });
    card.addEventListener('mouseleave', () => {
      card.style.backgroundColor = '';
    });
  });
 
  /* ── Ticker pause on hover ────────────────────────────────── */
  const tickerTrack = $('.ticker-track');
  if (tickerTrack) {
    tickerTrack.addEventListener('mouseenter', () => {
      tickerTrack.style.animationPlayState = 'paused';
    });
    tickerTrack.addEventListener('mouseleave', () => {
      tickerTrack.style.animationPlayState = 'running';
    });
  }
 
  /* ── Client logos: use names until local logo files are available ── */
  $$('.client-logo').forEach(img => {
    const item = img.closest('.client-item');
    const syncLogo = () => item.classList.toggle('has-logo', img.complete && img.naturalWidth > 0);
    img.addEventListener('load', syncLogo);
    img.addEventListener('error', syncLogo);
    syncLogo();
  });

  /* ── Cycling service showcase ── */
  const services = [
    'Business Cards', 'Banners', 'Brochures', 'Calendars',
    'Diaries', 'Hang Tags', 'Letterhead Pads', 'Packaging',
    'Posters', 'Stickers', 'Magazines', 'Book Covers',
    'Flyers', 'DVD Covers', 'Labels', 'Invitation Cards'
  ];
  const cycleTexts = [$('#cycleText'), $('#cycleTextMobile')].filter(Boolean);
  const cycleDots = $('#cycleDots');
  const cycleButtons = $$('.cycle-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (cycleTexts.length) {
    let current = 0, timer = null, transitionTimer = null, paused = false;
    const colors = ['#176d30', '#154285', '#b01f1a', '#a34b0a'];
    // Four positions, rather than 16 decorative dots; no wrap or layout shift.
    if (cycleDots) for (let i = 0; i < 4; i++) {
      const dot = document.createElement('span');
      dot.className = 'cdot' + (i === 0 ? ' active' : '');
      cycleDots.appendChild(dot);
    }
    const dots = cycleDots ? $$('.cdot', cycleDots) : [];
    function paint() {
      cycleTexts.forEach(el => {
        el.textContent = services[current];
        el.style.color = colors[current % colors.length];
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
      dots.forEach((dot, i) => dot.classList.toggle('active', i === Math.floor(current / 4)));
    }
    function stop() {
      clearInterval(timer); clearTimeout(transitionTimer);
      timer = null; transitionTimer = null; paint();
    }
    function start() {
      stop();
      if (paused || reducedMotion.matches || document.hidden) return;
      timer = setInterval(() => {
        cycleTexts.forEach(el => { el.style.opacity = '0'; el.style.transform = 'translateY(6px)'; });
        transitionTimer = setTimeout(() => { current = (current + 1) % services.length; paint(); }, 350);
      }, 3600);
    }
    cycleButtons.forEach(button => button.addEventListener('click', () => {
      paused = !paused;
      cycleButtons.forEach(b => {
        b.setAttribute('aria-pressed', String(paused));
        b.setAttribute('aria-label', paused ? 'Resume product showcase' : 'Pause product showcase');
        $('span', b).textContent = paused ? 'Resume' : 'Pause';
        $('i', b).className = paused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
      });
      start();
    }));
    document.addEventListener('visibilitychange', start);
    reducedMotion.addEventListener('change', start);
    start();
  }

})();
 
/**
 * ── Lightbox gallery ──────────────────────────────────────────
 * Each category maps to an array of photo URLs.
 * Add new image paths here after uploading them to the site.
 * Gallery card counts and lightbox totals are derived from these arrays.
 */
(function () {
  'use strict';
 
  const galleryData = {
    'business-card': [
      'images/mockups/business-card/visiting%20card%201.webp',
      'images/mockups/business-card/visiting%20card%202.webp',
      'images/mockups/business-card/visiting%20card%203.webp',
      'images/mockups/business-card/visiting%20card%204.webp',
      'images/mockups/business-card/visiting%20card%205.webp'
    ],
    'calendar': [
      'images/mockups/calendar/desk%20calendar.webp',
      'images/mockups/calendar/wall%20calendar%201.webp',
      'images/mockups/calendar/wall%20calendar%202.webp',
      'images/mockups/calendar/wall%20calendar%203.webp',
      'images/mockups/calendar/wall%20calendar%204.webp',
      'images/mockups/calendar/wall%20calendar%205.webp',
      'images/mockups/calendar/wall%20calendar%206.webp'
    ],
    'brochure': [
      'images/mockups/brochure/brochure%201.webp',
      'images/mockups/brochure/brochure%202.webp',
      'images/mockups/brochure/brochure%203.webp',
      'images/mockups/brochure/brochure%204.webp',
      'images/mockups/brochure/brochure%205.webp'
    ],
    'diary': [
      'images/mockups/diaries/diary%201.webp'
    ],
    'letterhead': [
      'images/mockups/pads/letterhead%20pad%201.webp',
      'images/mockups/pads/letterhead%20pad%202.webp',
      'images/mockups/pads/letterhead%20pad%203.webp',
      'images/mockups/pads/letterhead%20pad%204.webp',
      'images/mockups/pads/letterhead%20pad%205.webp',
      'images/mockups/pads/letterhead%20pad%206.webp',
      'images/mockups/pads/letterhead%20pad%207.webp'
    ],
    'envelope': [
      'images/mockups/envelope/Envelope%201.webp',
      'images/mockups/envelope/Envelope%202.webp',
      'images/mockups/envelope/Envelope%203.webp'
    ],
    'leaflet': [
      'images/mockups/leaflet/leaflet%201.webp',
      'images/mockups/leaflet/leaflet%202.webp'
    ],
    'banner': [
      'images/mockups/banner/banner%201.webp',
      'images/mockups/banner/banner%202.webp'
    ]
  };
 
  // Gallery photos load on demand when the lightbox opens.

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const galleryItems = document.querySelectorAll('.gallery-item');
 
  // Keep every portfolio count in sync with galleryData automatically.
  galleryItems.forEach(item => {
    const count = (galleryData[item.dataset.cat] || []).length;
    const label = item.querySelector('.gallery-count');
    if (!label) return;
    label.textContent = count === 0 ? 'No designs available' :
      count === 1 ? '1 design · Click to view' : `${count} designs · Click to view all`;
  });

  if (!lightbox) return;

  let currentCat = null;
  let currentIndex = 0;
 
  function openLightbox(cat) {
    const photos = galleryData[cat];
    if (!photos || photos.length === 0) return;
    currentCat = cat;
    currentIndex = 0;
    showPhoto();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
 
  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lightboxImg.classList.remove('zoomed');
  }
 
  function showPhoto() {
    const photos = galleryData[currentCat];
    lightboxImg.src = photos[currentIndex];
    lightboxImg.classList.remove('zoomed');
    lightboxCounter.textContent = `${currentIndex + 1} / ${photos.length}`;
  }
 
  function nextPhoto() {
    const photos = galleryData[currentCat];
    currentIndex = (currentIndex + 1) % photos.length;
    showPhoto();
  }
 
  function prevPhoto() {
    const photos = galleryData[currentCat];
    currentIndex = (currentIndex - 1 + photos.length) % photos.length;
    showPhoto();
  }
 
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const cat = item.dataset.cat;
      openLightbox(cat);
    });
  });
 
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxNext.addEventListener('click', nextPhoto);
  lightboxPrev.addEventListener('click', prevPhoto);
 
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
 
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') nextPhoto();
    if (e.key === 'ArrowLeft') prevPhoto();
  });
 
  lightboxImg.addEventListener('click', () => {
    lightboxImg.classList.toggle('zoomed');
  });
 
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
 
  lightbox.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    const diff = touchEndX - touchStartX;
    if (Math.abs(diff) > 50 && !lightboxImg.classList.contains('zoomed')) {
      if (diff > 0) prevPhoto();
      else nextPhoto();
    }
  }, { passive: true });
 
})();