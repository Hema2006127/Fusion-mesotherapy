/* =================================================================
   main.js — boot: load data (Supabase or demo), apply admin content,
   theme + language toggles, global event delegation
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils, S = FM.S, h = FM.h;

  /* ---------- theme ---------- */
  function currentTheme() {
    const a = document.documentElement.getAttribute('data-theme');
    if (a) return a;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  FM.actions.theme = () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    U.store.set('fm.theme', next);
  };

  /* ---------- language ---------- */
  function applyLang() {
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  }
  FM.actions.lang = () => {
    S.lang = S.lang === 'ar' ? 'en' : 'ar';
    U.store.set('fm.lang', S.lang);
    applyLang();
    FM.router.render({ keepScroll: true });
  };

  /* ---------- event delegation: [data-act] → FM.actions[name] ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = FM.actions[el.dataset.act];
    if (fn) fn(el, e);
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('span[role="button"][data-act]')) { e.preventDefault(); e.target.click(); }
  });
  ['input', 'change', 'submit'].forEach((type) => {
    document.addEventListener(type, (e) => FM.handlers[type].forEach((fn) => fn(e)));
  });

  /* ---------- boot ---------- */
  async function load() {
    try {
      return await FM.db.catalog();
    } catch (err) {
      console.warn('[Fusion] Could not load from ' + FM.db.mode + '.', err);
      const D = window.DEMO;
      S.source = 'demo';
      return { products: D.products.map(U.normalizeProduct), categories: D.categories, zones: D.zones, content: [], settings: {} };
    }
  }

  applyLang();
  FM.router.render();
  load().then((data) => {
    S.products = data.products;
    S.categories = data.categories;
    S.zones = data.zones;
    S.settings = data.settings || {};
    if (S.source !== 'demo') S.source = FM.db.mode === 'supabase' ? 'supabase' : 'demo';
    h.applyContent(data.content);
    FM.cart.prune();
    S.ready = true;
    FM.router.render();
  });
})(window.FM = window.FM || {});
