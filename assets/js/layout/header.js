/* =================================================================
   layout/header.js — site header: nav, logo, language + theme
   toggles, bag count, mobile drawer
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, h = FM.h, S = FM.S;

  function render(route) {
    const el = document.getElementById('header');
    if (route.name === 'checkout') { el.innerHTML = ''; return; }
    const on = (k) => (route.nav === k ? 'on' : '');
    const links =
      '<a href="#/" class="' + on('home') + '">' + esc(h.t('nav_home')) + '</a>' +
      '<a href="#/collection" class="' + on('collection') + '">' + esc(h.t('nav_collection')) + '</a>' +
      '<a href="#/about" class="' + on('about') + '">' + esc(h.t('nav_about')) + '</a>' +
      '<a href="#/contact" class="' + on('contact') + '">' + esc(h.t('nav_contact')) + '</a>';
    el.innerHTML =
      '<header class="hdr' + (route.name === 'home' ? ' is-clear' : '') + '">' +
        '<div class="hdr-in">' +
          '<nav class="nav" aria-label="Primary">' + links + '</nav>' +
          '<button class="icon-btn menu-btn" data-act="menu" aria-expanded="false" aria-controls="drawer" aria-label="' + esc(h.t('menu')) + '">' + FM.IC.menu + '</button>' +
          '<a class="logo keep-ls" lang="en" href="#/" aria-label="Fusion Mesotherapy"><span class="logo-a">FUSION</span><span class="logo-b">MESOTHERAPY</span></a>' +
          '<div class="hdr-tools">' +
            '<button class="lang-btn" data-act="lang" aria-label="' + esc(h.t('switch_lang')) + '">' + (S.lang === 'ar' ? '<span lang="en">EN</span>' : '<span class="ar" lang="ar">ع</span>') + '</button>' +
            '<button class="icon-btn" data-act="theme" aria-label="' + esc(h.t('toggle_theme')) + '">' + FM.IC.moon + FM.IC.sun + '</button>' +
            '<a class="bag" href="#/cart">' + FM.IC.bag + '<span><span class="bag-txt">' + esc(h.t('bag')) + ' </span>(<span data-bag-count>' + h.num(FM.cart.qty()) + '</span>)</span></a>' +
          '</div>' +
        '</div>' +
        '<nav class="drawer" id="drawer" aria-label="Mobile">' + links + '</nav>' +
      '</header>';
  }

  FM.header = { render };

  FM.actions.menu = (el) => {
    const d = document.getElementById('drawer');
    const open = !d.classList.contains('open');
    d.classList.toggle('open', open);
    el.setAttribute('aria-expanded', String(open));
  };
})(window.FM = window.FM || {});
