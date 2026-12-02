/* =================================================================
   pages/cart.js — Your bag: lines, quantities, summary
================================================================= */
(function (FM) {
  'use strict';
  const esc = FM.utils.esc, h = FM.h, S = FM.S;

  function render() {
    const lines = S.cart.map((l, i) => ({ l, i, p: h.bySlug(l.slug) })).filter((x) => x.p);
    const head = '<section class="container page-top">' +
      '<h1 class="display page-title">' + h.tr('your_bag') + '</h1>' +
      '<p class="eyebrow" style="margin:0 0 40px">' + esc(h.t('n_items', { n: h.num(FM.cart.qty()) })) + '</p>';
    if (!lines.length) {
      return head + '<div class="empty" style="border-top:1px solid var(--line)"><span class="display">' + esc(h.t('empty_bag')) + '</span>' +
        '<a class="btn btn-solid" href="#/collection">' + esc(h.t('explore')) + '</a></div></section>';
    }
    const sub = FM.cart.subtotal();
    return head + '<div class="cart-wrap"><div>' +
      '<div class="cart-th eyebrow"><span>' + esc(h.t('th_product')) + '</span><span>' + esc(h.t('th_unit')) + '</span><span>' + esc(h.t('th_qty')) + '</span><span style="text-align:end">' + esc(h.t('th_total')) + '</span></div>' +
      lines.map(({ l, i, p }) =>
        '<div class="line">' +
          '<div class="line-prod"><a class="line-thumb" href="#/product/' + esc(p.slug) + '" tabindex="-1" aria-hidden="true">' + FM.visual(p, p.kind === 'jar' ? .5 : .32, { reflect: false }) + '</a>' +
            '<div><span class="eyebrow">' + esc(h.catName(p.category)) + '</span><a class="line-name" href="#/product/' + esc(p.slug) + '">' + esc(h.L(p, 'name')) + '</a>' +
            '<span class="small muted">' + esc(h.sizeLabel(p, l.size)) + '</span><button class="rm" data-act="rm" data-i="' + i + '">' + esc(h.t('remove')) + '</button></div></div>' +
          '<span class="line-unit">' + h.money(h.priceOf(p, l.size)) + '</span>' +
          '<div class="stepper" role="group" aria-label="' + esc(h.t('qty')) + '"><button data-act="cqty" data-i="' + i + '" data-d="-1" aria-label="−">−</button><span>' + h.num(l.qty) + '</span><button data-act="cqty" data-i="' + i + '" data-d="1" aria-label="+">+</button></div>' +
          '<span class="line-total">' + h.money(h.priceOf(p, l.size) * l.qty) + '</span>' +
        '</div>').join('') +
      '<a class="link-u" href="#/collection" style="display:inline-block;margin-top:32px">' + esc(h.t('continue')) + '</a>' +
    '</div>' +
    '<aside class="summary"><h2 class="display">' + esc(h.t('summary')) + '</h2>' +
      '<div class="sum-row"><span>' + esc(h.t('subtotal')) + ' · ' + esc(h.t('n_items', { n: h.num(FM.cart.qty()) })) + '</span><span>' + h.money(sub) + '</span></div>' +
      '<div class="sum-row"><span>' + esc(h.t('delivery')) + '</span><span class="muted">' + esc(h.t('calc_at_checkout')) + '</span></div>' +
      '<div class="sum-total"><span class="eyebrow">' + esc(h.t('est_total')) + '</span><span class="display">' + h.money(sub) + '</span></div>' +
      '<a class="btn btn-solid btn-block" href="#/checkout">' + esc(h.t('to_checkout')) + '</a>' +
      '<p class="cod-note">' + esc(h.t('cod_note')) + '</p>' +
    '</aside></div></section>';
  }

  FM.pages.cart = { render };
  FM.actions.cqty = (el) => { FM.cart.setQty(Number(el.dataset.i), Number(el.dataset.d)); FM.router.render({ keepScroll: true }); };
  FM.actions.rm = (el) => { FM.cart.removeLine(Number(el.dataset.i)); FM.router.render({ keepScroll: true }); };
})(window.FM = window.FM || {});
