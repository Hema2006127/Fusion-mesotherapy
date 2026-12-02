/* admin/sections/zones.js — delivery cities shown at checkout + their fees */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, AD = FM.admin, t = AD.t, f = AD.f;
  let rows = [];

  function edit(z) {
    const isNew = !z;
    z = z || { is_active: true, fee: 0, sort: rows.length + 1 };
    const body = '<div class="aform">' +
      f.input('code', t('f_code'), z.code, { attrs: { required: true, dir: 'ltr', pattern: '[a-z0-9-]+', readonly: !isNew }, help: t('f_code_h') }) +
      f.input('fee', t('f_fee'), z.fee, { attrs: { type: 'number', min: 0, step: 1, 'data-num': '', dir: 'ltr', required: true } }) +
      f.input('name_en', t('f_name_en'), z.name_en, { attrs: { required: true, dir: 'ltr' } }) +
      f.input('name_ar', t('f_name_ar'), z.name_ar, { attrs: { required: true, dir: 'rtl' } }) +
      f.input('sort', t('f_sort'), z.sort, { attrs: { type: 'number', 'data-num': '', dir: 'ltr' } }) +
      f.check('is_active', t('f_active'), z.is_active !== false) +
    '</div>';
    AD.modal(isNew ? t('add_zone') : AD.L(z, 'name'), body, {
      onSubmit: async (fm) => {
        const o = AD.read(fm);
        const missing = [['code', t('f_code')], ['name_en', t('f_name_en')], ['name_ar', t('f_name_ar')]].filter(([k]) => !o[k]).map(([, l]) => l.replace(' *', ''));
        if (missing.length) return AD.formError(fm, t('err_required', { x: missing.join('، ') }));
        if (!/^[a-z0-9-]+$/.test(o.code)) return AD.formError(fm, t('err_slug'));
        if (isNew && rows.some((r) => r.code === o.code)) return AD.formError(fm, 'duplicate code: ' + o.code);
        o.fee = Math.max(0, o.fee || 0); o.sort = o.sort || 0;
        await FM.db.save('delivery_zones', o);
        AD.closeModal(); AD.toast(t('saved')); AD.refresh();
      }
    });
  }

  async function render(el) {
    rows = await FM.db.list('delivery_zones');
    el.innerHTML = AD.head('zones') +
      '<div class="atools"><span class="spacer"></span><button class="abtn solid" id="z-new">' + FM.IC.plus + esc(t('add_zone')) + '</button></div>' +
      (rows.length ? '<div class="tbl-wrap"><table class="tbl" style="min-width:560px"><thead><tr><th>' + esc(t('c_name')) + '</th><th>' + esc(t('c_code')) + '</th><th>' + esc(t('c_fee')) + '</th><th>' + esc(t('c_active')) + '</th><th>' + esc(t('c_sort')) + '</th><th></th></tr></thead><tbody>' +
        rows.map((z) => '<tr>' +
          '<td><div class="name">' + esc(AD.L(z, 'name')) + '</div></td>' +
          '<td class="ltr">' + esc(z.code) + '</td>' +
          '<td class="num">' + esc(AD.money(z.fee)) + '</td>' +
          '<td>' + AD.sw('data-ztoggle="' + esc(z.code) + '"', z.is_active !== false, t('c_active')) + '</td>' +
          '<td class="num">' + esc(z.sort) + '</td>' +
          '<td class="acts"><button class="iconbtn" data-edit="' + esc(z.code) + '" aria-label="' + esc(t('edit')) + '">' + FM.IC.edit + '</button><button class="iconbtn" data-del="' + esc(z.code) + '" aria-label="' + esc(t('delete')) + '">' + FM.IC.trash + '</button></td>' +
        '</tr>').join('') + '</tbody></table></div>' : '<div class="tbl-wrap"><div class="empty-row">' + esc(t('no_rows')) + '</div></div>');
    U.$('#z-new').addEventListener('click', () => edit(null));
    el.addEventListener('click', async (e) => {
      const ed = e.target.closest('[data-edit]'); if (ed) return edit(rows.find((r) => r.code === ed.dataset.edit));
      const del = e.target.closest('[data-del]');
      if (del) {
        const z = rows.find((r) => r.code === del.dataset.del);
        if (!z || !confirm(t('confirm_delete', { x: AD.L(z, 'name') }))) return;
        try { await FM.db.remove('delivery_zones', z.code); AD.toast(t('deleted')); AD.refresh(); } catch (err) { AD.fail(err); }
      }
    });
    el.addEventListener('change', async (e) => {
      if (!e.target.matches('[data-ztoggle]')) return;
      const z = rows.find((r) => r.code === e.target.dataset.ztoggle);
      try { await FM.db.save('delivery_zones', Object.assign({}, z, { is_active: e.target.checked })); z.is_active = e.target.checked; AD.toast(t('saved')); }
      catch (err) { e.target.checked = !e.target.checked; AD.fail(err); }
    });
  }

  AD.register('zones', { render });
})(window.FM = window.FM || {});
