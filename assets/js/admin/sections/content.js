/* admin/sections/content.js — edit every storefront text (English + Arabic).
   Saved rows in "site_content" override the defaults in assets/i18n.js. */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, AD = FM.admin, t = AD.t;

  const GROUPS = [
    ['g_header', ['nav_home', 'nav_collection', 'nav_about', 'nav_contact', 'bag', 'menu']],
    ['g_hero', ['hero_eyebrow', 'hero_title', 'hero_lead', 'explore', 'discover', 'now_showing', 'view_product']],
    ['g_featured', ['featured_eyebrow', 'featured_title', 'view_all', 'badge_featured', 'ritual_name', 'ritual_sub', 'add_to_bag', 'added', 'view_bag']],
    ['g_strip', ['strip_title', 'strip_hint']],
    ['g_cats', ['cats_eyebrow', 'cats_title', 'explore_cat']],
    ['g_story', ['story_eyebrow', 'story_title', 'story_body', 'p1_t', 'p1_d', 'p2_t', 'p2_d', 'p3_t', 'p3_d']],
    ['g_pro', ['pro_eyebrow', 'pro_title', 'pro_cta']],
    ['g_footer', (k) => /^(ftr_|help_)/.test(k) || ['email_ph', 'subscribe', 'subscribed', 'sub_exists', 'email_bad', 'rights'].includes(k)],
    ['g_collection', (k) => /^(s_|coll_)/.test(k) || ['crumbs_home', 'all', 'search_ph', 'f_pro', 'f_stock', 'n_products', 'sort', 'quick_view', 'full_details', 'out_of_stock', 'no_results', 'clear_filters'].includes(k)],
    ['g_product', (k) => /^(f_delivery|f_dispatch|f_advice|acc_|st\d)/.test(k) || ['size', 'qty', 'wa_inquiry', 'use_default', 'ingr_default', 'the_ritual', 'complete', 'view_collection', 'view_front', 'view_set', 'not_found'].includes(k)],
    ['g_cart', ['your_bag', 'n_items', 'th_product', 'th_unit', 'th_qty', 'th_total', 'remove', 'empty_bag', 'continue', 'summary', 'subtotal', 'delivery', 'calc_at_checkout', 'est_total', 'to_checkout', 'cod_note']],
    ['g_checkout', ['back_to_bag', 'secure', 'checkout', 'step1', 'step2', 'step3', 'lg_customer', 'lg_address', 'lg_payment', 'full_name', 'email_opt', 'phone', 'alt_phone', 'city', 'area', 'area_ph', 'street', 'building', 'floor', 'apartment', 'notes', 'cod', 'cod_d', 'confirm_order', 'placing', 'call_note', 'your_order', 'edit', 'payment', 'total', 'choose_city', 'err_required', 'err_phone', 'err_email', 'err_order']],
    ['g_order', ['on_its_way', 'order_confirmed', 'thank_you', 'received', 'tl_placed', 'tl_today', 'tl_call', 'tl_next', 'tl_dispatch', 'tl_delivered', 'tl_pay', 'deliver_to', 'items', 'items_line', 'whatsapp_us', 'no_order']]
  ];
  const RICH = ['hero_title', 'featured_title', 'cats_title', 'story_title', 'coll_title', 'the_ritual', 'complete', 'your_bag'];

  let saved = {}, group = 'g_hero';

  function grouped() {
    const all = Object.keys(window.I18N.en);
    const used = new Set();
    const out = GROUPS.map(([g, rule]) => {
      const keys = all.filter((k) => !used.has(k) && (Array.isArray(rule) ? rule.includes(k) : rule(k)));
      keys.forEach((k) => used.add(k));
      return [g, keys];
    });
    out.push(['g_other', all.filter((k) => !used.has(k))]);
    return out.filter(([, keys]) => keys.length);
  }

  function rowsHTML(keys) {
    return keys.map((k) => {
      const s = saved[k] || {};
      const dEn = window.I18N.en[k] || '', dAr = (window.I18N.ar || {})[k] || '';
      const rows = Math.min(6, Math.max(1, Math.ceil(Math.max(dEn.length, dAr.length) / 60)));
      return '<div class="ckey" data-key="' + esc(k) + '">' +
        '<div class="lbl"><b>' + esc(dEn.replace(/<[^>]+>/g, ' ').slice(0, 60)) + '</b><code class="ltr">' + esc(k) + (RICH.includes(k) ? ' · &lt;em&gt; &lt;br&gt;' : '') + (/\{\w+\}/.test(dEn) ? ' · ' + esc((dEn.match(/\{\w+\}/g) || []).join(' ')) : '') + '</code></div>' +
        '<div><span class="lng">English' + (s.en ? ' ●' : '') + '</span><textarea dir="ltr" data-l="en" rows="' + rows + '" placeholder="' + esc(dEn) + '">' + esc(s.en || dEn) + '</textarea></div>' +
        '<div><span class="lng">العربية' + (s.ar ? ' ●' : '') + '</span><textarea dir="rtl" data-l="ar" rows="' + rows + '" placeholder="' + esc(dAr) + '">' + esc(s.ar || dAr) + '</textarea></div>' +
      '</div>';
    }).join('');
  }

  async function saveGroup(btn) {
    btn.disabled = true;
    try {
      for (const row of U.$$('.ckey')) {
        const key = row.dataset.key;
        /* a value equal to the built-in default is not stored (keeps the default) */
        const keep = (v, d) => (v && v !== d ? v : '');
        const en = keep(U.$('[data-l="en"]', row).value.trim(), window.I18N.en[key] || '');
        const ar = keep(U.$('[data-l="ar"]', row).value.trim(), (window.I18N.ar || {})[key] || '');
        const had = saved[key];
        if (!en && !ar) { if (had) { await FM.db.remove('site_content', key); delete saved[key]; } continue; }
        if (had && (had.en || '') === en && (had.ar || '') === ar) continue;
        saved[key] = await FM.db.save('site_content', { key, en: en || null, ar: ar || null });
      }
      U.$$('.ckey textarea.changed').forEach((x) => x.classList.remove('changed'));
      AD.toast(t('saved'));
    } catch (err) { AD.fail(err); }
    btn.disabled = false;
  }

  async function render(el) {
    const rows = await FM.db.list('site_content');
    saved = {}; rows.forEach((r) => { saved[r.key] = r; });
    const groups = grouped();
    const draw = () => {
      const g = groups.find(([k]) => k === group) || groups[0];
      el.innerHTML = AD.head('content') +
        '<div class="ctabs" role="tablist">' + groups.map(([k, keys]) => {
          const n = keys.filter((x) => saved[x]).length;
          return '<button role="tab" class="' + (k === g[0] ? 'on' : '') + '" data-g="' + k + '">' + esc(t(k)) + (n ? ' · ' + n : '') + '</button>';
        }).join('') + '</div>' +
        '<div class="panel"><div class="panel-h"><h2>' + esc(t(g[0])) + '</h2><button class="abtn solid" id="ct-save">' + esc(t('ct_save')) + '</button></div>' +
        '<div class="panel-b" style="padding-top:0">' + rowsHTML(g[1]) + '</div>' +
        '<div class="panel-h" style="border-top:1px solid var(--line);border-bottom:0;justify-content:flex-end"><button class="abtn solid" id="ct-save2">' + esc(t('ct_save')) + '</button></div></div>';
      U.$$('[data-g]', el).forEach((b) => b.addEventListener('click', () => { group = b.dataset.g; draw(); }));
      ['#ct-save', '#ct-save2'].forEach((s) => U.$(s, el).addEventListener('click', (e) => saveGroup(e.currentTarget)));
      el.addEventListener('input', (e) => { if (e.target.matches('.ckey textarea')) e.target.classList.add('changed'); });
    };
    draw();
  }

  AD.register('content', { render });
})(window.FM = window.FM || {});
