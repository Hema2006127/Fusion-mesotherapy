/* admin/sections/dashboard.js — store overview: stats, recent orders, shortcuts */
(function (FM) {
  'use strict';
  const AD = FM.admin, t = AD.t, esc = FM.utils.esc;

  async function render(el) {
    const [orders, products, subs] = await Promise.all([FM.db.orders(), FM.db.list('products'), FM.db.list('subscribers')]);
    const live = orders.filter((o) => o.status !== 'cancelled');
    const revenue = live.reduce((a, o) => a + Number(o.total || 0), 0);
    const pending = orders.filter((o) => o.status === 'pending').length;
    const active = products.filter((p) => p.is_active !== false);
    const oos = active.filter((p) => p.in_stock === false).length;
    const stat = (label, val) => '<div class="stat"><span class="muted">' + esc(label) + '</span><b>' + val + '</b></div>';

    el.innerHTML = AD.head('dashboard') +
      '<div class="stats">' +
        stat(t('s_orders'), orders.length) + stat(t('s_pending'), pending) +
        stat(t('s_revenue'), esc(AD.money(revenue))) + stat(t('s_products'), active.length + (oos ? ' <small class="muted" style="font-size:13px">· ' + oos + ' ' + esc(t('s_oos')) + '</small>' : '')) +
      '</div>' +
      '<div class="panel"><div class="panel-h"><h2>' + esc(t('recent_orders')) + '</h2><a class="abtn ghost sm" href="#orders">' + esc(t('view_all')) + '</a></div>' +
        (orders.length ? '<div class="tbl-wrap" style="border:0"><table class="tbl"><thead><tr><th>' + esc(t('c_order')) + '</th><th>' + esc(t('c_date')) + '</th><th>' + esc(t('c_customer')) + '</th><th>' + esc(t('c_total')) + '</th><th>' + esc(t('c_status')) + '</th></tr></thead><tbody>' +
          orders.slice(0, 6).map((o) => '<tr><td class="ltr"><a href="#orders" data-open-order="' + esc(o.id) + '">' + esc(o.order_no) + '</a></td><td class="num">' + esc(AD.date(o.created_at)) + '</td><td>' + esc(o.full_name) + '</td><td class="num">' + esc(AD.money(o.total)) + '</td><td><span class="pill' + (o.status === 'pending' ? ' solid' : '') + '">' + esc(t('st_' + o.status)) + '</span></td></tr>').join('') +
          '</tbody></table></div>' : '<div class="empty-row">' + esc(t('no_orders')) + '</div>') +
      '</div>' +
      '<div class="panel"><div class="panel-h"><h2>' + esc(t('quick')) + '</h2><span class="muted">' + esc(t('s_subs')) + ': ' + subs.length + '</span></div><div class="panel-b quick">' +
        '<a href="#products" data-quick="new-product"><b>' + esc(t('q_add_product')) + '</b><span class="muted small">' + esc(t('nav_products')) + '</span></a>' +
        '<a href="#content"><b>' + esc(t('q_edit_texts')) + '</b><span class="muted small">' + esc(t('nav_content')) + '</span></a>' +
        '<a href="#zones"><b>' + esc(t('q_zones')) + '</b><span class="muted small">' + esc(t('nav_zones')) + '</span></a>' +
      '</div></div>';

    el.querySelectorAll('[data-open-order]').forEach((a) => a.addEventListener('click', () => { AD.pendingOrder = a.dataset.openOrder; }));
    const np = el.querySelector('[data-quick="new-product"]');
    if (np) np.addEventListener('click', () => { AD.pendingNew = 'product'; });
  }

  AD.register('dashboard', { render });
})(window.FM = window.FM || {});
