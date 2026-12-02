/* =================================================================
   pages/checkout.js — Checkout form → db.placeOrder() (Supabase RPC)
   Delivery cities + fees come from admin › Delivery zones
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, h = FM.h, S = FM.S;

  function render() {
    const lines = S.cart.map((l) => ({ l, p: h.bySlug(l.slug) })).filter((x) => x.p);
    if (!lines.length) { setTimeout(() => { location.hash = '#/cart'; }); return ''; }
    const draft = U.session.get('fm.draft') || {};
    const v = (k) => esc(draft[k] || '');
    const zone = S.zones.find((z) => z.code === draft.city);
    const sub = FM.cart.subtotal();
    const field = (name, label, cls, input) => '<div class="f ' + (cls || '') + '" data-f="' + name + '"><label for="f-' + name + '">' + esc(label) + '</label>' + input + '<span class="err" id="e-' + name + '"></span></div>';
    const inp = (name, type, ac, extra) => '<input id="f-' + name + '" name="' + name + '" type="' + type + '" autocomplete="' + ac + '" value="' + v(name) + '" aria-describedby="e-' + name + '" ' + (extra || '') + '>';

    return '<div class="co-top"><a class="link-u" href="#/cart" style="border:0">' + esc(h.t('back_to_bag')) + '</a>' +
        '<a class="logo keep-ls" lang="en" href="#/"><span class="logo-a">FUSION</span><span class="logo-b">MESOTHERAPY</span></a>' +
        '<span class="eyebrow secure">' + esc(h.t('secure')) + '</span></div>' +
      '<section class="container page-top">' +
        '<h1 class="display page-title" style="margin-top:0">' + esc(h.t('checkout')) + '</h1>' +
        '<div class="steps"><span class="on"><b>1</b>' + esc(h.t('step1')) + '</span><span class="on"><b>2</b>' + esc(h.t('step2')) + '</span><span class="on"><b>3</b>' + esc(h.t('step3')) + '</span></div>' +
        '<div class="co-wrap">' +
          '<form id="co" novalidate>' +
            '<fieldset class="fs"><legend class="display">' + esc(h.t('lg_customer')) + '</legend><div class="fgrid">' +
              field('full_name', h.t('full_name'), '', inp('full_name', 'text', 'name', 'required')) +
              field('email', h.t('email_opt'), '', inp('email', 'email', 'email')) +
              field('phone', h.t('phone'), 'h', '<div class="phone"><span>+20</span>' + inp('phone', 'tel', 'tel-national', 'required inputmode="tel" placeholder="1X XXXX XXXX"') + '</div>') +
              field('alt_phone', h.t('alt_phone'), 'h', '<div class="phone"><span>+20</span>' + inp('alt_phone', 'tel', 'off', 'inputmode="tel"') + '</div>') +
            '</div></fieldset>' +
            '<fieldset class="fs"><legend class="display">' + esc(h.t('lg_address')) + '</legend><div class="fgrid">' +
              field('city', h.t('city'), 'h', '<select id="f-city" name="city" required aria-describedby="e-city"><option value="">' + esc(h.t('choose_city')) + '</option>' +
                S.zones.map((z) => '<option value="' + esc(z.code) + '"' + (draft.city === z.code ? ' selected' : '') + '>' + esc(h.L(z, 'name')) + '</option>').join('') + '</select>') +
              field('area', h.t('area'), 'h', inp('area', 'text', 'address-level2', 'required placeholder="' + esc(h.t('area_ph')) + '"')) +
              field('street', h.t('street'), '', inp('street', 'text', 'address-line1', 'required')) +
              field('building', h.t('building'), 't', inp('building', 'text', 'off')) +
              field('floor', h.t('floor'), 't', inp('floor', 'text', 'off')) +
              field('apartment', h.t('apartment'), 't', inp('apartment', 'text', 'off')) +
              field('notes', h.t('notes'), '', '<textarea id="f-notes" name="notes">' + v('notes') + '</textarea>') +
            '</div></fieldset>' +
            '<fieldset class="fs"><legend class="display">' + esc(h.t('lg_payment')) + '</legend>' +
              '<div class="pay"><span class="dot"></span><div><b>' + esc(h.t('cod')) + '</b><span class="muted small">' + esc(h.t('cod_d')) + '</span></div></div>' +
            '</fieldset>' +
            '<div class="form-err" id="co-err" role="alert"></div>' +
            '<button class="btn btn-solid btn-block" type="submit" id="co-submit" style="height:60px;margin-top:8px">' + esc(h.t('confirm_order')) + '</button>' +
            '<p class="cod-note" style="justify-content:center">' + esc(h.t('call_note')) + '</p>' +
          '</form>' +
          '<aside class="summary"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2 class="display">' + esc(h.t('your_order')) + '</h2><a class="link-u" href="#/cart">' + esc(h.t('edit')) + '</a></div>' +
            lines.map(({ l, p }) => '<div class="mini"><div class="mini-thumb">' + FM.visual(p, p.kind === 'jar' ? .26 : .17, { reflect: false }) + '<i>' + h.num(l.qty) + '</i></div>' +
              '<div><span class="display">' + esc(h.L(p, 'name')) + '</span><span class="small muted">' + esc(h.sizeLabel(p, l.size)) + '</span></div><span>' + h.money(h.priceOf(p, l.size) * l.qty) + '</span></div>').join('') +
            '<div class="sum-row" style="margin-top:8px"><span>' + esc(h.t('subtotal')) + '</span><span>' + h.money(sub) + '</span></div>' +
            '<div class="sum-row"><span>' + esc(h.t('delivery')) + '</span><span id="co-fee">' + (zone ? h.money(zone.fee) : '—') + '</span></div>' +
            '<div class="sum-row"><span>' + esc(h.t('payment')) + '</span><span>' + esc(h.t('cod')) + '</span></div>' +
            '<div class="sum-total"><span class="eyebrow">' + esc(h.t('total')) + '</span><span class="display" id="co-total">' + h.money(sub + (zone ? Number(zone.fee) : 0)) + '</span></div>' +
          '</aside>' +
        '</div>' +
      '</section>';
  }

  function read(form) { const o = {}; new FormData(form).forEach((val, k) => { o[k] = String(val).trim(); }); return o; }
  function validate(o) {
    const errs = {};
    ['full_name', 'phone', 'city', 'area', 'street'].forEach((k) => { if (!o[k]) errs[k] = h.t('err_required'); });
    if (o.phone && !U.normPhone(o.phone)) errs.phone = h.t('err_phone');
    if (o.alt_phone && !U.normPhone(o.alt_phone)) errs.alt_phone = h.t('err_phone');
    if (o.email && !U.isEmail(o.email)) errs.email = h.t('err_email');
    return errs;
  }

  async function submit(form) {
    const o = read(form);
    const errs = validate(o);
    U.$$('.f', form).forEach((f) => {
      const k = f.dataset.f; f.classList.toggle('bad', !!errs[k]);
      const e = U.$('#e-' + k); if (e) e.textContent = errs[k] || '';
      const i = U.$('#f-' + k); if (i) i.setAttribute('aria-invalid', errs[k] ? 'true' : 'false');
    });
    const first = Object.keys(errs)[0];
    if (first) { const el = U.$('#f-' + first); if (el) el.focus(); return; }

    const btn = U.$('#co-submit'), errBox = U.$('#co-err');
    btn.disabled = true; btn.textContent = h.t('placing'); errBox.classList.remove('show');
    const payload = {
      full_name: o.full_name, email: o.email || null, phone: U.normPhone(o.phone), alt_phone: o.alt_phone ? U.normPhone(o.alt_phone) : null,
      city: o.city, area: o.area, street: o.street, building: o.building || null, floor: o.floor || null, apartment: o.apartment || null,
      notes: o.notes || null, lang: S.lang,
      items: S.cart.map((l) => { const p = h.bySlug(l.slug); return p ? { product_id: p.id, size_index: l.size, qty: l.qty } : null; }).filter(Boolean)
    };
    try {
      const res = await FM.db.placeOrder(payload);
      const zone = S.zones.find((z) => z.code === o.city);
      U.session.set('fm.lastOrder', {
        order_no: res.order_no, total: Number(res.total), first: o.full_name.split(/\s+/)[0], phone: payload.phone,
        street: [o.street, o.building, o.floor && ('Fl. ' + o.floor), o.apartment && ('Apt ' + o.apartment)].filter(Boolean).join(', '),
        area: o.area, zone: zone ? { name_en: zone.name_en, name_ar: zone.name_ar } : null,
        qty: FM.cart.qty(), products: S.cart.length
      });
      FM.cart.clear();
      U.session.set('fm.draft', null);
      location.hash = '#/order/' + encodeURIComponent(res.order_no);
    } catch (err) {
      console.error('[Fusion] place_order failed', err);
      errBox.textContent = h.t('err_order'); errBox.classList.add('show');
      btn.disabled = false; btn.textContent = h.t('confirm_order');
    }
  }

  FM.pages.checkout = { render };

  FM.handlers.input.push((e) => { const f = e.target.closest && e.target.closest('#co'); if (f) U.session.set('fm.draft', read(f)); });
  FM.handlers.change.push((e) => {
    if (e.target.id !== 'f-city') return;
    U.session.set('fm.draft', read(U.$('#co')));
    const z = S.zones.find((x) => x.code === e.target.value);
    U.$('#co-fee').textContent = z ? h.money(z.fee) : '—';
    U.$('#co-total').textContent = h.money(FM.cart.subtotal() + (z ? Number(z.fee) : 0));
  });
  FM.handlers.submit.push((e) => { if (e.target.id === 'co') { e.preventDefault(); submit(e.target); } });
})(window.FM = window.FM || {});
