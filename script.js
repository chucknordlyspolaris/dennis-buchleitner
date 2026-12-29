/* ==========================================================================
   DENNIS BUCHLEITNER — INTERACTIVE MOTION & EDITORIAL BEHAVIOR
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initScrollProgressAndHeader();
  initNavScrollSpy();
  initCursorSpotlight();
  initMagneticButtons();
  initRevealObserver();
  initKineticQuote();
  initParallax();
  initBuzzwordTranslator();
  initCounters();
  initMobileMenu();
  initContactForm();
});

/* 1. Scroll Progress Bar & Sticky Header */
function initScrollProgressAndHeader() {
  const bar = document.getElementById('scrollProgress');
  const header = document.getElementById('siteHeader');

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (bar) bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    if (header) header.classList.toggle('is-scrolled', scrollTop > 36);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* 1b. Active Navigation Link Scroll Spy */
function initNavScrollSpy() {
  const links = Array.from(document.querySelectorAll('.main-nav__link'));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!sections.length) return;

  const update = () => {
    const scrollPos = window.scrollY + window.innerHeight * 0.35;
    let currentId = '';

    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) {
        currentId = `#${sec.id}`;
      }
    });

    links.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === currentId);
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* 2. Warm Stage Spotlight Following Cursor */
function initCursorSpotlight() {
  const spot = document.getElementById('cursorSpotlight');
  if (!spot || window.matchMedia('(hover: none)').matches) return;

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;

  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    spot.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    spot.style.opacity = '0';
  });

  const loop = () => {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    spot.style.left = `${currentX}px`;
    spot.style.top = `${currentY}px`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* 3. Magnetic CTA Buttons */
function initMagneticButtons() {
  if (window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.16}px, ${y * 0.22}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* 4. IntersectionObserver Scroll Reveals */
function initRevealObserver() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/* 5. Scroll-Illuminated Kinetic Manifesto Quote */
function initKineticQuote() {
  const container = document.getElementById('kineticQuote');
  if (!container) return;
  const lines = Array.from(container.querySelectorAll('.kq-line'));

  const update = () => {
    const rect = container.getBoundingClientRect();
    const vh = window.innerHeight;
    // Progress from 0 when entering lower viewport to 1 when upper-mid viewport
    const progress = (vh * 0.82 - rect.top) / (vh * 0.65);

    lines.forEach((line, idx) => {
      const threshold = idx / lines.length;
      line.classList.toggle('is-lit', progress >= threshold);
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* 6. Subtle Editorial Parallax */
function initParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = document.querySelectorAll('[data-parallax]');
  if (!els.length) return;

  const update = () => {
    const vh = window.innerHeight;
    els.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.05;
      const rect = el.getBoundingClientRect();
      const offset = (rect.top - vh / 2) * speed;
      el.style.transform = `translate3d(0, ${offset}px, 0)`;
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* 7. Interactive "Corporate Bullshit -> Poetic Truth" Translator */
function initBuzzwordTranslator() {
  const translations = {
    integritet: {
      pdf: '“Vi udviser høj integritet i alle stakeholder-relationer og efterlever vores etiske compliance-rammeværk på tværs af værdikæden.”',
      poem: '“Vi siger det samme, når døren er lukket,<br />som når hele salen klapper —<br />og vi rækker hånden op, før korthuset vælter.”'
    },
    agilitet: {
      pdf: '“Vi arbejder med agil eksekveringskraft og iterativ tilpasning i et volatilt marked med fokus på skalérbar værdiskabelse.”',
      poem: '“Når vinden skifter klokken ti i to,<br />holder vi ikke krisemøde om vejret —<br />vi sætter sejl og griner hele vejen.”'
    },
    innovation: {
      pdf: '“Gennem datadrevet innovation og best-in-class tænkning optimerer vi løbende vores fremtidige produktportefølje.”',
      poem: '“Vi tør stille det dumme spørgsmål først,<br />bygge noget skævt i frokostpausen —<br />og kalde det opfindsomhed, før det bliver en succes.”'
    },
    synergi: {
      pdf: '“Vi skaber tværorganisatorisk synergi ved at nedbryde siloer og aktivere kollektive kompetencer i kerneforretningen.”',
      poem: '“Ingen vinder alene på tredje sal.<br />Når vi deler kaffen og tvivlen ved samme bord,<br />bliver én plus én pludselig til et kor.”'
    }
  };

  const tabs = document.querySelectorAll('.buzz-tab');
  const pdfEl = document.getElementById('pdfText');
  const poemEl = document.getElementById('poetryText');
  const cards = document.querySelectorAll('.compare-card');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.word;
      const data = translations[key];
      if (!data) return;

      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      cards.forEach((c) => c.classList.add('is-switching'));
      setTimeout(() => {
        pdfEl.textContent = data.pdf;
        poemEl.innerHTML = data.poem;
        cards.forEach((c) => c.classList.remove('is-switching'));
      }, 170);
    });
  });
}

/* 8. Animated Stat Counters */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const duration = 1200;
        const start = performance.now();

        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * eased);
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => observer.observe(el));
}

/* 9. Mobile Menu */
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;

  const close = () => {
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    menu.setAttribute('aria-hidden', String(!isOpen));
    toggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
}

/* 10. Interactive Booking Form + Service Preselect */
function initContactForm() {
  const chips = document.querySelectorAll('#interestChips .chip');
  const hiddenInput = document.getElementById('selectedService');
  const form = document.getElementById('contactForm');
  const successBox = document.getElementById('formSuccess');

  const selectChip = (value) => {
    chips.forEach((c) => {
      const match = c.dataset.value === value;
      c.classList.toggle('is-selected', match);
    });
    if (hiddenInput) hiddenInput.value = value;
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => selectChip(chip.dataset.value));
  });

  // Service card deep-links preselect the matching interest chip
  document.querySelectorAll('[data-preselect]').forEach((link) => {
    link.addEventListener('click', () => {
      selectChip(link.dataset.preselect);
    });
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.style.display = 'none';
      if (successBox) {
        successBox.hidden = false;
        successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }
}
