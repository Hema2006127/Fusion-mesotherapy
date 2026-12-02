/* =================================================================
   pages/product.js — Product details: stage, sizes, quantity,
   add to bag, WhatsApp, facts, accordion, ritual, related products
================================================================= */
(function (FM) {
  'use strict';
  const esc = FM.utils.esc, h = FM.h, S = FM.S;

  function notFound() {
    return '<section class="container done"><h1 class="display">404</h1><p class="lead">' + esc(h.t('not_found')) + '</p><a class="btn btn-solid" href="#/collection">' + esc(h.t('view_collection')) + '</a></section>';
  }

  function render(route) {
    const p = h.bySlug(route.slug);
    if (!p) return notFound();
    if (S.pd.slug !== p.slug) S.pd = { slug: p.slug, size: 0, qty: 1, view: 0 };
    const pd = S.pd, oos = p.in_stock === false;
    if (pd.size >= p.sizes.length) pd.size = 0;
    const idx = S.products.indexOf(p) + 1;
    const related = S.products.filter((x) => x.slug !== p.slug && x.category === p.category)
      .concat(S.products.filter((x) => x.slug !== p.slug && x.category !== p.category)).slice(0, 4);
    const glass = S.products.find((x) => x.kind === 'ampoule' && x.slug !== p.slug && !x.image_url);
    const big = p.kind === 'jar' ? 1.9 : 1.4;
    const art = pd.view === 1 && glass
      ? '<div class="art">' + FM.visual(glass, 1, { h: 300 }) + FM.visual(p, big * .82) + FM.visual(glass, 1, { h: 260 }) + '</div>'
      : '<div class="art">' + FM.visual(p, big) + '</div>';

    return '<section class="container page-top">' +
      '<div class="crumbs"><a href="#/">' + esc(h.t('crumbs_home')) + '</a><span>/</span><a href="#/collection?cat=' + esc(p.category) + '">' + esc(h.catName(p.category)) + '</a><span>/</span><span>' + esc(h.L(p, 'name')) + '</span></div>' +
      '<div class="pd">' +
        '<div class="pd-stage"><span class="eyebrow">' + esc(pd.view === 1 ? h.t('view_set') : h.t('view_front')) + '</span>' + art +
          '<div class="pd-views">' +
            '<button class="' + (pd.view === 0 ? 'on' : '') + '" data-act="view" data-v="0" aria-label="' + esc(h.t('view_front')) + '">' + FM.visual(p, p.kind === 'jar' ? .26 : .12, { reflect: false }) + '</button>' +
            (glass ? '<button class="' + (pd.view === 1 ? 'on' : '') + '" data-act="view" data-v="1" aria-label="' + esc(h.t('view_set')) + '">' + FM.visual(glass, .14, { reflect: false }) + '</button>' : '') +
          '</div></div>' +
        '<div class="pd-info">' +
          '<span class="eyebrow">' + esc(h.catName(p.category)) + ' · N° ' + h.pad2(idx) + '</span>' +
          '<h1 class="display">' + esc(h.L(p, 'name')) + '</h1>' +
          '<div class="pd-price"><span>' + h.money(h.priceOf(p, pd.size)) + '</span><span class="muted">' + esc(h.sizeLabel(p, pd.size)) + '</span></div>' +
          '<p class="pd-desc">' + esc(h.L(p, 'description')) + '</p>' +
          (p.sizes.length > 1 ? '<div><span class="eyebrow" style="display:block;margin-bottom:12px">' + esc(h.t('size')) + '</span><div class="sizes">' +
            p.sizes.map((s, i) => '<button class="size' + (pd.size === i ? ' on' : '') + '" data-act="size" data-i="' + i + '" aria-pressed="' + (pd.size === i) + '">' + esc(s[S.lang] || s.en) + '</button>').join('') + '</div></div>' : '') +
          '<div class="pd-buy">' +
            '<div class="stepper" role="group" aria-label="' + esc(h.t('qty')) + '"><button data-act="pqty" data-d="-1" aria-label="−">−</button><span>' + h.num(pd.qty) + '</span><button data-act="pqty" data-d="1" aria-label="+">+</button></div>' +
            (oos ? '<span class="btn btn-line" aria-disabled="true">' + esc(h.t('out_of_stock')) + '</span>' :
              '<button class="btn btn-solid" data-act="add-pd" data-slug="' + esc(p.slug) + '">' + esc(h.t('add_to_bag')) + ' · ' + h.money(h.priceOf(p, pd.size) * pd.qty) + '</button>') +
          '</div>' +
          '<a class="btn btn-line" href="' + h.waLink(h.L(p, 'name') + ' — ' + h.sizeLabel(p, pd.size)) + '" target="_blank" rel="noopener">' + FM.IC.wa + esc(h.t('wa_inquiry')) + '</a>' +
          '<div class="facts">' +
            '<div><span class="eyebrow">' + esc(h.t('f_delivery')) + '</span><span class="v">' + esc(h.t('f_delivery_v')) + '</span></div>' +
            '<div><span class="eyebrow">' + esc(h.t('f_dispatch')) + '</span><span class="v">' + esc(h.t('f_dispatch_v')) + '</span></div>' +
            '<div><span class="eyebrow">' + esc(h.t('f_advice')) + '</span><a class="v" href="' + h.waLink() + '" target="_blank" rel="noopener">' + esc(h.t('f_advice_v')) + '</a></div>' +
          '</div>' +
          '<div class="acc">' +
            '<details open><summary>' + esc(h.t('acc_details')) + '</summary><p>' + esc(h.L(p, 'details') || h.L(p, 'description')) + '</p></details>' +
            '<details><summary>' + esc(h.t('acc_use')) + '</summary><p>' + esc(h.L(p, 'how_to_use') || h.t('use_default')) + '</p></details>' +
            '<details><summary>' + esc(h.t('acc_ingredients')) + '</summary><p>' + esc(h.L(p, 'ingredients') || h.t('ingr_default')) + '</p></details>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>' +
    '<section class="inverse"><div class="container ritual">' +
      '<h2 class="display h2">' + h.tr('the_ritual') + '</h2>' +
      '<div class="ritual-grid">' + [1, 2, 3].map((n) => '<div><span class="n keep-ls" lang="en">0' + n + '</span><span class="t">' + esc(h.t('st' + n)) + '</span><span class="d">' + esc(h.t('st' + n + '_d')) + '</span></div>').join('') + '</div>' +
    '</div></section>' +
    (related.length ? '<section class="container sec">' +
      '<div class="sec-head"><div><h2 class="display h2">' + h.tr('complete') + '</h2></div><a class="link-u" href="#/collection">' + esc(h.t('view_collection')) + '</a></div>' +
      '<div class="pgrid">' + related.map(FM.card).join('') + '</div>' +
    '</section>' : '');
  }

  FM.pages.product = { render, title: (route) => { const p = h.bySlug(route.slug); return p ? h.L(p, 'name') : ''; } };

  const rerender = () => FM.router.render({ keepScroll: true });
  FM.actions.size = (el) => { S.pd.size = Number(el.dataset.i); rerender(); };
  FM.actions.view = (el) => { S.pd.view = Number(el.dataset.v); rerender(); };
  FM.actions.pqty = (el) => { S.pd.qty = Math.max(1, Math.min(99, S.pd.qty + Number(el.dataset.d))); rerender(); };
  FM.actions['add-pd'] = (el) => FM.cart.add(el.dataset.slug, S.pd.size, S.pd.qty);
})(window.FM = window.FM || {});
