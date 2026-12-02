/* =================================================================
   sections/film-strip.js — Home › 03 "film strip" of every product
   Products shown: all active products (order = "sort" in admin)
   Texts: strip_title, strip_hint (admin › Site content › Film strip)
================================================================= */
(function (FM) {
  'use strict';
  const esc = FM.utils.esc, h = FM.h, S = FM.S;

  function render() {
    if (!S.products.length) return '';
    return '<section class="bg-surface"><div class="container film">' +
      '<div class="strip-head"><span class="eyebrow">' + esc(h.t('strip_title')) + '</span><span class="small muted">' + esc(h.t('strip_hint')) + '</span></div>' +
      '<div class="strip" tabindex="0">' +
        S.products.map((p, i) =>
          '<a href="#/product/' + esc(p.slug) + '" class="frame"><span class="eyebrow keep-ls" lang="en">FR ' + String(i + 1).padStart(2, '0') + '</span>' +
          '<div class="art">' + FM.visual(p, p.kind === 'jar' ? .6 : .56, { reflect: false }) + '</div>' +
          '<div class="frame-meta"><span>' + esc(h.L(p, 'name')) + '</span><span>' + h.money(h.priceOf(p, 0)) + '</span></div></a>').join('') +
      '</div>' +
    '</div></section>';
  }

  FM.sections.filmStrip = { render };
})(window.FM = window.FM || {});
