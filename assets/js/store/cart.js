/* =================================================================
   store/cart.js — shopping bag (kept in localStorage)
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils, S = FM.S, h = FM.h;

  function save() { U.store.set('fm.cart', S.cart); updateCount(); }
  const qty = () => S.cart.reduce((a, l) => a + l.qty, 0);
  const subtotal = () => S.cart.reduce((a, l) => { const p = h.bySlug(l.slug); return a + (p ? h.priceOf(p, l.size) * l.qty : 0); }, 0);

  function add(slug, size, n) {
    const p = h.bySlug(slug); if (!p || p.in_stock === false) return;
    size = size || 0; n = n || 1;
    const line = S.cart.find((l) => l.slug === slug && l.size === size);
    if (line) line.qty = Math.min(99, line.qty + n); else S.cart.push({ slug, size, qty: n });
    save();
    FM.toast(U.esc(h.t('added')) + ' — ' + U.esc(h.L(p, 'name')), '#/cart', h.t('view_bag'));
  }
  function setQty(i, delta) {
    const l = S.cart[i]; if (!l) return;
    l.qty = Math.min(99, l.qty + delta);
    if (l.qty < 1) S.cart.splice(i, 1);
    save();
  }
  function removeLine(i) { S.cart.splice(i, 1); save(); }
  function clear() { S.cart = []; save(); }
  /* drop lines whose product was deleted / hidden in the admin */
  function prune() { S.cart = S.cart.filter((l) => l && h.bySlug(l.slug)); save(); }
  function updateCount() { U.$$('[data-bag-count]').forEach((el) => { el.textContent = h.num(qty()); }); }

  FM.cart = { save, qty, subtotal, add, setQty, removeLine, clear, prune, updateCount };

  /* "+" / "Add to bag" buttons anywhere on the site */
  FM.actions.add = (el, e) => { e.preventDefault(); e.stopPropagation(); add(el.dataset.slug, 0, 1); };
})(window.FM = window.FM || {});
