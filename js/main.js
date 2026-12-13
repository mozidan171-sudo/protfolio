/**
 * Mohamed Zidan Portfolio — Interactive Engine (Vanilla ES6+)
 * Modules: Theme, Navigation, Profile Fallback, Neural & Circuit Canvas,
 *          Scroll Reveals, Pointer Interactions, Skills Filter, Projects Modal,
 *          Testimonials Carousel, Contact Validation, Footer Utilities.
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const toastCtrl = initToast();
  const themeCtrl = initThemeToggle();
  initNavbarAndDrawer();
  initProfileFallback();
  initNeuralCanvas({ prefersReducedMotion, themeCtrl });
  initScrollAnimations({ prefersReducedMotion });
  initPointerEffects({ prefersReducedMotion, isFinePointer });
  initSkillsFilter();
  initProjectsModal(toastCtrl);
  initTestimonialsCarousel();
  initContactForm();
  initFooter(toastCtrl);
});

/* ==========================================================================
   1. Theme Toggle & Persistence
   ========================================================================== */
function initThemeToggle() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const listeners = new Set();

  const applyTheme = (theme, persist = true) => {
    const normalized = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', normalized);

    if (toggleBtn) {
      const isLight = normalized === 'light';
      toggleBtn.setAttribute('aria-pressed', String(isLight));
      toggleBtn.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark mode' : 'Switch to light mode'
      );
    }

    if (metaTheme) {
      metaTheme.setAttribute('content', normalized === 'light' ? '#EBEBD8' : '#28301C');
    }

    if (persist) {
      try {
        localStorage.setItem('mz-theme', normalized);
      } catch (e) {
        // Ignore storage errors
      }
    }

    listeners.forEach((cb) => cb(normalized));
  };

  // Sync initial button attributes with pre-painted attribute
  applyTheme(root.getAttribute('data-theme') || 'dark', false);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  return {
    getTheme: () => (root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'),
    onChange: (cb) => listeners.add(cb),
  };
}

/* ==========================================================================
   2. Sticky Navbar, Scroll-Spy & Mobile Slide-In Drawer
   ========================================================================== */
function initNavbarAndDrawer() {
  const header = document.getElementById('site-header');
  const hamburger = document.getElementById('hamburger-btn');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('mobile-backdrop');
  const closeBtn = document.getElementById('drawer-close');
  const navLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const updateHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  // Active link indicator via IntersectionObserver
  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === id;
      link.classList.toggle('is-active', isMatch);
    });
  };

  if ('IntersectionObserver' in window && sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-38% 0px -52% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  // Mobile Drawer Controls
  let lastFocused = null;

  const setDrawerState = (open) => {
    if (!drawer || !backdrop || !hamburger) return;
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    hamburger.classList.toggle('is-open', open);

    drawer.setAttribute('aria-hidden', String(!open));
    backdrop.setAttribute('aria-hidden', String(!open));
    hamburger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';

    if (open) {
      lastFocused = document.activeElement;
      if (closeBtn) closeBtn.focus();
    } else if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
      lastFocused = null;
    }
  };

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      const isOpen = drawer && drawer.classList.contains('is-open');
      setDrawerState(!isOpen);
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', () => setDrawerState(false));
  if (backdrop) backdrop.addEventListener('click', () => setDrawerState(false));

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setDrawerState(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('is-open')) {
      setDrawerState(false);
    }
  });
}

/* ==========================================================================
   3. Profile Photo Graceful Placeholder
   ========================================================================== */
function initProfileFallback() {
  const frame = document.getElementById('profile-frame');
  const photo = document.getElementById('profile-photo');
  if (!frame || !photo) return;

  const showPlaceholder = () => frame.classList.add('is-missing');
  const showPhoto = () => frame.classList.remove('is-missing');

  photo.addEventListener('error', showPlaceholder);
  photo.addEventListener('load', () => {
    if (photo.naturalWidth > 0) {
      showPhoto();
    } else {
      showPlaceholder();
    }
  });

  if (photo.complete && photo.naturalWidth === 0) {
    showPlaceholder();
  }
}

/* ==========================================================================
   4. Interactive Neural Network & Industrial Circuit Canvas
   ========================================================================== */
function initNeuralCanvas({ prefersReducedMotion, themeCtrl }) {
  const canvas = document.getElementById('neural-canvas');
  const hero = document.getElementById('home');
  if (!canvas || !hero) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let traces = [];
  let pulses = [];
  let rafId = null;
  let isHeroVisible = true;
  let scrollProgress = 0;

  const pointer = {
    x: -9999,
    y: -9999,
    normX: 0,
    normY: 0,
    active: false,
  };

  const getPalette = () => {
    const isLight = themeCtrl.getTheme() === 'light';
    return isLight
      ? {
          node: 'rgba(99, 117, 69, 0.72)',
          nodeCore: 'rgba(75, 91, 50, 0.9)',
          lineRgb: '99, 117, 69',
          trace: 'rgba(99, 117, 69, 0.14)',
          pulse: 'rgba(75, 91, 50, 0.75)',
          glow: 'rgba(155, 166, 133, 0.24)',
        }
      : {
          node: 'rgba(215, 186, 114, 0.72)',
          nodeCore: 'rgba(242, 242, 232, 0.85)',
          lineRgb: '154, 126, 59',
          trace: 'rgba(154, 126, 59, 0.14)',
          pulse: 'rgba(215, 186, 114, 0.85)',
          glow: 'rgba(154, 126, 59, 0.18)',
        };
  };

  let palette = getPalette();
  themeCtrl.onChange(() => {
    palette = getPalette();
    if (prefersReducedMotion) drawFrame(0);
  });

  const buildScene = () => {
    const isSmall = width < 640;
    const isTablet = width < 1024;
    const nodeCount = prefersReducedMotion
      ? isSmall ? 18 : 34
      : isSmall ? 24 : isTablet ? 44 : 68;

    nodes = Array.from({ length: nodeCount }, (_, idx) => {
      const layer = idx % 3 === 0 ? 1.35 : idx % 2 === 0 ? 1 : 0.65;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.36 * layer,
        vy: (Math.random() - 0.5) * 0.36 * layer,
        radius: (Math.random() * 1.8 + 1.4) * (layer * 0.75 + 0.35),
        layer,
        phase: Math.random() * Math.PI * 2,
      };
    });

    // Abstract industrial PCB / PLC orthogonal circuit traces
    const traceCount = isSmall ? 5 : 11;
    traces = [];
    pulses = [];

    for (let i = 0; i < traceCount; i += 1) {
      const startX = Math.random() * width;
      const startY = Math.random() * height;
      const seg1 = (Math.random() > 0.5 ? 1 : -1) * (70 + Math.random() * 120);
      const seg2 = (Math.random() > 0.5 ? 1 : -1) * (45 + Math.random() * 90);
      const horizontalFirst = Math.random() > 0.5;

      const pts = horizontalFirst
        ? [
            { x: startX, y: startY },
            { x: startX + seg1, y: startY },
            { x: startX + seg1, y: startY + seg2 },
          ]
        : [
            { x: startX, y: startY },
            { x: startX, y: startY + seg2 },
            { x: startX + seg1, y: startY + seg2 },
          ];

      traces.push(pts);
      pulses.push({
        traceIndex: i,
        progress: Math.random(),
        speed: 0.0022 + Math.random() * 0.0025,
      });
    }
  };

  const resize = () => {
    const rect = hero.getBoundingClientRect();
    width = Math.max(300, rect.width);
    height = Math.max(420, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildScene();
    if (prefersReducedMotion) drawFrame(0);
  };

  const getPointOnTrace = (pts, t) => {
    const d1 = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    const d2 = Math.hypot(pts[2].x - pts[1].x, pts[2].y - pts[1].y);
    const total = d1 + d2 || 1;
    const dist = t * total;

    if (dist <= d1) {
      const localT = dist / (d1 || 1);
      return {
        x: pts[0].x + (pts[1].x - pts[0].x) * localT,
        y: pts[0].y + (pts[1].y - pts[0].y) * localT,
      };
    }

    const localT = (dist - d1) / (d2 || 1);
    return {
      x: pts[1].x + (pts[2].x - pts[1].x) * localT,
      y: pts[1].y + (pts[2].y - pts[1].y) * localT,
    };
  };

  const drawFrame = (time) => {
    ctx.clearRect(0, 0, width, height);
    const maxDist = width < 640 ? 105 : 145;
    const parallaxX = pointer.normX * 14;
    const parallaxY = pointer.normY * 10 - scrollProgress * 45;

    // 1. Cursor-following soft radial glow inside hero canvas
    if (pointer.active && !prefersReducedMotion) {
      const grad = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 190);
      grad.addColorStop(0, palette.glow);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, 190, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Orthogonal Circuit Traces + Moving Data Pulses
    ctx.lineWidth = 1;
    traces.forEach((pts) => {
      ctx.strokeStyle = palette.trace;
      ctx.beginPath();
      ctx.moveTo(pts[0].x + parallaxX * 0.4, pts[0].y + parallaxY * 0.4);
      ctx.lineTo(pts[1].x + parallaxX * 0.4, pts[1].y + parallaxY * 0.4);
      ctx.lineTo(pts[2].x + parallaxX * 0.4, pts[2].y + parallaxY * 0.4);
      ctx.stroke();

      // Terminal solder pads
      [pts[0], pts[2]].forEach((endPt) => {
        ctx.fillStyle = palette.trace;
        ctx.beginPath();
        ctx.arc(endPt.x + parallaxX * 0.4, endPt.y + parallaxY * 0.4, 2.3, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    if (!prefersReducedMotion) {
      pulses.forEach((pulse) => {
        pulse.progress = (pulse.progress + pulse.speed) % 1;
        const pos = getPointOnTrace(traces[pulse.traceIndex], pulse.progress);
        ctx.fillStyle = palette.pulse;
        ctx.beginPath();
        ctx.arc(pos.x + parallaxX * 0.4, pos.y + parallaxY * 0.4, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 3. Update & Draw Neural Network Nodes & Connections
    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];

      if (!prefersReducedMotion) {
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 160) {
            const force = ((160 - dist) / 160) * 0.018;
            n.x -= dx * force;
            n.y -= dy * force;
          }
        }
      }

      const drawX = n.x + parallaxX * n.layer;
      const drawY = n.y + parallaxY * n.layer;

      // Connect nearby nodes
      for (let j = i + 1; j < nodes.length; j += 1) {
        const m = nodes[j];
        const mx = m.x + parallaxX * m.layer;
        const my = m.y + parallaxY * m.layer;
        const dist = Math.hypot(drawX - mx, drawY - my);

        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.28;
          ctx.strokeStyle = `rgba(${palette.lineRgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(drawX, drawY);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }
      }

      // Connect nearby pointer to nodes
      if (pointer.active) {
        const pDist = Math.hypot(drawX - pointer.x, drawY - pointer.y);
        if (pDist < maxDist * 1.15) {
          const pAlpha = (1 - pDist / (maxDist * 1.15)) * 0.4;
          ctx.strokeStyle = `rgba(${palette.lineRgb}, ${pAlpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(drawX, drawY);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      // Node glow & core
      const pulseScale = prefersReducedMotion ? 1 : 0.85 + 0.25 * Math.sin(time * 0.002 + n.phase);
      ctx.fillStyle = n.layer > 1.1 ? palette.nodeCore : palette.node;
      ctx.beginPath();
      ctx.arc(drawX, drawY, n.radius * pulseScale, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const loop = (time) => {
    if (!isHeroVisible || document.hidden || prefersReducedMotion) {
      rafId = null;
      return;
    }
    drawFrame(time);
    rafId = requestAnimationFrame(loop);
  };

  const startLoop = () => {
    if (!prefersReducedMotion && !rafId && isHeroVisible && !document.hidden) {
      rafId = requestAnimationFrame(loop);
    }
  };

  // Pointer Tracking
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const rect = hero.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.normX = (pointer.x / rect.width - 0.5) * 2;
    pointer.normY = (pointer.y / rect.height - 0.5) * 2;
    pointer.active = true;
  });

  hero.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  // Scroll response
  window.addEventListener(
    'scroll',
    () => {
      const heroH = hero.offsetHeight || 1;
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / heroH));
    },
    { passive: true }
  );

  // Pause animation when Hero is offscreen
  if ('IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0].isIntersecting;
        if (isHeroVisible) startLoop();
      },
      { threshold: 0.05 }
    );
    heroObserver.observe(hero);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) startLoop();
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 140);
  });

  resize();
  startLoop();
}

/* ==========================================================================
   5. Scroll Reveal & Education Timeline Progress
   ========================================================================== */
function initScrollAnimations({ prefersReducedMotion }) {
  const reveals = Array.from(document.querySelectorAll('.reveal'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    reveals.forEach((el) => revealObserver.observe(el));
  }

  // Animated vertical timeline line progress
  const timeline = document.getElementById('education-timeline');
  const progressBar = document.getElementById('timeline-progress');

  if (timeline && progressBar) {
    const updateTimeline = () => {
      const rect = timeline.getBoundingClientRect();
      const viewportH = window.innerHeight;
      const start = viewportH * 0.82;
      const total = rect.height + viewportH * 0.35;
      const elapsed = start - rect.top;
      const pct = Math.max(0, Math.min(100, (elapsed / (total || 1)) * 100));
      progressBar.style.height = `${pct.toFixed(1)}%`;
    };

    window.addEventListener('scroll', updateTimeline, { passive: true });
    updateTimeline();
  }
}

/* ==========================================================================
   6. Pointer Glow, Magnetic Buttons & Subtle 3D Card Tilt (Desktop Only)
   ========================================================================== */
function initPointerEffects({ prefersReducedMotion, isFinePointer }) {
  if (prefersReducedMotion || !isFinePointer) return;

  const cursorGlow = document.getElementById('cursor-glow');
  if (cursorGlow) {
    let targetX = -400;
    let targetY = -400;
    let currentX = -400;
    let currentY = -400;
    let glowRunning = false;

    const animateGlow = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      cursorGlow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;

      if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
        requestAnimationFrame(animateGlow);
      } else {
        glowRunning = false;
      }
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        document.body.classList.add('has-pointer-move');
        targetX = e.clientX;
        targetY = e.clientY;
        if (!glowRunning) {
          glowRunning = true;
          requestAnimationFrame(animateGlow);
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      document.body.classList.remove('has-pointer-move');
    });
  }

  // Subtle magnetic pull on CTA buttons
  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = e.clientX - rect.left - rect.width / 2;
      const relY = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate3d(${(relX * 0.14).toFixed(1)}px, ${(relY * 0.18).toFixed(1)}px, 0)`;
    });

    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });

  // Subtle 3D tilt on interactive cards
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const rotX = (-py * 4.5).toFixed(2);
      const rotY = (px * 4.5).toFixed(2);
      card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-2px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

/* ==========================================================================
   7. Interactive Skills Category Filter
   ========================================================================== */
function initSkillsFilter() {
  const tabs = Array.from(document.querySelectorAll('[data-skill-filter]'));
  const cards = Array.from(document.querySelectorAll('[data-skill-cat]'));
  if (!tabs.length || !cards.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.skillFilter;

      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.skillCat === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          card.classList.add('is-visible');
        }
      });
    });
  });
}

/* ==========================================================================
   8. Projects Modal & Placeholder Action Handlers
   ========================================================================== */
const PROJECTS_DATA = {
  'food-waste-prediction': {
    title: 'Restaurant Food Waste Prediction',
    category: 'Machine Learning / Predictive Analytics',
    overview:
      '[Placeholder Overview] This project structure is prepared for your Restaurant Food Waste Prediction documentation. Replace these sections with your exact dataset description, feature engineering choices, modeling pipeline, and observed outcomes.',
    pipeline: [
      'Data Ingestion & Cleaning: Restaurant order records, prep quantities, and spoilage logs.',
      'Feature Engineering: Day-of-week seasonality, menu item velocity, and inventory shelf-life windows.',
      'Modeling & Evaluation: Regression / forecasting pipeline built with Python and Scikit-learn.',
      'Interactive Interface: Structured for deployment as a Streamlit prediction dashboard.',
    ],
    tags: ['Python', 'Pandas', 'Scikit-learn', 'Matplotlib / Seaborn', 'Streamlit'],
  },
};

function initProjectsModal(toastCtrl) {
  const modal = document.getElementById('project-modal');
  const modalTitle = document.getElementById('modal-project-title');
  const modalCategory = document.getElementById('modal-project-category');
  const modalBody = document.getElementById('modal-project-body');
  const closeBtn = document.getElementById('modal-close-btn');

  let lastTrigger = null;

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const openModal = (projectId, trigger) => {
    const data = PROJECTS_DATA[projectId];
    if (!data || !modal || !modalTitle || !modalCategory || !modalBody) return;

    lastTrigger = trigger;
    modalTitle.textContent = data.title;
    modalCategory.textContent = data.category;

    modalBody.innerHTML = '';

    const overviewBox = document.createElement('div');
    overviewBox.className = 'modal-section-box';
    const overviewH4 = document.createElement('h4');
    overviewH4.textContent = 'Editable Project Overview';
    const overviewP = document.createElement('p');
    overviewP.textContent = data.overview;
    overviewBox.append(overviewH4, overviewP);

    const pipelineBox = document.createElement('div');
    pipelineBox.className = 'modal-section-box';
    const pipelineH4 = document.createElement('h4');
    pipelineH4.textContent = 'Pipeline Architecture Template';
    const list = document.createElement('ul');
    list.className = 'about-bullet-list';
    data.pipeline.forEach((step) => {
      const li = document.createElement('li');
      li.textContent = step;
      list.appendChild(li);
    });
    pipelineBox.append(pipelineH4, list);

    const tagsRow = document.createElement('div');
    tagsRow.className = 'tech-tag-row';
    data.tags.forEach((tag) => {
      const span = document.createElement('span');
      span.className = 'tech-tag';
      span.textContent = tag;
      tagsRow.appendChild(span);
    });

    modalBody.append(overviewBox, pipelineBox, tagsRow);

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  };

  document.querySelectorAll('.js-view-project').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.dataset.projectId, btn);
    });
  });

  document.querySelectorAll('.js-github-placeholder').forEach((btn) => {
    btn.addEventListener('click', () => {
      toastCtrl.show(
        `GitHub link for "${btn.dataset.projectTitle}" is a placeholder — add your repository URL when ready.`
      );
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

/* ==========================================================================
   9. Testimonials Carousel
   ========================================================================== */
function initTestimonialsCarousel() {
  const track = document.getElementById('testimonial-track');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');
  const dots = Array.from(document.querySelectorAll('#testimonial-dots .carousel-dot'));
  if (!track || !dots.length) return;

  const totalSlides = dots.length;
  let currentIndex = 0;

  const goToSlide = (index) => {
    currentIndex = (index + totalSlides) % totalSlides;
    track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;

    dots.forEach((dot, idx) => {
      const active = idx === currentIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  };

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.slide);
      if (!Number.isNaN(idx)) goToSlide(idx);
    });
  });

  // Touch swipe support
  let touchStartX = 0;
  track.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );

  track.addEventListener(
    'touchend',
    (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) {
        goToSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    },
    { passive: true }
  );
}

/* ==========================================================================
   10. Contact Form Validation & Service-Backed Submission
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit-btn');
  const statusEl = document.getElementById('form-status');
  if (!form || !submitBtn || !statusEl) return;

  const fields = {
    name: {
      input: document.getElementById('contact-name'),
      error: document.getElementById('error-name'),
      validate: (val) =>
        val.trim().length >= 2 ? '' : 'Please enter your full name (at least 2 characters).',
    },
    email: {
      input: document.getElementById('contact-email'),
      error: document.getElementById('error-email'),
      validate: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
          ? ''
          : 'Please enter a valid email address.',
    },
    subject: {
      input: document.getElementById('contact-subject'),
      error: document.getElementById('error-subject'),
      validate: (val) =>
        val.trim().length >= 3 ? '' : 'Please provide a brief subject (at least 3 characters).',
    },
    message: {
      input: document.getElementById('contact-message'),
      error: document.getElementById('error-message'),
      validate: (val) =>
        val.trim().length >= 10
          ? ''
          : 'Please share a bit more detail (at least 10 characters).',
    },
  };

  const setStatus = (type, text) => {
    statusEl.className = 'form-status';
    if (text) {
      statusEl.classList.add('is-visible', `is-${type}`);
      statusEl.textContent = text;
    } else {
      statusEl.textContent = '';
    }
  };

  const validateField = (key) => {
    const field = fields[key];
    if (!field || !field.input || !field.error) return true;
    const message = field.validate(field.input.value);
    field.error.textContent = message;
    field.input.classList.toggle('is-invalid', Boolean(message));
    field.input.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  };

  Object.keys(fields).forEach((key) => {
    const input = fields[key].input;
    if (!input) return;
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        validateField(key);
      }
      if (statusEl.classList.contains('is-visible')) {
        setStatus('', '');
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('', '');

    let allValid = true;
    Object.keys(fields).forEach((key) => {
      if (!validateField(key)) allValid = false;
    });

    if (!allValid) {
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      setStatus('error', 'Please fix the highlighted fields before sending.');
      return;
    }

    const endpoint = (form.dataset.endpoint || '').trim();
    if (!endpoint) {
      setStatus(
        'info',
        'Validation passed, but no form submission service is configured yet. Add your form endpoint URL to data-endpoint on #contact-form (e.g., Formspree or Web3Forms) to enable live submissions.'
      );
      return;
    }

    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    try {
      const payload = {
        name: fields.name.input.value.trim(),
        email: fields.email.input.value.trim(),
        subject: fields.subject.input.value.trim(),
        message: fields.message.input.value.trim(),
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Submission failed with status ${response.status}`);
      }

      form.reset();
      setStatus('success', 'Thank you! Your message has been submitted successfully.');
    } catch (err) {
      setStatus(
        'error',
        'Unable to submit the message right now. Please verify the configured form service or try again later.'
      );
    } finally {
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
    }
  });
}

/* ==========================================================================
   11. Footer Dynamic Year, Back-to-Top & Toast Helper
   ========================================================================== */
function initFooter(toastCtrl) {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.querySelectorAll('.js-social-placeholder').forEach((btn) => {
    btn.addEventListener('click', () => {
      toastCtrl.show(
        `${btn.dataset.platform} link is currently a placeholder — update index.html with your real profile URL.`
      );
    });
  });
}

function initToast() {
  const toastEl = document.getElementById('toast-banner');
  let timer = null;

  return {
    show(message) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add('is-visible');
      toastEl.setAttribute('aria-hidden', 'false');
      clearTimeout(timer);
      timer = setTimeout(() => {
        toastEl.classList.remove('is-visible');
        toastEl.setAttribute('aria-hidden', 'true');
      }, 3600);
    },
  };
}
