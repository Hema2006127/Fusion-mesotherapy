/* =================================================================
   pages/order.js — Order confirmation (after checkout)
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, h = FM.h;

  function render(route) {
    const o = U.session.get('fm.lastOrder');
    if (!o || o.order_no !== route.no) {
      return '<section class="done"><h1 class="display">' + esc(h.t('no_order')) + '</h1><a class="btn btn-solid" href="#/collection">' + esc(h.t('explore')) + '</a></section>';
    }
    return '<section class="done">' +
      '<div class="seal">' + FM.IC.check + '</div>' +
      '<span class="eyebrow">' + esc(h.t('on_its_way')) + '</span>' +
      '<span class="eyebrow" style="color:var(--ink)">' + esc(h.t('order_confirmed', { no: o.order_no })) + '</span>' +
      '<h1 class="display">' + esc(h.t('thank_you')) + '<br><em>' + esc(o.first) + '.</em></h1>' +
      '<p class="lead">' + esc(h.t('received', { phone: '⁦' + o.phone + '⁩' })) + '</p>' +
      '<div class="timeline">' +
        '<div class="on"><i></i><b>' + esc(h.t('tl_placed')) + '</b><span class="muted small">' + esc(h.t('tl_today')) + '</span></div>' +
        '<div><i></i><b>' + esc(h.t('tl_call')) + '</b><span class="muted small">' + esc(h.t('tl_next')) + '</span></div>' +
        '<div><i></i><b>' + esc(h.t('tl_dispatch')) + '</b><span class="muted small">—</span></div>' +
        '<div><i></i><b>' + esc(h.t('tl_delivered')) + '</b><span class="muted small">' + esc(h.t('tl_pay')) + '</span></div>' +
      '</div>' +
      '<div class="done-grid">' +
        '<div><span class="eyebrow">' + esc(h.t('deliver_to')) + '</span><span>' + esc(o.street) + '</span><span class="muted">' + esc(o.area) + (o.zone ? '، ' + esc(h.L(o.zone, 'name')) : '') + '</span></div>' +
        '<div><span class="eyebrow">' + esc(h.t('payment')) + '</span><span>' + esc(h.t('cod')) + '</span><span class="display" style="font-size:26px">' + h.money(o.total) + '</span></div>' +
        '<div><span class="eyebrow">' + esc(h.t('items')) + '</span><span>' + esc(h.t('items_line', { n: h.num(o.qty), p: h.num(o.products) })) + '</span></div>' +
      '</div>' +
      '<div class="btn-row" style="justify-content:center;margin-top:16px">' +
        '<a class="btn btn-solid" href="#/collection">' + esc(h.t('continue').replace(/[←→]\s?|\s?[←→]/g, '')) + '</a>' +
        '<a class="btn btn-line" href="' + h.waLink(o.order_no) + '" target="_blank" rel="noopener">' + FM.IC.wa + esc(h.t('whatsapp_us')) + '</a>' +
      '</div>' +
    '</section>';
  }

  FM.pages.order = { render };
})(window.FM = window.FM || {});
