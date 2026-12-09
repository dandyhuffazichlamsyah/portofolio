/* ==========================================================================
   DANDY HUFFAZ ICHLAMSYAH — HIGH-CRAFT SCROLLYTELLING & INTERACTIVE ENGINE
   Stack: Lenis 1.3.30 + GSAP 3.15.1 ScrollTrigger + Native Dialog + View Transitions
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let lenis = null;
  let ambientPaused = prefersReducedMotion;
  let heroAnimated = false;

  /* === 1. LENIS SMOOTH SCROLL + GSAP TICKER BRIDGE === */
  function initSmoothEngine() {
    if (prefersReducedMotion || typeof window.Lenis === 'undefined') return;

    lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        if (lenis) lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        if (lenis) lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  /* === 2. SCROLL PROGRESS FALLBACK (Native CSS Scroll-Driven Primary) === */
  function initScrollProgressFallback() {
    if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline', 'scroll()')) {
      return;
    }
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    const update = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* === 3. NAVBAR SCROLL STATE, ACTIVE LINK & MOBILE DRAWER === */
  function initNavigation() {
    const nav = document.getElementById('navbar');
    const btn = document.getElementById('hamburger-btn');
    const links = document.getElementById('nav-links-list');
    const navItems = Array.from(document.querySelectorAll('.nav-link'));
    const sectionIds = [
      'tentang', 'akademik', 'pengalaman', 'proyek',
      'sertifikasi', 'prestasi', 'penelitian', 'keahlian', 'kontak'
    ];

    const closeDrawer = () => {
      if (!links || !btn) return;
      links.classList.remove('open');
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
    };

    if (btn && links) {
      btn.addEventListener('click', () => {
        const isOpen = links.classList.toggle('open');
        btn.classList.toggle('open', isOpen);
        btn.setAttribute('aria-expanded', String(isOpen));
      });

      document.addEventListener('click', (e) => {
        if (!btn.contains(e.target) && !links.contains(e.target)) {
          closeDrawer();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && links.classList.contains('open')) {
          closeDrawer();
          btn.focus();
        }
      });
    }

    // Smooth anchor routing through Lenis (with native fallback)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        closeDrawer();

        if (lenis && !prefersReducedMotion) {
          lenis.scrollTo(target, { offset: -76, duration: 1.0 });
        } else {
          const top = target.getBoundingClientRect().top + window.scrollY - 76;
          window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    });

    const onScroll = () => {
      if (nav) {
        nav.classList.toggle('scrolled', window.scrollY > 36);
      }

      const scrollPos = window.scrollY + 140;
      let activeId = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          activeId = id;
        }
      }

      for (const link of navItems) {
        link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* === 4. SUBTLE 2D CANVAS ARCHITECTURAL AMBIENT BEAMS (WCAG 2.2.2 Pausable) === */
  function initHeroAmbientCanvas() {
    const canvas = document.getElementById('hero-ambient-canvas');
    const toggleBtn = document.getElementById('motion-toggle');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = null;
    let isInView = true;
    let time = 0;

    // Diagonal volumetric architectural light beams (antislop.ai.id style, tuned for editorial light)
    const beams = [
      { xBase: 0.16, width: 220, speed: 0.16, amp: 58, phase: 0.0, alpha: 0.055, rgb: '29, 78, 216' },
      { xBase: 0.44, width: 280, speed: 0.12, amp: 74, phase: 1.8, alpha: 0.036, rgb: '24, 24, 27' },
      { xBase: 0.72, width: 240, speed: 0.14, amp: 64, phase: 3.4, alpha: 0.048, rgb: '15, 118, 110' },
      { xBase: 0.92, width: 190, speed: 0.18, amp: 46, phase: 5.1, alpha: 0.032, rgb: '29, 78, 216' },
    ];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame();
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width * 0.5, height * 0.5);
      ctx.rotate(-26 * (Math.PI / 180));
      const diag = Math.hypot(width, height) * 1.4;

      for (const b of beams) {
        const cx = (b.xBase - 0.5) * diag + Math.sin(time * b.speed + b.phase) * b.amp;
        const half = b.width * 0.5;
        const grad = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
        grad.addColorStop(0, `rgba(${b.rgb}, 0)`);
        grad.addColorStop(0.5, `rgba(${b.rgb}, ${b.alpha})`);
        grad.addColorStop(1, `rgba(${b.rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(cx - half, -diag * 0.6, b.width, diag * 1.2);
      }
      ctx.restore();
    };

    const loop = (now) => {
      if (ambientPaused || !isInView || document.hidden) {
        rafId = null;
        return;
      }
      time = now * 0.001;
      drawFrame();
      rafId = requestAnimationFrame(loop);
    };

    const syncToggleUi = () => {
      if (!toggleBtn) return;
      const label = toggleBtn.querySelector('.motion-toggle-label');
      if (label) {
        label.textContent = ambientPaused ? 'Putar Latar' : 'Jeda Latar';
      }
      toggleBtn.setAttribute('aria-label', ambientPaused ? 'Putar animasi latar' : 'Jeda animasi latar');
    };

    if (toggleBtn) {
      syncToggleUi();
      toggleBtn.addEventListener('click', () => {
        ambientPaused = !ambientPaused;
        syncToggleUi();
        if (!ambientPaused && !rafId) {
          rafId = requestAnimationFrame(loop);
        }
      });
    }

    if ('IntersectionObserver' in window) {
      const heroEl = document.getElementById('hero');
      if (heroEl) {
        const io = new IntersectionObserver((entries) => {
          isInView = Boolean(entries[0]?.isIntersecting);
          if (isInView && !ambientPaused && !rafId) {
            rafId = requestAnimationFrame(loop);
          }
        }, { threshold: 0.05 });
        io.observe(heroEl);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && isInView && !ambientPaused && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    });

    window.addEventListener('resize', resize, { passive: true });
    resize();
    if (!ambientPaused) {
      rafId = requestAnimationFrame(loop);
    }
  }

  /* === 5. HERO ROLE CYCLER & METRIC COUNTERS === */
  function initHeroRoleCycler() {
    const el = document.getElementById('hero-tw');
    if (!el) return;

    const roles = [
      'Digital Administrative Specialist',
      'Generative AI & Web/Mobile Developer',
      'Generative AI & Data Engineer',
    ];
    let idx = 0;

    if (prefersReducedMotion) return;

    setInterval(() => {
      if (ambientPaused || document.hidden) return;
      el.classList.add('is-switching');
      setTimeout(() => {
        idx = (idx + 1) % roles.length;
        el.textContent = roles[idx];
        el.classList.remove('is-switching');
      }, 220);
    }, 3200);
  }

  function initMetricCounters() {
    const counters = document.querySelectorAll('.hm-val[data-counter]');
    if (!counters.length || prefersReducedMotion) return;

    counters.forEach((el) => {
      const target = parseInt(el.dataset.counter || '0', 10);
      if (!target) return;
      const start = performance.now();
      const duration = 900;

      const tick = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(eased * target));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* === 6. SPECULAR CURSOR TRACKING & MAGNETIC BUTTONS === */
  function initPointerCraft() {
    if (!supportsHover || prefersReducedMotion) return;

    // Specular sheen tracking (--mx / --my)
    document.querySelectorAll('[data-specular]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }, { passive: true });
    });

    // Subtle tactile magnetic pull on primary buttons
    const gsap = window.gsap;
    if (!gsap) return;

    document.querySelectorAll('.magnetic-btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - rect.left - rect.width / 2) / rect.width;
        const relY = (e.clientY - rect.top - rect.height / 2) / rect.height;
        gsap.to(btn, {
          x: relX * 9,
          y: relY * 6,
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });

      btn.addEventListener('pointerleave', () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.45,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      });
    });
  }

  /* === 7. KINETIC WORD SPLITTER HELPER (Preserves Inline HTML like <strong>) === */
  function splitElementToScrubWords(el) {
    if (!el || el.dataset.splitDone === 'true') return [];
    const words = [];

    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent || '';
        const parts = text.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        for (const part of parts) {
          if (!part) continue;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const span = document.createElement('span');
            span.className = 'scrub-word';
            span.textContent = part;
            frag.appendChild(span);
            words.push(span);
          }
        }
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from(node.childNodes).forEach(walk);
      }
    };

    Array.from(el.childNodes).forEach(walk);
    el.dataset.splitDone = 'true';
    return words;
  }

  /* === 8. NATIVE STICKY SCROLLYTELLING ENGINE (Zero pin-spacer / Zero transform conflict) === */
  function initNativeStickyStages() {
    const heroEl = document.getElementById('hero');
    const tentangEl = document.getElementById('tentang');

    // Act A: Scroll-to-Expand Portal + Character-by-Character Word Morph
    const expandTrack = document.getElementById('scroll-expand-track');
    const expandFrame = document.getElementById('scroll-expand-frame');
    const morphWords = Array.from(document.querySelectorAll('.se-morph-word'));
    const morphDesc = document.getElementById('se-morph-desc');
    const morphPips = Array.from(document.querySelectorAll('.se-pip'));

    const morphDescriptions = [
      'Dari sistem penggajian pergudangan siap audit hingga portal web produksi yang berjalan nyata setiap hari.',
      'Portal institusi pendidikan & organisasi dengan pendaftaran daring terstruktur dan verifikasi transparan.',
      'Platform pembelajaran gamified berbasis Laravel dengan kuis interaktif, progres real-time, dan leaderboard.',
      'Perpaduan latar belakang Distribusi & Delivery Politeknik APP dengan rekayasa perangkat lunak Sistem Informasi.',
    ];

    // Split morph words into per-character flip spans once
    morphWords.forEach((wordEl) => {
      if (wordEl.dataset.charSplit === 'true') return;
      const text = wordEl.textContent || '';
      wordEl.textContent = '';
      Array.from(text).forEach((ch, idx) => {
        const span = document.createElement('span');
        span.className = 'morph-char';
        span.style.setProperty('--ci', String(idx));
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        wordEl.appendChild(span);
      });
      wordEl.dataset.charSplit = 'true';
    });

    let activeMorphIdx = 0;
    const setMorphWord = (idx) => {
      const clamped = Math.max(0, Math.min(morphWords.length - 1, idx));
      if (clamped === activeMorphIdx) return;
      const prev = activeMorphIdx;
      activeMorphIdx = clamped;

      morphWords.forEach((w, i) => {
        w.classList.toggle('is-active', i === clamped);
        w.classList.toggle('is-leaving', i === prev && prev !== clamped);
      });
      morphPips.forEach((p, i) => p.classList.toggle('is-active', i === clamped));
      if (morphDesc && morphDescriptions[clamped]) {
        morphDesc.textContent = morphDescriptions[clamped];
      }
    };

    // Act B: Native Sticky 3D Card-Swap Cinema Stage
    const cinemaTrack = document.getElementById('cinema-track');
    const swapCards = Array.from(document.querySelectorAll('#card-swap-stage .swap-card'));
    const stories = Array.from(document.querySelectorAll('#cinema-track .cinema-story'));
    const railBtns = Array.from(document.querySelectorAll('#cinema-track .cinema-rail-btn'));
    const counterEl = document.getElementById('cinema-counter');
    const progressEl = document.getElementById('cinema-progress-fill');

    let activeAct = 0;

    const applyCardStack = (idx, progressRatio = null) => {
      const clamped = Math.max(0, Math.min(swapCards.length - 1, idx));
      if (clamped !== activeAct) {
        activeAct = clamped;
        swapCards.forEach((card, i) => {
          const diff = i - clamped;
          card.classList.remove('is-exited', 'is-front', 'is-next', 'is-back', 'is-far');
          if (diff < 0) card.classList.add('is-exited');
          else if (diff === 0) card.classList.add('is-front');
          else if (diff === 1) card.classList.add('is-next');
          else if (diff === 2) card.classList.add('is-back');
          else card.classList.add('is-far');
        });
        stories.forEach((st, i) => st.classList.toggle('is-active', i === clamped));
        railBtns.forEach((b, i) => {
          const active = i === clamped;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        if (counterEl) counterEl.textContent = `0${clamped + 1} / 0${swapCards.length}`;
      }

      if (progressEl) {
        const fill = progressRatio !== null ? Math.max(0.06, Math.min(1, progressRatio)) : (clamped + 1) / swapCards.length;
        progressEl.style.transform = `scaleX(${fill})`;
      }
    };

    railBtns.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        if (cinemaTrack && window.innerWidth >= 1024 && !prefersReducedMotion) {
          const rect = cinemaTrack.getBoundingClientRect();
          const trackTop = rect.top + window.scrollY;
          const scrollable = Math.max(1, cinemaTrack.offsetHeight - window.innerHeight);
          const targetY = trackTop + ((i + 0.12) / swapCards.length) * scrollable;
          if (lenis) lenis.scrollTo(targetY, { duration: 0.75 });
          else window.scrollTo({ top: targetY, behavior: 'smooth' });
        } else {
          applyCardStack(i);
        }
      });
    });

    const clamp01 = (v) => Math.max(0, Math.min(1, v));

    const updateStages = () => {
      if (prefersReducedMotion || window.innerWidth < 1024) {
        if (heroEl) {
          heroEl.style.transform = '';
          heroEl.style.opacity = '';
        }
        return;
      }

      const vh = window.innerHeight || 1;

      // 1. Hero subtle sticky curtain recession as #tentang covers it
      if (heroEl && tentangEl) {
        const tTop = tentangEl.getBoundingClientRect().top;
        const coverProgress = clamp01(1 - tTop / vh);
        const heroScale = 1 - coverProgress * 0.032;
        const heroOpacity = 1 - coverProgress * 0.22;
        heroEl.style.transform = `scale(${heroScale.toFixed(4)})`;
        heroEl.style.opacity = heroOpacity.toFixed(3);
      }

      // 2. Act A: Scroll-to-Expand Portal + Word Morph
      if (expandTrack && expandFrame) {
        const rect = expandTrack.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const progress = clamp01(-rect.top / scrollable);

        // Expand symmetrically during first 35% of track, hold full-bleed for word morph
        const expandP = clamp01((vh - rect.top) / (vh * 1.15));
        const scale = 0.86 + expandP * 0.14;
        const radius = Math.round((1 - expandP) * 28);
        expandFrame.style.transform = `scale(${scale.toFixed(4)})`;
        expandFrame.style.borderRadius = `${radius}px`;
        expandFrame.style.setProperty('--beam-x', `${(progress - 0.5) * 80}px`);

        const wordIdx = Math.min(morphWords.length - 1, Math.floor(progress * morphWords.length));
        setMorphWord(wordIdx);
      }

      // 3. Act B: Native Sticky 3D Card-Swap Cinema
      if (cinemaTrack && swapCards.length) {
        const navH = 72;
        const rect = cinemaTrack.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - (vh - navH));
        const progress = clamp01((navH - rect.top) / scrollable);
        const actIdx = Math.min(swapCards.length - 1, Math.floor(progress * swapCards.length));
        applyCardStack(actIdx, progress);
      }
    };

    let ticking = false;
    const scheduleUpdate = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        updateStages();
      });
    };

    if (lenis) {
      lenis.on('scroll', scheduleUpdate);
    }
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    updateStages();
  }

  /* === 9. GSAP SCROLLYTELLING CHOREOGRAPHY (MatchMedia Responsive + Reduced Motion) === */
  function initScrollytelling() {
    initNativeStickyStages();

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOk: '(prefers-reduced-motion: no-preference)',
      },
      (context) => {
        const { motionOk } = context.conditions;
        if (!motionOk) return;

        // A. Hero Kinetic Entrance (runs once on initial load, never hides on resize/rotate)
        if (!heroAnimated) {
          heroAnimated = true;
          const heroTl = gsap.timeline({ defaults: { ease: 'power4.out' } });
          heroTl
            .from('.hero-meta-bar, .hero-label', { y: 18, opacity: 0, duration: 0.5, stagger: 0.05, clearProps: 'transform,opacity,willChange' })
            .from('.kinetic-inner', { yPercent: 108, duration: 0.7, stagger: 0.08, clearProps: 'transform,willChange' }, '-=0.3')
            .from('.hero-typewriter-row, .hero-desc, .hero-btns, .hero-metrics', {
              y: 16,
              opacity: 0,
              duration: 0.5,
              stagger: 0.05,
              clearProps: 'transform,opacity,willChange',
            }, '-=0.4')
            .from('.hero-card', { y: 20, opacity: 0, duration: 0.65, clearProps: 'transform,opacity,willChange' }, '-=0.45');
        }

        // B. Scroll-Scrubbed Kinetic Word Reveal in #tentang
        const scrubTarget = document.querySelector('[data-kinetic-scrub]');
        if (scrubTarget) {
          const words = splitElementToScrubWords(scrubTarget);
          if (words.length) {
            gsap.fromTo(
              words,
              { opacity: 0.22 },
              {
                opacity: 1,
                stagger: 0.04,
                ease: 'none',
                scrollTrigger: {
                  trigger: scrubTarget,
                  start: 'top 84%',
                  end: 'bottom 52%',
                  scrub: 0.4,
                },
              }
            );
          }
        }

        // C. Career Timeline Vertical Progress Spine Scrub
        const spineFill = document.getElementById('tl-spine-fill');
        const timeline = document.querySelector('.pengalaman-timeline');
        if (spineFill && timeline) {
          gsap.fromTo(
            spineFill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: timeline,
                start: 'top 76%',
                end: 'bottom 60%',
                scrub: 0.35,
              },
            }
          );
        }

        // D. Clean One-Shot Reveal Choreography for Cards & Headers
        gsap.utils.toArray('.reveal').forEach((el) => {
          gsap.from(el, {
            y: 22,
            opacity: 0,
            duration: 0.58,
            ease: 'power3.out',
            clearProps: 'transform,opacity,willChange',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          });
        });
      }
    );
  }

  /* === 10. VIEW TRANSITIONS CATEGORY FILTERS (Projects & Certificates) === */
  function initCategoryFilters() {
    const setupFilter = ({ groupName, itemSelector, attrName, counterId, noun }) => {
      const bar = document.querySelector(`[data-filter-group="${groupName}"]`);
      if (!bar) return;

      const pills = Array.from(bar.querySelectorAll('.filter-pill'));
      const items = Array.from(document.querySelectorAll(itemSelector));
      const counterEl = document.getElementById(counterId);

      const applyDomFilter = (filterVal) => {
        let visibleCount = 0;
        items.forEach((item) => {
          const cat = item.getAttribute(attrName) || '';
          const match = filterVal === 'all' || cat === filterVal;
          item.hidden = !match;
          if (match) visibleCount += 1;
        });

        pills.forEach((p) => {
          const active = p.dataset.filter === filterVal;
          p.classList.toggle('is-active', active);
          p.setAttribute('aria-pressed', String(active));
        });

        if (counterEl) {
          counterEl.textContent = `Menampilkan ${visibleCount} ${noun}`;
        }
      };

      pills.forEach((pill) => {
        pill.setAttribute('aria-pressed', String(pill.classList.contains('is-active')));
        pill.addEventListener('click', () => {
          const filterVal = pill.dataset.filter || 'all';
          if (pill.classList.contains('is-active')) return;

          const runUpdate = () => applyDomFilter(filterVal);

          if (typeof document.startViewTransition === 'function' && !prefersReducedMotion) {
            const vt = document.startViewTransition(runUpdate);
            vt.finished.finally(() => {
              if (window.ScrollTrigger) window.ScrollTrigger.refresh();
            });
          } else {
            runUpdate();
            if (window.ScrollTrigger) window.ScrollTrigger.refresh();
          }
        });
      });
    };

    setupFilter({
      groupName: 'projects',
      itemSelector: '#project-showcase-grid .proj-navy-card',
      attrName: 'data-category',
      counterId: 'projects-count-label',
      noun: 'proyek',
    });

    setupFilter({
      groupName: 'certs',
      itemSelector: '#cert-grid .cert-card',
      attrName: 'data-cert-cat',
      counterId: 'certs-count-label',
      noun: 'sertifikat',
    });
  }

  /* === 11. NATIVE <dialog> CERTIFICATE VIEWER (Modern Web Guidance) === */
  function initCertificateDialog() {
    const dialog = document.getElementById('cert-modal');
    const closeBtn = document.getElementById('modal-close');
    const viewerArea = document.getElementById('cert-viewer-area');
    const titleEl = document.getElementById('cert-dialog-title');
    const issuerEl = document.getElementById('cert-dialog-issuer');
    const extLink = document.getElementById('cert-dialog-external');

    if (!dialog || !closeBtn || !viewerArea) return;

    const defaultTemplate = viewerArea.innerHTML;

    const openCard = (card) => {
      const file = (card.dataset.file || '').trim();
      const title = card.dataset.title || 'Detail Sertifikat';
      const issuer = card.dataset.issuer || 'Dokumen Terverifikasi';
      const date = card.dataset.date || '';
      const desc = card.dataset.desc || '';
      const verify = card.dataset.verify || '';

      if (titleEl) titleEl.textContent = title;
      if (issuerEl) issuerEl.textContent = date ? `${issuer} • ${date}` : issuer;

      if (file) {
        const safeUrl = encodeURI(file);
        const ext = file.split('.').pop().toLowerCase();

        if (extLink) {
          extLink.href = safeUrl;
          extLink.hidden = false;
        }

        if (ext === 'pdf') {
          viewerArea.innerHTML = `<iframe src="${safeUrl}" title="${title}" style="width:100%;height:min(68svh,580px);border:1px solid var(--border-hairline);border-radius:10px;background:var(--bg-canvas);"></iframe>`;
        } else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
          viewerArea.innerHTML = `<div style="text-align:center;"><img src="${safeUrl}" alt="${title}" style="max-width:100%;max-height:min(70svh,600px);width:auto;height:auto;margin:0 auto;border-radius:10px;border:1px solid var(--border-hairline);" /></div>`;
        } else {
          viewerArea.innerHTML = `<div style="padding:32px;text-align:center;color:var(--ink-secondary);"><p style="margin-bottom:16px;">Pratinjau langsung tidak tersedia untuk format ini.</p><a href="${safeUrl}" target="_blank" rel="noopener" class="btn-primary">Buka Berkas Sertifikat</a></div>`;
        }
      } else {
        if (extLink) extLink.hidden = true;
        viewerArea.innerHTML = defaultTemplate;

        const mTitle = document.getElementById('modal-cert-title');
        const mIssuer = document.getElementById('modal-cert-issuer');
        const mDate = document.getElementById('modal-cert-date');
        const mDesc = document.getElementById('modal-cert-desc');
        const mVerify = document.getElementById('modal-cert-verify-id');

        if (mTitle) mTitle.textContent = title;
        if (mIssuer) mIssuer.textContent = issuer;
        if (mDate) mDate.textContent = date;
        if (mDesc) mDesc.textContent = desc;
        if (mVerify) mVerify.textContent = verify ? `ID Verifikasi: ${verify.toUpperCase()}` : 'Dokumen Terverifikasi';
      }

      if (lenis) lenis.stop();
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    };

    document.querySelectorAll('.cert-card').forEach((card) => {
      card.addEventListener('click', () => openCard(card));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCard(card);
        }
      });
    });

    closeBtn.addEventListener('click', () => dialog.close('close'));

    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      if (lenis) lenis.start();

      // Clear iframe/heavy media once exit animation settles (or immediately under reduced motion)
      const clearViewer = () => {
        if (!dialog.open) viewerArea.innerHTML = defaultTemplate;
      };
      const anims = typeof dialog.getAnimations === 'function' ? dialog.getAnimations() : [];
      if (anims.length > 0) {
        Promise.allSettled(anims.map((a) => a.finished)).then(clearViewer);
      } else {
        clearViewer();
      }
    });

    // Progressive fallback for browsers without native <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e); });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e)) dialog.close('dismiss');
      });
    }
  }

  /* === 12. DETERMINISTIC CONTACT FORM FSM (IDLE | VALIDATING | SUBMITTING | SUCCESS | ERROR) === */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('f-name');
    const emailInput = document.getElementById('f-email');
    const msgInput = document.getElementById('f-msg');
    const submitBtn = document.getElementById('form-submit');
    const statusBox = document.getElementById('form-ok');
    const statusText = document.getElementById('form-status-text');

    const setFieldError = (input, errId, message) => {
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = message;
      if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    };

    const clearOnInput = (input, errId) => {
      if (!input) return;
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') {
          setFieldError(input, errId, '');
        }
      });
    };

    clearOnInput(nameInput, 'err-name');
    clearOnInput(emailInput, 'err-email');
    clearOnInput(msgInput, 'err-msg');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.dataset.state === 'SUBMITTING') return;

      form.dataset.state = 'VALIDATING';
      if (statusBox) statusBox.hidden = true;

      const nameVal = (nameInput?.value || '').trim();
      const emailVal = (emailInput?.value || '').trim();
      const msgVal = (msgInput?.value || '').trim();

      let valid = true;
      if (nameVal.length < 2) {
        setFieldError(nameInput, 'err-name', 'Masukkan nama lengkap minimal 2 karakter.');
        valid = false;
      } else {
        setFieldError(nameInput, 'err-name', '');
      }

      if (!emailRegex.test(emailVal)) {
        setFieldError(emailInput, 'err-email', 'Masukkan alamat email yang valid.');
        valid = false;
      } else {
        setFieldError(emailInput, 'err-email', '');
      }

      if (msgVal.length < 10) {
        setFieldError(msgInput, 'err-msg', 'Tuliskan pesan minimal 10 karakter.');
        valid = false;
      } else {
        setFieldError(msgInput, 'err-msg', '');
      }

      if (!valid) {
        form.dataset.state = 'ERROR';
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      form.dataset.state = 'SUBMITTING';
      const labelSpan = submitBtn?.querySelector('.btn-label');
      if (submitBtn) submitBtn.disabled = true;
      if (labelSpan) labelSpan.textContent = 'Mengirim...';

      setTimeout(() => {
        form.dataset.state = 'SUCCESS';
        form.reset();
        if (submitBtn) submitBtn.disabled = false;
        if (labelSpan) labelSpan.textContent = 'Kirim Pesan';
        if (statusText) {
          statusText.textContent = 'Pesan berhasil dikirim. Terima kasih telah menghubungi saya.';
        }
        if (statusBox) statusBox.hidden = false;
      }, 750);
    });
  }

  /* === BOOTSTRAP === */
  document.addEventListener('DOMContentLoaded', () => {
    initSmoothEngine();
    initScrollProgressFallback();
    initNavigation();
    initHeroAmbientCanvas();
    initHeroRoleCycler();
    initMetricCounters();
    initPointerCraft();
    initScrollytelling();
    initCategoryFilters();
    initCertificateDialog();
    initContactForm();
  });
})();
