/* =================================================================
   core/utils.js — small shared helpers (storefront + admin)
================================================================= */
(function (FM) {
  'use strict';

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const session = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Escapes everything, then re-allows only <em>, </em> and <br> — for editable headings */
  const rich = (v) => esc(v).replace(/&lt;(\/?)(em|br)\s*\/?&gt;/gi, '<$1$2>');

  const toLatinDigits = (s) => String(s || '')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

  /* Egyptian mobile → "+201XXXXXXXXX" or null */
  function normPhone(raw) {
    let d = toLatinDigits(raw).replace(/\D/g, '');
    if (d.startsWith('20') && d.length === 12) d = d.slice(2);
    if (d.startsWith('0')) d = d.slice(1);
    return /^1[0125]\d{8}$/.test(d) ? '+20' + d : null;
  }
  const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || ''));

  function uuid() {
    if (window.crypto && crypto.randomUUID) { try { return crypto.randomUUID(); } catch (e) { /* insecure context */ } }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }
  const slugify = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* sizes may arrive as a JSON string from older rows */
  function normalizeProduct(r) {
    let sizes = r.sizes;
    if (typeof sizes === 'string') { try { sizes = JSON.parse(sizes); } catch (e) { sizes = []; } }
    if (!Array.isArray(sizes) || !sizes.length) sizes = [{ en: '', ar: '', price: Number(r.price || 0) }];
    return Object.assign({}, r, {
      sizes: sizes.map((s) => ({ en: s.en || '', ar: s.ar || s.en || '', price: Number(s.price) || 0 })),
      height: Number(r.height) || 320, sort: Number(r.sort) || 0
    });
  }

  FM.utils = { store, session, esc, rich, toLatinDigits, normPhone, isEmail, uuid, slugify, $, $$, normalizeProduct };
})(window.FM = window.FM || {});
