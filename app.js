(() => {
  'use strict';

  // Mark document as JS-enhanced for progressive reveal styling
  document.documentElement.classList.add('js-enhanced');

  // 1. Mobile navigation toggle
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Reading progress hairline + Nav scroll-spy
  const progressBar = document.getElementById('read-progress-bar');
  const navSectionLinks = Array.from(document.querySelectorAll('[data-nav-section]'));
  const observedSections = navSectionLinks
    .map((a) => ({ id: a.getAttribute('data-nav-section'), link: a, el: document.getElementById(a.getAttribute('data-nav-section')) }))
    .filter((item) => item.el);

  let rafPending = false;
  const updateScrollUI = () => {
    rafPending = false;
    if (progressBar) {
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (observedSections.length) {
      const threshold = window.scrollY + 140;
      let currentId = '';
      for (const item of observedSections) {
        if (item.el.offsetTop <= threshold) {
          currentId = item.id;
        }
      }
      observedSections.forEach((item) => {
        item.link.classList.toggle('active', item.id === currentId);
      });
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  // 3. Restrained section reveal (respects prefers-reduced-motion)
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.04 }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // 4. Interactive Harness 4-Stage Cards + 4-Tab Obsidian Inspector (bidirectional sync)
  const stageCards = Array.from(document.querySelectorAll('[data-stage-trigger]'));
  const activateHarnessStage = (target) => {
    const group = document.querySelector('[data-tab-group="harness"]');
    if (!group) return;

    group.querySelectorAll('[data-tab-target]').forEach((btn) => {
      const active = btn.getAttribute('data-tab-target') === target;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    group.querySelectorAll('[data-tab-panel]').forEach((panel) => {
      const active = panel.getAttribute('data-tab-panel') === target;
      panel.classList.toggle('is-active', active);
    });

    stageCards.forEach((card) => {
      const active = card.getAttribute('data-stage-trigger') === target;
      card.classList.toggle('is-active', active);
      card.setAttribute('aria-pressed', String(active));
      const cue = card.querySelector('.stage-cue');
      if (cue) cue.textContent = active ? 'Inspecting \u2193' : 'Inspect \u2193';
    });
  };

  document.querySelectorAll('[data-tab-group="harness"] [data-tab-target]').forEach((btn) => {
    btn.addEventListener('click', () => activateHarnessStage(btn.getAttribute('data-tab-target')));
  });

  stageCards.forEach((card) => {
    card.addEventListener('click', () => activateHarnessStage(card.getAttribute('data-stage-trigger')));
  });

  // Hero micro-pipeline chips jump smoothly to #harness and activate the matching stage
  document.querySelectorAll('[data-jump-stage]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const target = chip.getAttribute('data-jump-stage');
      activateHarnessStage(target);
      const harnessEl = document.getElementById('harness');
      if (harnessEl) {
        harnessEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  // 5. Screenshot switcher + Lazy-loaded Workmap in-place Interactive Sandbox
  const workmapShotBox = document.getElementById('workmap-shot-box');
  const workmapSandbox = document.getElementById('workmap-sandbox');
  const workmapIframe = document.getElementById('workmap-iframe');
  const workmapLiveTab = document.getElementById('workmap-live-tab');

  const openWorkmapSandbox = () => {
    if (!workmapSandbox || !workmapShotBox || !workmapLiveTab) return;
    const switcher = workmapLiveTab.closest('[data-switcher]');
    if (switcher) {
      switcher.querySelectorAll('.shot-tab').forEach((b) => {
        const active = b === workmapLiveTab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    }
    workmapShotBox.hidden = true;
    workmapSandbox.hidden = false;
    if (workmapIframe && !workmapIframe.getAttribute('src')) {
      workmapIframe.setAttribute('src', workmapIframe.getAttribute('data-src'));
    }
  };

  if (workmapLiveTab) {
    workmapLiveTab.addEventListener('click', openWorkmapSandbox);
  }

  // Hero "Try Workmap Sandbox" CTA & preview card scroll to #workmap and activate Live Sandbox
  document.querySelectorAll('[data-launch-sandbox]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openWorkmapSandbox();
      const target = document.getElementById('workmap');
      if (target) {
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  document.querySelectorAll('[data-switcher]').forEach((switcher) => {
    const imgEl = document.getElementById(switcher.getAttribute('data-target-img'));
    const capEl = document.getElementById(switcher.getAttribute('data-target-cap'));
    const triggerEl = imgEl ? imgEl.closest('[data-lightbox]') : null;
    if (!imgEl) return;

    switcher.querySelectorAll('[data-src]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-src');
        const alt = btn.getAttribute('data-alt') || '';
        const cap = btn.getAttribute('data-cap') || '';

        switcher.querySelectorAll('.shot-tab').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        // If this is the Workmap switcher, hide sandbox and restore screenshot view
        if (switcher.contains(workmapLiveTab) && workmapShotBox && workmapSandbox) {
          workmapSandbox.hidden = true;
          workmapShotBox.hidden = false;
        }

        imgEl.setAttribute('src', src);
        imgEl.setAttribute('alt', alt);
        if (capEl) capEl.textContent = cap;
        if (triggerEl) {
          triggerEl.setAttribute('data-lightbox-src', src);
          triggerEl.setAttribute('data-lightbox-caption', cap);
        }
      });
    });
  });

  // 6. Copy-to-clipboard (spec code block + footer email copy button)
  const copyString = (text, btn, doneLabel) => {
    const original = btn.textContent;
    const finish = () => {
      btn.textContent = doneLabel;
      btn.classList.add('is-copied');
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('is-copied');
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(finish).catch(() => {});
    }
  };

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-copy-target'));
      if (target) copyString(target.textContent || '', btn, 'Copied');
    });
  });

  document.querySelectorAll('[data-copy-text]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.getAttribute('data-copy-text');
      if (text) copyString(text, btn, 'Copied \u2713');
    });
  });

  // 7. Screenshot Lightbox Modal
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbClose = document.getElementById('lightbox-close');
  let lastTrigger = null;

  const openLightbox = (src, caption, trigger) => {
    if (!lightbox || !lbImg) return;
    lastTrigger = trigger || null;
    lbImg.setAttribute('src', src);
    lbImg.setAttribute('alt', caption || 'Screenshot preview');
    if (lbCaption) lbCaption.textContent = caption || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const innerImg = trigger.querySelector('img');
      const src = trigger.getAttribute('data-lightbox-src') || (innerImg && innerImg.getAttribute('src'));
      const caption =
        trigger.getAttribute('data-lightbox-caption') || (innerImg && innerImg.getAttribute('alt')) || '';
      if (src) openLightbox(src, caption, trigger);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });
})();
