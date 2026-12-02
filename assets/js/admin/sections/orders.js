/* admin/sections/orders.js — list, filter, view and update orders */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, AD = FM.admin, t = AD.t;
  const ST = FM.db.ORDER_STATUSES;
  let rows = [], zones = [], filter = { status: '', q: '' };

  const zoneName = (code) => AD.L(zones.find((z) => z.code === code), 'name') || code;
  const statusSel = (o) => '<select class="st-sel" data-status="' + esc(o.id) + '" data-v="' + esc(o.status) + '" aria-label="' + esc(t('c_status')) + '">' +
    ST.map((s) => '<option value="' + s + '"' + (s === o.status ? ' selected' : '') + '>' + esc(t('st_' + s)) + '</option>').join('') + '</select>';

  function visible() {
    const q = filter.q.trim().toLowerCase();
    return rows.filter((o) => (!filter.status || o.status === filter.status) &&
      (!q || [o.order_no, o.full_name, o.phone, o.email, o.area].join(' ').toLowerCase().includes(q)));
  }
  function table() {
    const list = visible();
    if (!list.length) return '<div class="tbl-wrap"><div class="empty-row">' + esc(t('no_orders')) + '</div></div>';
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      ['c_order', 'c_date', 'c_customer', 'c_phone', 'c_city', 'c_items', 'c_total', 'c_status'].map((k) => '<th>' + esc(t(k)) + '</th>').join('') + '<th></th></tr></thead><tbody>' +
      list.map((o) => '<tr>' +
        '<td class="ltr"><b>' + esc(o.order_no) + '</b></td>' +
        '<td class="num">' + esc(AD.date(o.created_at)) + '</td>' +
        '<td>' + esc(o.full_name) + '</td>' +
        '<td class="num ltr"><a href="tel:' + esc(o.phone) + '">' + esc(o.phone) + '</a></td>' +
        '<td>' + esc(zoneName(o.city)) + '<div class="muted small">' + esc(o.area) + '</div></td>' +
        '<td class="num">' + (o.order_items || []).reduce((a, i) => a + Number(i.qty), 0) + '</td>' +
        '<td class="num">' + esc(AD.money(o.total)) + '</td>' +
        '<td>' + statusSel(o) + '</td>' +
        '<td class="acts"><button class="abtn ghost sm" data-view="' + esc(o.id) + '">' + esc(t('edit')) + '</button></td>' +
      '</tr>').join('') + '</tbody></table></div>';
  }

  function openOrder(id) {
    const o = rows.find((x) => x.id === id); if (!o) return;
    const items = o.order_items || [];
    const wa = 'https://wa.me/' + String(o.phone || '').replace(/\D/g, '');
    const body =
      '<div class="od">' +
        '<div><span class="k">' + esc(t('od_customer')) + '</span><b>' + esc(o.full_name) + '</b>' +
          '<span class="ltr">' + esc(o.phone) + (o.alt_phone ? ' · ' + esc(o.alt_phone) : '') + '</span>' + (o.email ? '<span class="ltr">' + esc(o.email) + '</span>' : '') +
          '<div class="btn-row" style="margin-top:8px"><a class="abtn ghost sm" href="tel:' + esc(o.phone) + '">' + esc(t('od_call')) + '</a><a class="abtn ghost sm" href="' + esc(wa) + '" target="_blank" rel="noopener">' + esc(t('od_whatsapp')) + '</a></div></div>' +
        '<div><span class="k">' + esc(t('od_address')) + '</span><span>' + esc([o.street, o.building && ('B ' + o.building), o.floor && ('F ' + o.floor), o.apartment && ('A ' + o.apartment)].filter(Boolean).join(', ')) + '</span><span>' + esc(o.area) + ' — ' + esc(zoneName(o.city)) + '</span></div>' +
        '<div><span class="k">' + esc(t('c_status')) + '</span>' + statusSel(o) + '<span class="k" style="margin-top:8px">' + esc(t('od_payment')) + '</span><span>' + esc(t('od_cod')) + '</span><span class="muted small">' + esc(AD.date(o.created_at)) + '</span></div>' +
      '</div>' +
      (o.notes ? '<div class="panel"><div class="panel-b"><span class="k muted">' + esc(t('od_notes')) + '</span><p style="margin:6px 0 0;white-space:pre-line">' + esc(o.notes) + '</p></div></div>' : '') +
      '<div class="tbl-wrap"><table class="tbl" style="min-width:0"><thead><tr><th>' + esc(t('c_product')) + '</th><th>' + esc(t('c_price')) + '</th><th>' + esc(t('c_items')) + '</th><th>' + esc(t('c_total')) + '</th></tr></thead><tbody>' +
        items.map((i) => '<tr><td>' + esc(i.product_name) + '<div class="muted small">' + esc(i.size_label || '') + '</div></td><td class="num">' + esc(AD.money(i.unit_price)) + '</td><td class="num">× ' + esc(i.qty) + '</td><td class="num">' + esc(AD.money(i.unit_price * i.qty)) + '</td></tr>').join('') +
        '<tr><td colspan="3">' + esc(t('od_subtotal')) + '</td><td class="num">' + esc(AD.money(o.subtotal)) + '</td></tr>' +
        '<tr><td colspan="3">' + esc(t('od_delivery')) + '</td><td class="num">' + esc(AD.money(o.delivery_fee)) + '</td></tr>' +
        '<tr><td colspan="3"><b>' + esc(t('c_total')) + '</b></td><td class="num"><b>' + esc(AD.money(o.total)) + '</b></td></tr>' +
      '</tbody></table></div>';
    const d = AD.modal(t('od_title', { x: o.order_no }), body, {
      wide: true,
      footer: '<button type="button" class="abtn ghost danger" data-del-order>' + FM.IC.trash + esc(t('delete')) + '</button><span style="flex:1"></span><button type="button" class="abtn solid" data-close>' + esc(t('close')) + '</button>'
    });
    U.$('[data-del-order]', d).addEventListener('click', async () => {
      if (!confirm(t('confirm_delete', { x: o.order_no }))) return;
      try { await FM.db.remove('orders', o.id); AD.closeModal(); AD.toast(t('deleted')); AD.refresh(); } catch (err) { AD.fail(err); }
    });
  }

  async function setStatus(sel) {
    try {
      await FM.db.setOrderStatus(sel.dataset.status, sel.value);
      const o = rows.find((x) => x.id === sel.dataset.status); if (o) o.status = sel.value;
      U.$$('[data-status="' + sel.dataset.status + '"]').forEach((s) => { s.value = sel.value; s.dataset.v = sel.value; });
      AD.toast(t('saved'));
      AD.updateCounts();
    } catch (err) { AD.fail(err); }
  }

  async function render(el) {
    [rows, zones] = await Promise.all([FM.db.orders(), FM.db.list('delivery_zones')]);
    el.innerHTML = AD.head('orders') +
      '<div class="atools">' +
        '<input type="search" id="o-q" placeholder="' + esc(t('search')) + '" value="' + esc(filter.q) + '">' +
        '<select id="o-st"><option value="">' + esc(t('all')) + '</option>' + ST.map((s) => '<option value="' + s + '"' + (filter.status === s ? ' selected' : '') + '>' + esc(t('st_' + s)) + ' (' + rows.filter((o) => o.status === s).length + ')</option>').join('') + '</select>' +
        '<span class="spacer"></span><button class="abtn ghost" id="o-csv">' + esc(t('export_csv')) + '</button>' +
      '</div><div id="o-table">' + table() + '</div>';
    const redraw = () => { U.$('#o-table').innerHTML = table(); };
    U.$('#o-q').addEventListener('input', (e) => { filter.q = e.target.value; redraw(); });
    U.$('#o-st').addEventListener('change', (e) => { filter.status = e.target.value; redraw(); });
    U.$('#o-csv').addEventListener('click', () => AD.csv('orders.csv', [['order_no', 'date', 'status', 'name', 'phone', 'email', 'city', 'area', 'street', 'items', 'subtotal', 'delivery', 'total']]
      .concat(visible().map((o) => [o.order_no, o.created_at, o.status, o.full_name, o.phone, o.email, o.city, o.area, o.street,
        (o.order_items || []).map((i) => i.qty + '× ' + i.product_name + ' (' + (i.size_label || '') + ')').join(' | '), o.subtotal, o.delivery_fee, o.total]))));
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) openOrder(b.dataset.view); });
    if (AD.pendingOrder) { openOrder(AD.pendingOrder); AD.pendingOrder = null; }
  }

  /* status selects live both in the table and in the modal */
  document.addEventListener('change', (e) => { if (e.target.matches('.st-sel[data-status]')) setStatus(e.target); });

  AD.register('orders', { render, count: async () => (await FM.db.orders()).filter((o) => o.status === 'pending').length });
})(window.FM = window.FM || {});
