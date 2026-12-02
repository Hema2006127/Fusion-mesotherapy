/* =================================================================
   admin/app.js — admin shell: sign-in (Supabase Auth), sidebar,
   hash navigation (#dashboard, #orders, …), language + theme
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, AD = FM.admin, t = AD.t;
  const NAV = ['dashboard', 'orders', 'products', 'categories', 'zones', 'content', 'subscribers', 'settings'];
  const root = () => U.$('#admin');

  function applyLang() {
    document.documentElement.lang = AD.lang;
    document.documentElement.dir = AD.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('admin') + ' — Fusion Mesotherapy';
  }
  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    U.store.set('fm.theme', next);
  }
  const current = () => { const h = location.hash.replace('#', ''); return NAV.includes(h) ? h : 'dashboard'; };

  /* ---------- login ---------- */
  function loginScreen(msg) {
    root().innerHTML = '<div class="login"><form class="login-box" id="login" novalidate>' +
      '<span class="logo keep-ls" lang="en"><span class="logo-a">FUSION</span><span class="logo-b">MESOTHERAPY</span></span>' +
      '<h1>' + esc(t('login_title')) + '</h1>' +
      '<div class="af"><label for="l-email">' + esc(t('email')) + '</label><input id="l-email" type="email" autocomplete="username" required dir="ltr"></div>' +
      '<div class="af"><label for="l-pass">' + esc(t('password')) + '</label><input id="l-pass" type="password" autocomplete="current-password" required dir="ltr"></div>' +
      '<div class="af-err' + (msg ? ' show' : '') + '" role="alert">' + esc(msg || '') + '</div>' +
      '<button class="abtn solid" type="submit" style="height:46px;justify-content:center">' + esc(t('sign_in')) + '</button>' +
      '<div class="btn-row" style="justify-content:center"><button type="button" class="abtn ghost sm" data-a="lang">' + esc(t('lang')) + '</button><a class="abtn ghost sm" href="index.html">' + esc(t('open_site')) + '</a></div>' +
    '</form></div>';
    U.$('#login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = U.$('button[type="submit"]', e.target), err = U.$('.af-err', e.target);
      btn.disabled = true; btn.textContent = t('signing_in'); err.classList.remove('show');
      try {
        await FM.db.auth.signIn(U.$('#l-email').value.trim(), U.$('#l-pass').value);
        await start();
      } catch (ex) {
        console.error(ex);
        err.textContent = t('login_err'); err.classList.add('show');
        btn.disabled = false; btn.textContent = t('sign_in');
      }
    });
  }

  /* ---------- shell ---------- */
  function shell() {
    const live = FM.db.mode === 'supabase';
    root().innerHTML = '<div class="ad">' +
      '<aside class="ad-side" id="ad-side">' +
        '<div class="ad-brand"><a class="logo keep-ls" lang="en" href="#dashboard"><span class="logo-a">FUSION</span><span class="logo-b">MESOTHERAPY</span></a>' +
          '<span class="mode">' + esc(live ? t('mode_live') : t('mode_demo')) + '</span></div>' +
        '<nav class="ad-nav" aria-label="Admin">' + NAV.map((k) => '<a href="#' + k + '" data-nav="' + k + '"><span>' + esc(t('nav_' + k)) + '</span><span class="count" data-count="' + k + '" hidden></span></a>').join('') + '</nav>' +
        '<div class="ad-side-foot">' +
          '<a class="abtn ghost sm" href="index.html" target="_blank" rel="noopener">' + FM.IC.ext + esc(t('open_site')) + '</a>' +
          '<div class="row"><button class="abtn ghost sm" data-a="lang">' + esc(t('lang')) + '</button><button class="abtn ghost sm" data-a="theme" aria-label="' + esc(t('theme')) + '">' + FM.IC.moon + FM.IC.sun + '</button></div>' +
          (live ? '<button class="abtn ghost sm" data-a="out">' + FM.IC.out + esc(t('sign_out')) + '</button>' : '') +
        '</div>' +
      '</aside>' +
      '<div><div class="ad-mobile-bar"><button class="abtn ghost sm" data-a="menu">' + FM.IC.menu + esc(t('menu')) + '</button><span class="logo keep-ls" lang="en"><span class="logo-a" style="font-size:16px">FUSION</span></span></div>' +
        '<main class="ad-main" id="ad-main">' +
          (live ? '' : '<div class="banner"><span>' + esc(t('demo_banner')) + '</span></div>') +
          '<div id="ad-content"></div>' +
        '</main></div>' +
    '</div>';
  }

  async function renderSection() {
    const id = current();
    U.$$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === id));
    U.$('#ad-side').classList.remove('open');
    const host = U.$('#ad-content');
    const el = document.createElement('div');           // fresh node → no stale listeners
    el.innerHTML = '<p class="muted">' + esc(t('loading')) + '</p>';
    host.replaceChildren(el);
    try { await AD.sections[id].render(el); }
    catch (err) { AD.fail(err); el.innerHTML = '<div class="banner">' + esc(AD.errText(err)) + '</div>'; }
  }
  AD.refresh = () => { renderSection(); AD.updateCounts(); };
  AD.updateCounts = async () => {
    for (const k of NAV) {
      const s = AD.sections[k]; const badge = U.$('[data-count="' + k + '"]');
      if (!s || !s.count || !badge) continue;
      try { const n = await s.count(); badge.textContent = n; badge.hidden = !n; } catch (e) { badge.hidden = true; }
    }
  };

  function setupScreen() {
    root().innerHTML = '<div class="login"><div class="login-box">' +
      '<span class="logo keep-ls" lang="en"><span class="logo-a">FUSION</span><span class="logo-b">MESOTHERAPY</span></span>' +
      '<h1>' + esc(t('setup_title')) + '</h1><p style="margin:0;line-height:1.7">' + esc(t('setup_key')) + '</p>' +
      '<div class="btn-row" style="justify-content:center"><button type="button" class="abtn ghost sm" data-a="lang">' + esc(t('lang')) + '</button><a class="abtn ghost sm" href="index.html">' + esc(t('open_site')) + '</a></div>' +
    '</div></div>';
  }

  async function start() {
    applyLang();
    const cfg = window.FUSION_CONFIG || {};
    if (cfg.SUPABASE_URL && !cfg.SUPABASE_ANON_KEY) return setupScreen();
    root().innerHTML = '<div class="login"><p class="muted">' + esc(t('loading')) + '</p></div>';
    try {
      const sess = await FM.db.auth.session();
      if (!sess) return loginScreen();
      if (!(await FM.db.auth.isAdmin())) return loginScreen(t('not_admin'));
    } catch (err) {
      console.error(err);
      /* is_admin() missing → schema.sql hasn't been run yet */
      return loginScreen(AD.errText(err));
    }
    shell();
    renderSection();
    AD.updateCounts();
  }

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'lang') { AD.lang = AD.lang === 'ar' ? 'en' : 'ar'; U.store.set('fm.lang', AD.lang); start(); }
    if (a === 'theme') toggleTheme();
    if (a === 'menu') U.$('#ad-side').classList.toggle('open');
    if (a === 'out') { await FM.db.auth.signOut(); start(); }
  });
  document.addEventListener('click', (e) => { const s = U.$('#ad-side'); if (s && s.classList.contains('open') && !e.target.closest('#ad-side') && !e.target.closest('[data-a="menu"]')) s.classList.remove('open'); });
  window.addEventListener('hashchange', () => { if (U.$('#ad-content')) renderSection(); });

  start();
})(window.FM = window.FM || {});
