/* admin/sections/settings.js — contact details (WhatsApp, phone, email, Instagram) + data status */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, AD = FM.admin, t = AD.t, f = AD.f;
  const KEYS = ['whatsapp', 'phone', 'email', 'instagram'];

  async function render(el) {
    const rows = await FM.db.list('settings');
    const v = {}; rows.forEach((r) => { v[r.key] = r.value; });
    const cfg = window.FUSION_CONFIG || {};
    el.innerHTML = AD.head('settings') +
      '<div class="panel"><form class="panel-b aform" id="set-form" novalidate>' +
        f.input('whatsapp', t('set_whatsapp'), v.whatsapp || cfg.WHATSAPP || '', { full: true, attrs: { dir: 'ltr', inputmode: 'tel' }, help: t('set_whatsapp_h') }) +
        f.input('phone', t('set_phone'), v.phone, { attrs: { dir: 'ltr', type: 'tel' } }) +
        f.input('email', t('set_email'), v.email, { attrs: { dir: 'ltr', type: 'email' } }) +
        f.input('instagram', t('set_instagram'), v.instagram, { full: true, attrs: { dir: 'ltr' } }) +
        '<div class="af full"><button class="abtn solid" type="submit" style="align-self:flex-start">' + esc(t('save')) + '</button></div>' +
      '</form></div>' +
      '<div class="panel"><div class="panel-h"><h2>' + esc(t('set_data')) + '</h2><span class="mode">' + esc(FM.db.mode === 'supabase' ? t('mode_live') : t('mode_demo')) + '</span></div><div class="panel-b">' +
        '<p style="margin:0 0 14px" class="ltr">' + esc(FM.db.mode === 'supabase' ? t('set_data_live', { x: cfg.SUPABASE_URL }) : t('set_data_demo')) + '</p>' +
        (FM.db.mode === 'local' ? '<button class="abtn ghost danger" id="reset-demo">' + esc(t('reset_demo')) + '</button>' : '') +
      '</div></div>';

    U.$('#set-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const o = AD.read(e.target);
      o.whatsapp = U.toLatinDigits(o.whatsapp).replace(/\D/g, '');
      try {
        for (const k of KEYS) { if ((v[k] || '') !== (o[k] || '')) await FM.db.save('settings', { key: k, value: o[k] || '' }); }
        AD.toast(t('saved')); AD.refresh();
      } catch (err) { AD.fail(err); }
    });
    const rb = U.$('#reset-demo');
    if (rb) rb.addEventListener('click', () => { if (confirm(t('reset_confirm'))) { FM.db.resetDemo(); AD.toast(t('reset_done')); AD.refresh(); AD.updateCounts(); } });
  }

  AD.register('settings', { render });
})(window.FM = window.FM || {});
