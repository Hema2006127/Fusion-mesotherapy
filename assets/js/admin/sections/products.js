/* admin/sections/products.js — add / edit / delete products, sizes & prices,
   photo upload, packaging look (live preview), stock / featured / visible toggles */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, AD = FM.admin, t = AD.t, f = AD.f;
  let rows = [], cats = [], q = '', catFilter = '';

  const KIND_LABEL = { dropper: 'Dropper', pump: 'Pump', ampoule: 'Ampoule', tube: 'Tube', jar: 'Jar', cylinder: 'Cylinder' };
  const TONE_LABEL = { white: 'White', black: 'Black', graphite: 'Graphite', smoke: 'Smoke grey', glass: 'Clear glass' };

  function visible() {
    const s = q.trim().toLowerCase();
    return rows.filter((p) => (!catFilter || p.category === catFilter) && (!s || [p.name_en, p.name_ar, p.slug].join(' ').toLowerCase().includes(s)));
  }
  function table() {
    const list = visible();
    if (!list.length) return '<div class="tbl-wrap"><div class="empty-row">' + esc(t('no_rows')) + '</div></div>';
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>' + esc(t('c_image')) + '</th><th>' + esc(t('c_product')) + '</th><th>' + esc(t('c_category')) + '</th><th>' + esc(t('c_price')) + '</th>' +
      '<th>' + esc(t('c_stock')) + '</th><th>' + esc(t('c_featured')) + '</th><th>' + esc(t('c_active')) + '</th><th>' + esc(t('c_sort')) + '</th><th></th></tr></thead><tbody>' +
      list.map((p) => '<tr>' +
        '<td><div class="thumb">' + FM.visual(p, p.kind === 'jar' ? .3 : .16, { reflect: false }) + '</div></td>' +
        '<td><div class="name">' + esc(AD.lang === 'ar' ? p.name_ar : p.name_en) + '</div><div class="muted small">' + esc(AD.lang === 'ar' ? p.name_en : p.name_ar) + ' · <span class="ltr">/' + esc(p.slug) + '</span></div></td>' +
        '<td>' + esc(AD.L(cats.find((c) => c.code === p.category), 'name') || p.category) + '</td>' +
        '<td class="num">' + p.sizes.map((s) => esc(AD.money(s.price))).join('<br>') + '</td>' +
        '<td>' + AD.sw('data-toggle="in_stock" data-id="' + esc(p.id) + '"', p.in_stock !== false, t('c_stock')) + '</td>' +
        '<td>' + AD.sw('data-toggle="is_featured" data-id="' + esc(p.id) + '"', !!p.is_featured, t('c_featured')) + '</td>' +
        '<td>' + AD.sw('data-toggle="is_active" data-id="' + esc(p.id) + '"', p.is_active !== false, t('c_active')) + '</td>' +
        '<td class="num">' + esc(p.sort) + '</td>' +
        '<td class="acts"><button class="iconbtn" data-edit="' + esc(p.id) + '" aria-label="' + esc(t('edit')) + '">' + FM.IC.edit + '</button>' +
          '<button class="iconbtn" data-del="' + esc(p.id) + '" aria-label="' + esc(t('delete')) + '">' + FM.IC.trash + '</button></td>' +
      '</tr>').join('') + '</tbody></table></div>';
  }

  /* ---------- editor ---------- */
  function sizeRow(s) {
    return '<div class="size-row" data-size>' +
      '<input placeholder="' + esc(t('f_size_en')) + '" value="' + esc(s.en || '') + '" data-k="en" dir="ltr" aria-label="' + esc(t('f_size_en')) + '">' +
      '<input placeholder="' + esc(t('f_size_ar')) + '" value="' + esc(s.ar || '') + '" data-k="ar" dir="rtl" aria-label="' + esc(t('f_size_ar')) + '">' +
      '<input placeholder="' + esc(t('f_size_price')) + '" value="' + esc(s.price == null ? '' : s.price) + '" data-k="price" type="number" min="0" step="1" dir="ltr" aria-label="' + esc(t('f_size_price')) + '">' +
      '<button type="button" class="iconbtn" data-size-del aria-label="' + esc(t('remove')) + '">' + FM.IC.x + '</button></div>';
  }
  function readSizes(form) {
    return U.$$('[data-size]', form).map((r) => ({
      en: U.$('[data-k="en"]', r).value.trim(), ar: U.$('[data-k="ar"]', r).value.trim(), price: U.$('[data-k="price"]', r).value
    })).filter((s) => s.en || s.ar || s.price !== '').map((s) => ({ en: s.en, ar: s.ar || s.en, price: Number(s.price) || 0 }));
  }

  function edit(p) {
    const isNew = !p;
    p = p || { kind: 'dropper', tone: 'white', height: 340, in_stock: true, is_active: true, is_featured: false, professional: false, sort: (rows.length ? Math.max(...rows.map((r) => r.sort || 0)) + 1 : 1), sizes: [{ en: '', ar: '', price: '' }], category: (cats[0] || {}).code };
    const ltr = { dir: 'ltr' }, rtl = { dir: 'rtl' };
    const form =
      '<div class="editor"><div class="aform">' +
        f.section(t('f_basics')) +
        f.input('name_en', t('f_name_en'), p.name_en, { attrs: Object.assign({ required: true }, ltr) }) +
        f.input('name_ar', t('f_name_ar'), p.name_ar, { attrs: Object.assign({ required: true }, rtl) }) +
        f.input('slug', t('f_slug'), p.slug, { attrs: Object.assign({ required: true, pattern: '[a-z0-9-]+' }, ltr), help: t('f_slug_h') }) +
        f.select('category', t('f_category'), p.category, cats.map((c) => ({ value: c.code, label: AD.L(c, 'name') }))) +
        f.section(t('f_sizes')) +
        '<div class="af full"><div class="sizes-ed" id="sizes">' + p.sizes.map(sizeRow).join('') + '</div>' +
          '<button type="button" class="abtn ghost sm" id="size-add" style="align-self:flex-start;margin-top:6px">' + FM.IC.plus + esc(t('add_size')) + '</button></div>' +
        f.section(t('f_texts')) +
        f.textarea('description_en', t('f_desc_en'), p.description_en, { attrs: ltr }) +
        f.textarea('description_ar', t('f_desc_ar'), p.description_ar, { attrs: rtl }) +
        f.textarea('details_en', t('f_details_en'), p.details_en, { attrs: ltr }) +
        f.textarea('details_ar', t('f_details_ar'), p.details_ar, { attrs: rtl }) +
        f.textarea('how_to_use_en', t('f_use_en'), p.how_to_use_en, { attrs: ltr }) +
        f.textarea('how_to_use_ar', t('f_use_ar'), p.how_to_use_ar, { attrs: rtl }) +
        f.textarea('ingredients_en', t('f_ingr_en'), p.ingredients_en, { attrs: ltr }) +
        f.textarea('ingredients_ar', t('f_ingr_ar'), p.ingredients_ar, { attrs: rtl }) +
        f.input('badge_en', t('f_badge_en'), p.badge_en, { attrs: ltr }) +
        f.input('badge_ar', t('f_badge_ar'), p.badge_ar, { attrs: rtl }) +
        f.section(t('f_look')) +
        f.image('image_url', t('f_image'), p.image_url, t('f_image_h')) +
        f.select('kind', t('f_kind'), p.kind, FM.BOTTLE.KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] || k }))) +
        f.select('tone', t('f_tone'), p.tone, FM.BOTTLE.TONES.map((k) => ({ value: k, label: TONE_LABEL[k] || k }))) +
        f.input('height', t('f_height'), p.height, { attrs: { type: 'number', min: 80, max: 600, step: 10, 'data-num': '', dir: 'ltr' } }) +
        f.input('sort', t('f_sort'), p.sort, { attrs: { type: 'number', step: 1, 'data-num': '', dir: 'ltr' } }) +
        f.section(t('f_flags')) +
        f.check('is_active', t('f_active'), p.is_active !== false) +
        f.check('in_stock', t('f_in_stock'), p.in_stock !== false) +
        f.check('is_featured', t('f_featured'), !!p.is_featured) +
        f.check('professional', t('f_professional'), !!p.professional) +
      '</div><div class="preview" id="pv"></div></div>';

    const d = AD.modal(isNew ? t('add_product') : (AD.lang === 'ar' ? p.name_ar : p.name_en), form, {
      wide: true,
      onSubmit: async (fm) => {
        const o = AD.read(fm);
        const missing = [['name_en', t('f_name_en')], ['name_ar', t('f_name_ar')], ['slug', t('f_slug')], ['category', t('f_category')]].filter(([k]) => !o[k]).map(([, l]) => l.replace(' *', ''));
        if (missing.length) return AD.formError(fm, t('err_required', { x: missing.join('، ') }));
        if (!/^[a-z0-9-]+$/.test(o.slug)) return AD.formError(fm, t('err_slug'));
        const sizes = readSizes(fm);
        if (!sizes.length) return AD.formError(fm, t('err_sizes'));
        const row = Object.assign({}, o, { sizes, image_url: o.image_url || null, height: o.height || 320, sort: o.sort || 0 });
        ['badge_en', 'badge_ar', 'details_en', 'details_ar', 'how_to_use_en', 'how_to_use_ar', 'ingredients_en', 'ingredients_ar', 'description_en', 'description_ar'].forEach((k) => { if (!row[k]) row[k] = null; });
        if (!isNew) row.id = p.id;
        await FM.db.save('products', row);
        AD.closeModal(); AD.toast(t('saved')); AD.refresh();
      }
    });

    const fm = U.$('form', d);
    const pv = U.$('#pv', d);
    const preview = () => {
      const o = AD.read(fm);
      const sz = readSizes(fm)[0];
      const prod = { kind: o.kind, tone: o.tone, height: Number(o.height) || 320, name_en: o.name_en || 'Product', image_url: o.image_url };
      const scale = Math.min(1, 300 / (prod.kind === 'jar' ? prod.height * 1.6 : prod.height));
      pv.innerHTML = FM.visual(prod, scale) + '<div class="cap">' + esc(AD.lang === 'ar' ? (o.name_ar || o.name_en) : (o.name_en || o.name_ar)) + '</div>' +
        (sz ? '<div class="muted">' + esc(AD.money(sz.price)) + ' · ' + esc(AD.lang === 'ar' ? sz.ar : sz.en) + '</div>' : '');
    };
    fm.addEventListener('input', (e) => {
      if (isNew && e.target.name === 'name_en') { const s = U.$('[name="slug"]', fm); if (!s.dataset.touched) s.value = U.slugify(e.target.value); }
      if (e.target.name === 'slug') e.target.dataset.touched = '1';
      preview();
    });
    fm.addEventListener('change', preview);
    U.$('#size-add', d).addEventListener('click', () => { U.$('#sizes', d).insertAdjacentHTML('beforeend', sizeRow({})); });
    U.$('#sizes', d).addEventListener('click', (e) => { const b = e.target.closest('[data-size-del]'); if (b && U.$$('[data-size]', d).length > 1) { b.closest('[data-size]').remove(); preview(); } });
    AD.bindImages(d, 'products', preview);
    preview();
  }

  async function toggle(input) {
    const p = rows.find((r) => String(r.id) === input.dataset.id); if (!p) return;
    try {
      p[input.dataset.toggle] = input.checked;
      await FM.db.save('products', { id: p.id, slug: p.slug, name_en: p.name_en, name_ar: p.name_ar, category: p.category, sizes: p.sizes, [input.dataset.toggle]: input.checked });
      AD.toast(t('saved'));
    } catch (err) { input.checked = !input.checked; AD.fail(err); }
  }

  async function render(el) {
    [rows, cats] = await Promise.all([FM.db.list('products'), FM.db.list('categories')]);
    el.innerHTML = AD.head('products') +
      '<div class="atools"><input type="search" id="p-q" placeholder="' + esc(t('search')) + '" value="' + esc(q) + '">' +
        '<select id="p-cat"><option value="">' + esc(t('all')) + '</option>' + cats.map((c) => '<option value="' + esc(c.code) + '"' + (catFilter === c.code ? ' selected' : '') + '>' + esc(AD.L(c, 'name')) + ' (' + rows.filter((p) => p.category === c.code).length + ')</option>').join('') + '</select>' +
        '<span class="spacer"></span><button class="abtn solid" id="p-new">' + FM.IC.plus + esc(t('add_product')) + '</button></div>' +
      '<div id="p-table">' + table() + '</div>';
    const redraw = () => { U.$('#p-table').innerHTML = table(); };
    U.$('#p-q').addEventListener('input', (e) => { q = e.target.value; redraw(); });
    U.$('#p-cat').addEventListener('change', (e) => { catFilter = e.target.value; redraw(); });
    U.$('#p-new').addEventListener('click', () => edit(null));
    el.addEventListener('click', async (e) => {
      const ed = e.target.closest('[data-edit]'); if (ed) return edit(rows.find((r) => String(r.id) === ed.dataset.edit));
      const del = e.target.closest('[data-del]');
      if (del) {
        const p = rows.find((r) => String(r.id) === del.dataset.del);
        if (!p || !confirm(t('confirm_delete', { x: AD.lang === 'ar' ? p.name_ar : p.name_en }))) return;
        try { await FM.db.remove('products', p.id); AD.toast(t('deleted')); AD.refresh(); } catch (err) { AD.fail(err); }
      }
    });
    el.addEventListener('change', (e) => { if (e.target.matches('[data-toggle]')) toggle(e.target); });
    if (AD.pendingNew === 'product') { AD.pendingNew = null; edit(null); }
  }

  AD.register('products', { render, count: async () => (await FM.db.list('products')).length });
})(window.FM = window.FM || {});
