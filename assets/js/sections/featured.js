/* =================================================================
   sections/featured.js — Home › 02 featured collection mosaic
   Products shown: products marked "Featured" in admin (first = big tile)
   Texts: featured_eyebrow, featured_title, ritual_name, ritual_sub … (admin › Site content › Featured)
================================================================= */
(function (FM) {
  'use strict';
  const esc = FM.utils.esc, h = FM.h, S = FM.S;

  function tile(p) {
    return '<a href="#/product/' + esc(p.slug) + '" class="tile">' +
      '<div class="art">' + FM.visual(p, p.kind === 'jar' ? .8 : .66) + '</div>' +
      '<div class="tile-meta"><div>' +
        '<span class="eyebrow">' + esc(h.catName(p.category)) + '</span>' +
        '<span class="tile-name">' + esc(h.L(p, 'name')) + '</span>' +
        '<span class="small">' + h.money(h.priceOf(p, 0)) + '</span>' +
      '</div><span class="plus qa" role="button" tabindex="0" data-act="add" data-slug="' + esc(p.slug) + '" aria-label="' + esc(h.t('add_to_bag') + ' — ' + h.L(p, 'name')) + '">+</span></div>' +
    '</a>';
  }

  function render() {
    if (!S.products.length) return '';
    const feat = S.products.filter((p) => p.is_featured);
    const hero = feat[0] || S.products[0];
    let small = feat.slice(1, 5);
    if (small.length < 4) small = small.concat(S.products.filter((p) => p !== hero && !small.includes(p)).slice(0, 4 - small.length));
    const glass = S.products.find((p) => p.kind === 'ampoule' && p !== hero && !p.image_url);
    const art = hero.image_url
      ? FM.visual(hero, 1, { h: 470 })
      : (glass ? FM.visual(glass, 1, { h: 300 }) : '') + FM.visual(hero, 1, { h: 470 }) + (glass ? FM.visual(glass, 1, { h: 260 }) : '');

    return '<section class="bg-surface"><div class="container sec sec-featured" id="featured">' +
      '<div class="sec-head"><div><span class="eyebrow">' + esc(h.t('featured_eyebrow')) + '</span><h2 class="display h2">' + h.tr('featured_title') + '</h2></div>' +
        '<a href="#/collection" class="link-u">' + esc(h.t('view_all')) + '</a></div>' +
      '<div class="mosaic">' +
        '<a href="#/product/' + esc(hero.slug) + '" class="tile big">' +
          '<div class="tile-top"><span class="badge">' + esc(h.t('badge_featured')) + '</span><span class="eyebrow keep-ls" lang="en">N° 01</span></div>' +
          '<div class="art">' + art + '</div>' +
          '<div class="tile-meta"><div><span class="eyebrow">' + esc(h.catName(hero.category)) + '</span>' +
            '<span class="tile-name">' + esc(h.t('ritual_name')) + '</span>' +
            '<span class="small muted">' + esc(h.t('ritual_sub')) + ' · ' + h.money(h.priceOf(hero, 0)) + '</span></div>' +
            '<span class="qa qa-btn" role="button" tabindex="0" data-act="add" data-slug="' + esc(hero.slug) + '">' + esc(h.t('add_to_bag')) + '</span></div>' +
        '</a>' +
        small.map(tile).join('') +
      '</div>' +
    '</div></section>';
  }

  FM.sections.featured = { render };
})(window.FM = window.FM || {});
