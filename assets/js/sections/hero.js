/* =================================================================
   sections/hero.js — Home › 01 cinematic hero + 3D product carousel
   Products shown: the first 10 active products (order = "sort" in admin)
   Texts: hero_eyebrow, hero_title, hero_lead, explore, discover … (admin › Site content › Hero)
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, h = FM.h, S = FM.S;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const car = { offset: 0, target: null, drag: null, hovered: null, raf: 0, last: 0, ai: -1 };
  const items = () => S.products.slice(0, 10);

  function render() {
    const P = items();
    const slides = P.map((p, i) =>
      '<a class="slide" href="#/product/' + esc(p.slug) + '" data-i="' + i + '" draggable="false" aria-label="' + esc(h.L(p, 'name') + ' — ' + h.catName(p.category)) + '">' +
        '<div class="slide-tag"><span class="eyebrow">' + esc(h.catName(p.category)) + '</span><span class="slide-name">' + esc(h.L(p, 'name')) + '</span></div>' +
        FM.visual(p) +
      '</a>').join('');
    return '<section class="hero">' +
      '<div class="hero-head"><span class="eyebrow">' + esc(h.t('hero_eyebrow')) + '</span><h1 class="display">' + h.tr('hero_title') + '</h1></div>' +
      '<div class="stage" id="stage" role="region" aria-roledescription="carousel" aria-label="' + esc(h.t('showcase')) + '">' +
        '<div class="stage-floor"></div><div class="stage-line"></div>' + slides +
      '</div>' +
      '<div class="container hero-foot">' +
        '<div><p class="lead">' + esc(h.t('hero_lead')) + '</p>' +
          '<div class="btn-row"><a href="#/collection" class="btn btn-solid">' + esc(h.t('explore')) + '</a><a href="#/about" class="btn btn-line">' + esc(h.t('discover')) + '</a></div></div>' +
        '<div class="car-ctrl">' +
          '<button class="round" data-act="car-prev" aria-label="' + esc(h.t('prev')) + '">' + FM.IC.left + '</button>' +
          '<div class="car-count"><span id="car-n">01</span><div class="prog"><i id="car-prog"></i></div><span class="muted">' + String(P.length).padStart(2, '0') + '</span></div>' +
          '<button class="round" data-act="car-next" aria-label="' + esc(h.t('next')) + '">' + FM.IC.right + '</button>' +
        '</div>' +
        '<div class="now"><span class="eyebrow">' + esc(h.t('now_showing')) + ' · <span id="car-cat"></span></span><span class="display now-name" id="car-name" aria-live="polite"></span>' +
          '<a class="link-u" id="car-link" href="#/collection">' + esc(h.t('view_product')) + '</a></div>' +
      '</div>' +
    '</section>';
  }

  /* start the carousel animation after the HTML is in the page */
  function mount() {
    const stage = document.getElementById('stage'); if (!stage) return;
    const slides = U.$$('.slide', stage);
    const N = slides.length; if (!N) return;
    const P = items();
    car.last = performance.now(); car.ai = -1;
    let moved = 0;

    slides.forEach((el, i) => {
      el.addEventListener('mouseenter', () => { car.hovered = i; el.classList.add('is-hover'); });
      el.addEventListener('mouseleave', () => { car.hovered = null; el.classList.remove('is-hover'); });
      el.addEventListener('click', (e) => { if (moved > 6) e.preventDefault(); });
    });
    stage.addEventListener('pointerdown', (e) => { car.drag = { x: e.clientX, o: car.offset }; car.target = null; moved = 0; stage.classList.add('is-drag'); });
    stage.addEventListener('pointermove', (e) => {
      if (!car.drag) return;
      const dx = e.clientX - car.drag.x; moved = Math.max(moved, Math.abs(dx));
      car.offset = car.drag.o - (dx / 240) * (S.lang === 'ar' ? -1 : 1);
    });
    const up = () => { if (car.drag) { car.drag = null; car.target = Math.round(car.offset); stage.classList.remove('is-drag'); } };
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => stage.addEventListener(ev, up));

    const elN = U.$('#car-n'), elP = U.$('#car-prog'), elName = U.$('#car-name'), elCat = U.$('#car-cat'), elLink = U.$('#car-link');
    const tick = (now) => {
      const dt = Math.min(64, now - car.last); car.last = now;
      if (car.drag) { /* pointer-driven */ }
      else if (car.target !== null) { car.offset += (car.target - car.offset) * .07; if (Math.abs(car.target - car.offset) < .002) { car.offset = car.target; car.target = null; } }
      else if (car.hovered === null && !reduced) car.offset += .00021 * dt;

      const dir = S.lang === 'ar' ? -1 : 1;
      const w = window.innerWidth;
      const k = w < 560 ? .62 : w < 900 ? .8 : 1;
      for (let i = 0; i < N; i++) {
        let rel = ((i - car.offset) % N + N) % N; if (rel > N / 2) rel -= N;
        const a = Math.abs(rel);
        const s = Math.max(.42, 1.12 - .17 * a) * k;
        const x = rel * 250 * k * (1 - .07 * Math.min(a, 5)) * dir;
        const fl = reduced ? 0 : Math.sin(now * .0011 + i * 1.7) * 7;
        const isH = car.hovered === i;
        const el = slides[i];
        el.style.transform = 'translateX(-50%) translateX(' + x.toFixed(1) + 'px) translateY(' + (fl - (isH ? 12 : 0)).toFixed(1) + 'px) rotateY(' + (-rel * 7 * dir).toFixed(2) + 'deg) scale(' + (s * (isH ? 1.04 : 1)).toFixed(3) + ')';
        el.style.opacity = Math.max(0, Math.min(1, 1 - (a - 3) * .9));
        el.style.zIndex = 100 - Math.round(a * 10);
        el.style.filter = a > 1.4 ? 'blur(' + ((a - 1.4) * 1.1).toFixed(2) + 'px)' : 'none';
        el.tabIndex = a < .5 ? 0 : -1;
      }
      const ai = ((Math.round(car.offset) % N) + N) % N;
      if (elP) elP.style.width = ((((car.offset % N) + N) % N) / N * 100) + '%';
      if (ai !== car.ai) {
        car.ai = ai;
        if (elN) elN.textContent = String(ai + 1).padStart(2, '0');
        if (elName) elName.textContent = h.L(P[ai], 'name');
        if (elCat) elCat.textContent = h.catName(P[ai].category);
        if (elLink) elLink.setAttribute('href', '#/product/' + P[ai].slug);
      }
      car.raf = requestAnimationFrame(tick);
    };
    car.raf = requestAnimationFrame(tick);
  }
  function unmount() { cancelAnimationFrame(car.raf); car.raf = 0; car.hovered = null; car.drag = null; }

  FM.sections.hero = { render, mount, unmount };
  FM.actions['car-prev'] = () => { car.target = Math.round(car.offset) - 1; };
  FM.actions['car-next'] = () => { car.target = Math.round(car.offset) + 1; };
})(window.FM = window.FM || {});
