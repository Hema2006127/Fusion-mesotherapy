/* components/product-card.js — card used in the collection grid + "complete the ritual" */
(function (FM) {
  'use strict';
  const esc = FM.utils.esc, h = FM.h;

  FM.card = function (p) {
    const badge = h.L(p, 'badge');
    const oos = p.in_stock === false;
    return '<article class="card' + (oos ? ' oos' : '') + '">' +
      '<a href="#/product/' + esc(p.slug) + '" class="card-art" tabindex="-1" aria-hidden="true">' +
        (oos ? '<span class="badge">' + esc(h.t('out_of_stock')) + '</span>' : badge ? '<span class="badge">' + esc(badge) + '</span>' : '') +
        '<div class="art">' + FM.visual(p, p.kind === 'jar' ? .75 : .62) + '</div>' +
      '</a>' +
      '<button class="card-qv" data-act="qv" data-slug="' + esc(p.slug) + '">' + esc(h.t('quick_view')) + '</button>' +
      '<div class="card-meta"><div>' +
        '<span class="eyebrow">' + esc(h.catName(p.category)) + '</span>' +
        '<a class="card-name" href="#/product/' + esc(p.slug) + '">' + esc(h.L(p, 'name')) + '</a>' +
        '<span class="small muted">' + esc(h.sizeLabel(p, 0)) + '</span>' +
        '<span>' + h.money(h.priceOf(p, 0)) + '</span>' +
      '</div>' + (oos ? '' : '<button class="plus" data-act="add" data-slug="' + esc(p.slug) + '" aria-label="' + esc(h.t('add_to_bag') + ' — ' + h.L(p, 'name')) + '">+</button>') + '</div>' +
    '</article>';
  };
})(window.FM = window.FM || {});
