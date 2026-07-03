/* AKMIRA — motion: lėtas ir ramus */
(function () {
  document.body.classList.add('js');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- nav solid on scroll ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('nav--solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  const burger = document.getElementById('burger');
  const menu = document.getElementById('mobileMenu');
  const closeMenu = () => {
    burger.setAttribute('aria-expanded', 'false');
    menu.classList.remove('mobile-menu--open');
    menu.setAttribute('aria-hidden', 'true');
  };
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    menu.classList.toggle('mobile-menu--open', !open);
    menu.setAttribute('aria-hidden', String(open));
  });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

  /* ---------- smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (!reduced && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  /* anchor links with nav offset */
  const NAV_OFFSET = -76;
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: NAV_OFFSET, duration: 1.4 });
      else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  /* ---------- mobile project rails: counter, progress, focus dim ---------- */
  document.querySelectorAll('.project__media').forEach((rail, railIndex) => {
    const figs = Array.from(rail.querySelectorAll('figure'));
    if (figs.length < 2) return;

    const ui = document.createElement('div');
    ui.className = 'rail-ui';
    ui.innerHTML =
      '<span class="rail-ui__counter">1 / ' + figs.length + '</span>' +
      '<span class="rail-ui__track"><i></i></span>' +
      (railIndex === 0 ? '<span class="rail-ui__hint">Braukite →</span>' : '');
    rail.after(ui);

    const bar = ui.querySelector('.rail-ui__track i');
    const counter = ui.querySelector('.rail-ui__counter');
    const hint = ui.querySelector('.rail-ui__hint');
    let ticking = false;

    const update = () => {
      ticking = false;
      const max = rail.scrollWidth - rail.clientWidth;
      if (max <= 0) return; // vertical layout (desktop) — rail inactive
      const p = rail.scrollLeft / max;
      bar.style.transform = 'scaleX(' + Math.max(0.08, p) + ')';
      counter.textContent = (Math.round(p * (figs.length - 1)) + 1) + ' / ' + figs.length;
      const center = rail.scrollLeft + rail.clientWidth / 2;
      figs.forEach((f) => {
        const d = Math.abs(f.offsetLeft + f.offsetWidth / 2 - center) / f.offsetWidth;
        f.style.opacity = String(Math.max(0.5, 1 - Math.max(0, d - 0.2) * 0.6));
      });
      if (hint && rail.scrollLeft > 30) hint.classList.add('rail-ui__hint--hide');
    };

    rail.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  });

  /* ---------- contact form → mailto ---------- */
  document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const subject = encodeURIComponent('Užklausa iš akmira.lt — ' + f.name.value);
    const body = encodeURIComponent(
      'Vardas: ' + f.name.value +
      '\nKontaktas: ' + f.contact.value +
      '\n\n' + f.message.value
    );
    window.location.href = 'mailto:info@akmira.lt?subject=' + subject + '&body=' + body;
  });

  /* ---------- motion ---------- */
  if (reduced || !hasGsap) {
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ force3D: false });

  /* hero intro — lines rise, media breathes in */
  const heroLines = document.querySelectorAll('.hero__line');
  heroLines.forEach((line) => {
    const inner = document.createElement('span');
    inner.className = 'hero__line-in';
    while (line.firstChild) inner.appendChild(line.firstChild);
    line.appendChild(inner);
  });
  const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
  intro
    .from('.hero__line-in', { yPercent: 108, duration: 1.3, stagger: 0.12, delay: 0.15 })
    .from('.hero__lead, .hero__actions', {
      y: 26, opacity: 0, duration: 0.9, stagger: 0.1,
      onComplete() { gsap.set('.hero__lead, .hero__actions', { clearProps: 'transform' }); },
    }, '-=0.7')
    .from('.hero__media', { clipPath: 'inset(6% 6% 6% 6%)', opacity: 0, duration: 1.4, ease: 'power3.out' }, '-=1.1')
    .from('.hero__caption', { opacity: 0, y: 12, duration: 0.7 }, '-=0.6')
    .from('.hero__media-small', { opacity: 0, y: 30, duration: 0.9 }, '-=0.7')
    .from('.hero__rail, .hero__scroll', { opacity: 0, duration: 0.8 }, '-=0.5');

  /* scroll reveals */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%' },
      onComplete() { el.classList.add('is-in'); gsap.set(el, { clearProps: 'all' }); },
    });
  });

  /* project photos — slow inner parallax, desktop only (mobile uses the swipe rail) */
  if (window.matchMedia('(min-width: 821px)').matches) {
    gsap.utils.toArray('.project__media figure img').forEach((img) => {
      gsap.fromTo(img, { yPercent: -3.2 }, {
        yPercent: 3.2,
        ease: 'none',
        scrollTrigger: { trigger: img.closest('figure'), start: 'top bottom', end: 'bottom top', scrub: 0.6 },
      });
    });
  }

  /* contact headline — gentle scrubbed rise */
  gsap.from('.contact__title', {
    y: 60,
    opacity: 0,
    ease: 'none',
    scrollTrigger: { trigger: '.contact', start: 'top 92%', end: 'top 45%', scrub: 0.7 },
  });
})();
