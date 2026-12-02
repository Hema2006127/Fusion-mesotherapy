/* components/quick-view.js — product quick view dialog (collection page) */
(function (FM) {
  'use strict';
  const esc = FM.utils.esc, h = FM.h;
  const dlg = () => document.getElementById('qv');

  function open(slug) {
    const p = h.bySlug(slug); if (!p) return;
    const d = dlg();
    const oos = p.in_stock === false;
    d.innerHTML = '<div class="qv-in">' +
      '<div class="qv-art">' + FM.visual(p, p.kind === 'jar' ? 1 : .9) + '</div>' +
      '<div class="qv-body">' +
        '<button class="icon-btn qv-close" data-act="close-qv" aria-label="' + esc(h.t('close')) + '">' + FM.IC.x + '</button>' +
        '<span class="eyebrow">' + esc(h.catName(p.category)) + '</span>' +
        '<h3 class="display">' + esc(h.L(p, 'name')) + '</h3>' +
        '<div class="pd-price"><span>' + h.money(h.priceOf(p, 0)) + '</span><span class="muted">· ' + esc(h.sizeLabel(p, 0)) + '</span></div>' +
        '<p class="pd-desc">' + esc(h.L(p, 'description')) + '</p>' +
        '<div style="flex:1"></div>' +
        (oos ? '<span class="badge" style="align-self:flex-start">' + esc(h.t('out_of_stock')) + '</span>' :
          '<button class="btn btn-solid btn-block" data-act="add-close" data-slug="' + esc(p.slug) + '">' + esc(h.t('add_to_bag')) + '</button>') +
        '<a class="btn btn-line btn-block" href="#/product/' + esc(p.slug) + '" data-act="close-qv">' + esc(h.t('full_details')) + '</a>' +
      '</div></div>';
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  function close() { const d = dlg(); if (d && d.open) { if (d.close) d.close(); else d.removeAttribute('open'); } }

  FM.quickView = { open, close };
  FM.actions.qv = (el) => open(el.dataset.slug);
  FM.actions['close-qv'] = () => close();
  FM.actions['add-close'] = (el) => { FM.cart.add(el.dataset.slug, 0, 1); close(); };
  document.addEventListener('click', (e) => { if (e.target.id === 'qv') close(); }); // backdrop click
})(window.FM = window.FM || {});
