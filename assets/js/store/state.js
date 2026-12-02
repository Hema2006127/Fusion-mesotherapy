/* =================================================================
   store/state.js — storefront state + text / price / product helpers
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils;
  const CFG = window.FUSION_CONFIG || {};
  const I18N = window.I18N;
  const DEFAULTS = JSON.parse(JSON.stringify(I18N)); // untouched copy (admin edits are applied on top)

  const S = {
    lang: U.store.get('fm.lang', CFG.DEFAULT_LANG === 'en' ? 'en' : 'ar'),
    cart: U.store.get('fm.cart', []),          // [{ slug, size, qty }]
    products: [], categories: [], zones: [], settings: {},
    source: FM.db.mode,
    ready: false,
    coll: { cat: 'all', q: '', pro: false, stock: false, sort: 'featured', cols: 4 },
    pd: { slug: null, size: 0, qty: 1, view: 0 }
  };

  /* text from i18n.js, overridden by the admin's "Site content" edits */
  function t(key, vars) {
    let s = (I18N[S.lang] && I18N[S.lang][key]) || I18N.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  const tr = (key, vars) => U.rich(t(key, vars));      // headings that may contain <em>/<br>
  function applyContent(rows) {
    ['en', 'ar'].forEach((l) => { I18N[l] = Object.assign({}, DEFAULTS[l]); });
    (rows || []).forEach((r) => {
      if (r.en) I18N.en[r.key] = r.en;
      if (r.ar) I18N.ar[r.key] = r.ar;
    });
  }

  const L = (row, field) => (row ? (row[field + '_' + S.lang] || row[field + '_en'] || '') : '');
  const num = (n) => new Intl.NumberFormat(S.lang === 'ar' ? 'ar-EG' : 'en-US').format(n);
  const pad2 = (n) => (S.lang === 'ar' ? num(n).padStart(2, '٠') : String(n).padStart(2, '0'));
  function money(n) {
    try {
      return new Intl.NumberFormat(S.lang === 'ar' ? 'ar-EG' : 'en-EG', { style: 'currency', currency: CFG.CURRENCY || 'EGP', maximumFractionDigits: 0 }).format(n);
    } catch (e) { return num(n) + ' ' + (CFG.CURRENCY || 'EGP'); }
  }

  const bySlug = (slug) => S.products.find((p) => p.slug === slug);
  const catOf = (code) => S.categories.find((c) => c.code === code);
  const catName = (code) => L(catOf(code), 'name');
  const priceOf = (p, i) => (p.sizes[i] || p.sizes[0] || { price: 0 }).price;
  const sizeLabel = (p, i) => { const s = p.sizes[i] || p.sizes[0]; return s ? (s[S.lang] || s.en) : ''; };
  const whatsapp = () => String(S.settings.whatsapp || CFG.WHATSAPP || '').replace(/\D/g, '');
  const waLink = (text) => 'https://wa.me/' + whatsapp() + (text ? '?text=' + encodeURIComponent(text) : '');

  FM.S = S;
  FM.h = { t, tr, applyContent, L, num, pad2, money, bySlug, catOf, catName, priceOf, sizeLabel, waLink };

  /* click / input / change / submit handlers registered by each section & page file */
  FM.actions = FM.actions || {};
  FM.handlers = FM.handlers || { input: [], change: [], submit: [] };
  FM.sections = FM.sections || {};
  FM.pages = FM.pages || {};
})(window.FM = window.FM || {});
