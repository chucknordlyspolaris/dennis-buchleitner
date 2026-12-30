/* ==========================================================================
   DENNIS BUCHLEITNER — INTERACTIVE MOTION & CONVERSION UX (V2)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  loadCmsContent();
  initScrollProgressAndHeader();
  initNavScrollSpy();
  initCursorSpotlight();
  initMagneticButtons();
  initRevealObserver();
  initKineticQuote();
  initParallax();
  initBuzzwordTranslator();
  initStageVerseReader();
  initCounters();
  initMobileMenu();
  initContactForm();
  initShowreelModal();
});

/* 0. Hydrate Editable Content from content.json (Pages CMS) */
async function loadCmsContent() {
  try {
    const res = await fetch('content.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const data = await res.json();

    const setText = (sel, val) => {
      const el = document.querySelector(sel);
      if (el && val !== undefined && val !== null) el.textContent = val;
    };
    const setHtml = (sel, val) => {
      const el = document.querySelector(sel);
      if (el && val !== undefined && val !== null) el.innerHTML = val;
    };
    const setSrc = (sel, val) => {
      const el = document.querySelector(sel);
      if (el && val) el.src = val;
    };

    if (data.site) {
      setText('.site-header .brand__name', data.site.brandName);
      setText('.site-footer .brand__name', data.site.fullName);
      setText('.site-footer__brand p', data.site.tagline);
      setText('.header-actions .btn--gold', data.site.headerCta);
      setText('.floating-book__text', data.site.floatingCta);
      window.__DENNIS_EMAIL__ = data.site.contactEmail || 'dennis@buchleitner.dk';
      const email = window.__DENNIS_EMAIL__;
      const directEl = document.getElementById('directEmailLink');
      const footerEl = document.getElementById('footerEmailLink');
      if (directEl) {
        directEl.textContent = email;
        directEl.href = `mailto:${email}?subject=${encodeURIComponent('Forespørgsel via buchleitner.dk')}`;
      }
      if (footerEl) {
        footerEl.textContent = email;
        footerEl.href = `mailto:${email}`;
      }
    }

    if (data.hero) {
      setText('.hero .eyebrow span:last-child', data.hero.eyebrow);
      const lines = document.querySelectorAll('.hero__title .line-reveal');
      if (lines[0] && data.hero.line1) lines[0].textContent = data.hero.line1;
      if (lines[1] && data.hero.line2Highlight) {
        lines[1].innerHTML = `${data.hero.line2Before || ''}<em class="text-gold">${data.hero.line2Highlight}</em>${data.hero.line2After || ''}`;
      }
      if (lines[2] && data.hero.line3) lines[2].textContent = data.hero.line3;
      setHtml('.hero__subtitle', data.hero.subtitle);
      setText('.hero__ctas .btn--gold span', data.hero.primaryCta);
      setText('.hero__ctas .btn--ghost span', data.hero.secondaryCta);
      setSrc('.hero__img', data.hero.heroImage);
      setText('.hero__floating-top .mono-tag:last-child', data.hero.floatingLocation);
      setText('.hero__floating-quote', data.hero.floatingQuote);

      if (Array.isArray(data.hero.stats)) {
        const statEls = document.querySelectorAll('.hero__proof .hero__stat-mini');
        data.hero.stats.forEach((st, i) => {
          if (!statEls[i]) return;
          const strong = statEls[i].querySelector('strong');
          const span = statEls[i].querySelector('span');
          if (strong && st.value) strong.textContent = st.value;
          if (span && st.label) span.textContent = st.label;
        });
      }
    }

    if (data.kernen) {
      setText('#kernen .lead-p', data.kernen.lead);
      setText('#kernen .inline-pullquote', data.kernen.pullquote);
      setSrc('#kernen .editorial-figure img', data.kernen.photo);
      setText('#kernen .editorial-figure__caption span:last-child', data.kernen.photoCaption);
    }

    if (data.about) {
      setSrc('.about-portrait__frame img', data.about.portraitImage);
      setText('#om-dennis .lead-p', data.about.lead);
      const statNums = document.querySelectorAll('#om-dennis .stat-box__num[data-count]');
      if (statNums[0] && data.about.yearsExperience) {
        statNums[0].dataset.count = data.about.yearsExperience;
        statNums[0].textContent = data.about.yearsExperience;
      }
      if (statNums[1] && data.about.showsCount) {
        statNums[1].dataset.count = data.about.showsCount;
        statNums[1].textContent = data.about.showsCount;
      }
      const stripCards = document.querySelectorAll('.stage-strip__card');
      if (stripCards[0]) {
        const img = stripCards[0].querySelector('img');
        const cap = stripCards[0].querySelector('figcaption');
        if (img && data.about.galleryLeftImage) img.src = data.about.galleryLeftImage;
        if (cap && data.about.galleryLeftCaption) cap.textContent = data.about.galleryLeftCaption;
      }
      if (stripCards[1]) {
        const img = stripCards[1].querySelector('img');
        const cap = stripCards[1].querySelector('figcaption');
        if (img && data.about.galleryRightImage) img.src = data.about.galleryRightImage;
        if (cap && data.about.galleryRightCaption) cap.textContent = data.about.galleryRightCaption;
      }
    }

    if (Array.isArray(data.testimonials) && data.testimonials.length) {
      const grid = document.querySelector('.testimonials__grid');
      if (grid) {
        grid.innerHTML = data.testimonials
          .map(
            (t) => `
            <blockquote class="quote-card">
              <p>${t.quote}</p>
              <footer>
                <strong>${t.author}</strong>
                <span>${t.context}</span>
              </footer>
            </blockquote>`
          )
          .join('');
      }
    }

    if (Array.isArray(data.faq) && data.faq.length) {
      const list = document.querySelector('.faq-list');
      if (list) {
        list.innerHTML = data.faq
          .map(
            (item, idx) => `
            <details class="faq-item"${idx === 0 ? ' open' : ''}>
              <summary>${item.question}</summary>
              <p>${item.answer}</p>
            </details>`
          )
          .join('');
      }
    }

    if (data.contact) {
      setText('.contact-copy__lead', data.contact.lead);
      setText('#contactForm button[type="submit"] span', data.contact.submitButton);
      setText('.form-reassure', data.contact.reassure);
    }
  } catch (err) {
    // Fallback gracefully to static HTML
  }
}

/* 1. Scroll Progress Bar, Sticky Header & Floating Booking Pill */
function initScrollProgressAndHeader() {
  const bar = document.getElementById('scrollProgress');
  const header = document.getElementById('siteHeader');
  const floatingBook = document.getElementById('floatingBook');
  const contactSection = document.getElementById('kontakt');

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (bar) bar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    if (header) header.classList.toggle('is-scrolled', scrollTop > 36);

    if (floatingBook && contactSection) {
      const contactTop = contactSection.getBoundingClientRect().top;
      const showPill = scrollTop > window.innerHeight * 0.75 && contactTop > window.innerHeight * 0.65;
      floatingBook.classList.toggle('is-visible', showPill);
    }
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
      btn.style.transform = `translate(${x * 0.15}px, ${y * 0.2}px)`;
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
    },
    opfindsomhed: {
      pdf: '“Efter fusionen implementerer vi opfindsomhed som strategisk kerneværdi med henblik på kulturel konsolidering.”',
      poem: '“To stolte skibe med hver deres kort<br />bygger ikke én ny båd af kompromiser —<br />de opfinder en kurs, ingen før har sejlet.”'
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

/* 8. Interactive Live Spoken Word Stage Reader */
function initStageVerseReader() {
  const pieces = {
    strategidag: {
      tag: 'LIVE EKSEMPEL // STRATEGI',
      lines: [
        'Vi har slidt ordene op i PowerPoint,',
        'hængt “agilitet” op ved kaffemaskinen som pynt,',
        'men en virksomhed er aldrig et regneark i jakkesæt —',
        'den er lyden af stolen, der skubbes ind, når nogen lytter rigtigt,',
        'og modet til at sige højt, hvad vi egentlig bygger sammen.'
      ]
    },
    sparrow: {
      tag: 'CASE // SPARROW MICROCHIPS',
      lines: [
        'Vi bygger brikker så små, at øjet må give op,',
        'men drømmen bag skærmene er alt andet end lille.',
        'Klokken otte ved kaffen opstår de skæve idéer,',
        'hvor nørderi bliver til stolthed og fremtid —',
        'og silicium pludselig får sit helt eget hjerte.'
      ]
    },
    fusion: {
      tag: 'CASE // FAGFORENINGS-FUSION',
      lines: [
        'Der var engang to stolte huse på hver sin side af gaden,',
        'begge med sange i væggene og kampe i ryggen.',
        'Ingen bad dem glemme, hvor de kom fra —',
        'for opfindsomhed handler ikke om at slette historien,',
        'men om at skrive næste kapitel med dobbelt så mange stemmer.'
      ]
    }
  };

  const buttons = document.querySelectorAll('.piece-btn');
  const stage = document.getElementById('verseStage');
  const tagEl = document.getElementById('pieceTag');
  const playBtn = document.getElementById('playRhythmBtn');
  const playLabel = document.getElementById('playRhythmLabel');
  const playIcon = playBtn ? playBtn.querySelector('.play-rhythm-btn__icon') : null;
  if (!stage || !playBtn) return;

  let timer = null;
  let currentIndex = 0;

  const stopPlayback = () => {
    if (timer) clearInterval(timer);
    timer = null;
    playBtn.classList.remove('is-playing');
    if (playLabel) playLabel.textContent = 'Afspil rytme';
    if (playIcon) playIcon.textContent = '▶';
  };

  const renderPiece = (key) => {
    stopPlayback();
    const piece = pieces[key];
    if (!piece) return;
    if (tagEl) tagEl.textContent = piece.tag;
    stage.innerHTML = piece.lines
      .map((line, i) => `<p class="verse-line${i === 0 ? ' is-active' : ''}">${line}</p>`)
      .join('');
    currentIndex = 0;
  };

  const stepLine = () => {
    const lineEls = Array.from(stage.querySelectorAll('.verse-line'));
    if (!lineEls.length) return;
    lineEls.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === currentIndex);
      el.classList.toggle('is-done', idx < currentIndex);
    });
    currentIndex += 1;
    if (currentIndex >= lineEls.length) {
      setTimeout(() => {
        stopPlayback();
        currentIndex = 0;
      }, 1800);
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      renderPiece(btn.dataset.piece);
    });
  });

  playBtn.addEventListener('click', () => {
    if (timer) {
      stopPlayback();
      return;
    }
    currentIndex = 0;
    playBtn.classList.add('is-playing');
    if (playLabel) playLabel.textContent = 'Stop rytme';
    if (playIcon) playIcon.textContent = '■';
    stepLine();
    timer = setInterval(stepLine, 1750);
  });
}

/* 9. Animated Stat Counters */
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

/* 10. Mobile Menu */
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

/* 11. Interactive Booking Form + Service Preselect */
function initContactForm() {
  const chips = document.querySelectorAll('#interestChips .chip');
  const hiddenInput = document.getElementById('selectedService');
  const form = document.getElementById('contactForm');
  const successBox = document.getElementById('formSuccess');

  const selectChip = (value) => {
    chips.forEach((c) => {
      c.classList.toggle('is-selected', c.dataset.value === value);
    });
    if (hiddenInput) hiddenInput.value = value;
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => selectChip(chip.dataset.value));
  });

  document.querySelectorAll('[data-preselect]').forEach((link) => {
    link.addEventListener('click', () => {
      selectChip(link.dataset.preselect);
    });
  });

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const targetEmail = window.__DENNIS_EMAIL__ || 'dennis@buchleitner.dk';
      const submitBtn = form.querySelector('button[type="submit"]');
      const submitSpan = submitBtn ? submitBtn.querySelector('span') : null;
      const originalBtnText = submitSpan ? submitSpan.textContent : '';
      const errorBox = document.getElementById('formError');
      const mailtoFallback = document.getElementById('mailtoFallbackLink');

      const service = (document.getElementById('selectedService') || {}).value || 'Forespørgsel';
      const name = (document.getElementById('name') || {}).value || '';
      const company = (document.getElementById('company') || {}).value || '';
      const email = (document.getElementById('email') || {}).value || '';
      const groupSize = (document.getElementById('groupSize') || {}).value || '';
      const language = (document.getElementById('language') || {}).value || '';
      const message = (document.getElementById('message') || {}).value || '';

      if (errorBox) errorBox.hidden = true;
      if (submitBtn) submitBtn.disabled = true;
      if (submitSpan) submitSpan.textContent = 'Sender til dennis@buchleitner.dk...';

      const subject = `Ny forespørgsel fra buchleitner.dk — ${service} (${company})`;

      try {
        const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            _subject: subject,
            _replyto: email,
            _template: 'table',
            _captcha: 'false',
            Ydelse: service,
            Navn: name,
            Virksomhed: company,
            Email: email,
            Deltagerantal: groupSize,
            Sprog: language,
            Besked: message
          })
        });

        if (!res.ok) throw new Error('Afsendelse fejlede');

        if (submitBtn) submitBtn.style.display = 'none';
        if (successBox) {
          successBox.hidden = false;
          successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        form.reset();
      } catch (err) {
        if (submitBtn) submitBtn.disabled = false;
        if (submitSpan) submitSpan.textContent = originalBtnText;

        const bodyText = `Ydelse: ${service}\nNavn: ${name}\nVirksomhed: ${company}\nE-mail: ${email}\nDeltagere: ${groupSize}\nSprog: ${language}\n\nBesked:\n${message}`;
        if (mailtoFallback) {
          mailtoFallback.href = `mailto:${targetEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
        }
        if (errorBox) {
          errorBox.hidden = false;
          errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    });
  }
}

/* 12. Hero Showreel Video Lightbox Modal */
function initShowreelModal() {
  const openBtn = document.getElementById('openShowreelBtn');
  const modal = document.getElementById('videoModal');
  const backdrop = document.getElementById('closeVideoModal');
  const closeBtn = document.getElementById('closeVideoModalBtn');
  const player = document.getElementById('modalVideoPlayer');
  if (!openBtn || !modal || !player) return;

  const open = () => {
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    player.play().catch(() => {});
  };

  const close = () => {
    player.pause();
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  openBtn.addEventListener('click', open);
  if (backdrop) backdrop.addEventListener('click', close);
  if (closeBtn) closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) close();
  });
}
