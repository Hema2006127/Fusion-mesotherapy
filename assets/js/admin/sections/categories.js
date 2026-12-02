/* admin/sections/categories.js — add / edit / delete product categories */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, AD = FM.admin, t = AD.t, f = AD.f;
  let rows = [], products = [];

  function edit(c) {
    const isNew = !c;
    c = c || { sort: rows.length + 1 };
    const body = '<div class="aform">' +
      f.input('code', t('f_code'), c.code, { attrs: { required: true, dir: 'ltr', pattern: '[a-z0-9-]+', readonly: !isNew }, help: t('f_code_h') }) +
      f.input('sort', t('f_sort'), c.sort, { attrs: { type: 'number', 'data-num': '', dir: 'ltr' } }) +
      f.input('name_en', t('f_name_en'), c.name_en, { attrs: { required: true, dir: 'ltr' } }) +
      f.input('name_ar', t('f_name_ar'), c.name_ar, { attrs: { required: true, dir: 'rtl' } }) +
      f.textarea('desc_en', t('f_cat_desc_en'), c.desc_en, { attrs: { dir: 'ltr' } }) +
      f.textarea('desc_ar', t('f_cat_desc_ar'), c.desc_ar, { attrs: { dir: 'rtl' } }) +
      f.image('image_url', t('f_cat_image'), c.image_url) +
    '</div>';
    const d = AD.modal(isNew ? t('add_category') : AD.L(c, 'name'), body, {
      onSubmit: async (fm) => {
        const o = AD.read(fm);
        const missing = [['code', t('f_code')], ['name_en', t('f_name_en')], ['name_ar', t('f_name_ar')]].filter(([k]) => !o[k]).map(([, l]) => l.replace(' *', ''));
        if (missing.length) return AD.formError(fm, t('err_required', { x: missing.join('، ') }));
        if (!/^[a-z0-9-]+$/.test(o.code)) return AD.formError(fm, t('err_slug'));
        if (isNew && rows.some((r) => r.code === o.code)) return AD.formError(fm, 'duplicate code: ' + o.code);
        o.image_url = o.image_url || null; o.sort = o.sort || 0;
        await FM.db.save('categories', o);
        AD.closeModal(); AD.toast(t('saved')); AD.refresh();
      }
    });
    AD.bindImages(d, 'categories');
  }

  async function render(el) {
    [rows, products] = await Promise.all([FM.db.list('categories'), FM.db.list('products')]);
    el.innerHTML = AD.head('categories') +
      '<div class="atools"><span class="spacer"></span><button class="abtn solid" id="c-new">' + FM.IC.plus + esc(t('add_category')) + '</button></div>' +
      (rows.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>' + esc(t('c_image')) + '</th><th>' + esc(t('c_name')) + '</th><th>' + esc(t('c_code')) + '</th><th>' + esc(t('c_products')) + '</th><th>' + esc(t('c_sort')) + '</th><th></th></tr></thead><tbody>' +
        rows.map((c) => '<tr>' +
          '<td>' + (c.image_url ? '<div class="thumb wide" style="background-image:url(\'' + esc(c.image_url) + '\')"></div>' : '<span class="pill dim">' + esc(t('no_image')) + '</span>') + '</td>' +
          '<td><div class="name">' + esc(AD.L(c, 'name')) + '</div><div class="muted small">' + esc(AD.L(c, 'desc')) + '</div></td>' +
          '<td class="ltr">' + esc(c.code) + '</td>' +
          '<td class="num">' + products.filter((p) => p.category === c.code).length + '</td>' +
          '<td class="num">' + esc(c.sort) + '</td>' +
          '<td class="acts"><button class="iconbtn" data-edit="' + esc(c.code) + '" aria-label="' + esc(t('edit')) + '">' + FM.IC.edit + '</button><button class="iconbtn" data-del="' + esc(c.code) + '" aria-label="' + esc(t('delete')) + '">' + FM.IC.trash + '</button></td>' +
        '</tr>').join('') + '</tbody></table></div>' : '<div class="tbl-wrap"><div class="empty-row">' + esc(t('no_rows')) + '</div></div>');
    U.$('#c-new').addEventListener('click', () => edit(null));
    el.addEventListener('click', async (e) => {
      const ed = e.target.closest('[data-edit]'); if (ed) return edit(rows.find((r) => r.code === ed.dataset.edit));
      const del = e.target.closest('[data-del]');
      if (del) {
        const c = rows.find((r) => r.code === del.dataset.del);
        if (!c || !confirm(t('confirm_delete', { x: AD.L(c, 'name') }))) return;
        try { await FM.db.remove('categories', c.code); AD.toast(t('deleted')); AD.refresh(); } catch (err) { AD.fail(err); }
      }
    });
  }

  AD.register('categories', { render });
})(window.FM = window.FM || {});
