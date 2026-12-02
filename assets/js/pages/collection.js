/* =================================================================
   pages/collection.js — Collection: category tabs, search, filters,
   sort, 3/4-column grid, quick view
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, h = FM.h, S = FM.S;

  function filtered() {
    const c = S.coll, q = c.q.trim().toLowerCase();
    const list = S.products.filter((p) =>
      (c.cat === 'all' || p.category === c.cat) &&
      (!c.pro || p.professional) &&
      (!c.stock || p.in_stock !== false) &&
      (!q || [p.name_en, p.name_ar, p.description_en, p.description_ar, h.catName(p.category)].join(' ').toLowerCase().includes(q)));
    if (c.sort === 'low') list.sort((a, b) => h.priceOf(a, 0) - h.priceOf(b, 0));
    else if (c.sort === 'high') list.sort((a, b) => h.priceOf(b, 0) - h.priceOf(a, 0));
    else if (c.sort === 'new') list.sort((a, b) => (new Date(b.created_at || 0) - new Date(a.created_at || 0)) || (b.sort - a.sort));
    else list.sort((a, b) => (Number(!!b.is_featured) - Number(!!a.is_featured)) || (a.sort - b.sort));
    return list;
  }
  function gridHTML() {
    const list = filtered();
    return list.length ? list.map(FM.card).join('') :
      '<div class="empty"><span class="display">' + esc(h.t('no_results')) + '</span><button class="btn btn-line" data-act="clear-filters">' + esc(h.t('clear_filters')) + '</button></div>';
  }
  function refresh() {
    const g = U.$('#grid'); if (!g) return;
    g.className = 'pgrid cols-' + S.coll.cols;
    g.innerHTML = gridHTML();
    const n = U.$('#count'); if (n) n.textContent = h.t('n_products', { n: h.num(filtered().length) });
    U.$$('.tab').forEach((b) => { const on = b.dataset.cat === S.coll.cat; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    U.$$('.chip').forEach((b) => { const on = !!S.coll[b.dataset.flag]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    U.$$('.grid-tg button').forEach((b) => b.classList.toggle('on', Number(b.dataset.cols) === S.coll.cols));
  }

  function render(route) {
    if (!route.same) S.coll.cat = route.cat && S.categories.some((c) => c.code === route.cat) ? route.cat : 'all';
    const c = S.coll;
    const count = (code) => S.products.filter((p) => code === 'all' || p.category === code).length;
    const tabs = [{ code: 'all', label: h.t('all') }].concat(S.categories.map((x) => ({ code: x.code, label: h.L(x, 'name') })));
    return '<section class="container page-top">' +
      '<div class="crumbs"><a href="#/">' + esc(h.t('crumbs_home')) + '</a><span>/</span><span>' + esc(h.t('nav_collection')) + '</span></div>' +
      '<div class="coll-head"><h1 class="display page-title">' + h.tr('coll_title') + '</h1><p class="lead">' + esc(h.t('coll_lead')) + '</p></div>' +
      '<div class="tabs" role="tablist">' + tabs.map((x) =>
        '<button class="tab' + (c.cat === x.code ? ' on' : '') + '" role="tab" aria-selected="' + (c.cat === x.code) + '" data-act="cat" data-cat="' + esc(x.code) + '">' + esc(x.label) + '<sup>' + h.num(count(x.code)) + '</sup></button>').join('') + '</div>' +
      '<div class="toolbar">' +
        '<label class="search">' + FM.IC.search + '<span class="sr">' + esc(h.t('search_ph')) + '</span><input type="search" id="q" value="' + esc(c.q) + '" placeholder="' + esc(h.t('search_ph')) + '"></label>' +
        '<button class="chip' + (c.pro ? ' on' : '') + '" data-act="flag" data-flag="pro" aria-pressed="' + c.pro + '">' + esc(h.t('f_pro')) + '</button>' +
        '<button class="chip' + (c.stock ? ' on' : '') + '" data-act="flag" data-flag="stock" aria-pressed="' + c.stock + '">' + esc(h.t('f_stock')) + '</button>' +
        '<span class="spacer"></span>' +
        '<span class="small muted" id="count">' + esc(h.t('n_products', { n: h.num(filtered().length) })) + '</span>' +
        '<label><span class="sr">' + esc(h.t('sort')) + '</span><select class="sel" id="sort">' +
          ['featured', 'new', 'low', 'high'].map((k) => '<option value="' + k + '"' + (c.sort === k ? ' selected' : '') + '>' + esc(h.t('s_' + k)) + '</option>').join('') +
        '</select></label>' +
        '<div class="grid-tg" role="group" aria-label="Grid"><button data-act="cols" data-cols="3" class="' + (c.cols === 3 ? 'on' : '') + '" aria-label="3">III</button><button data-act="cols" data-cols="4" class="' + (c.cols === 4 ? 'on' : '') + '" aria-label="4">IIII</button></div>' +
      '</div>' +
      '<div id="grid" class="pgrid cols-' + c.cols + '">' + gridHTML() + '</div>' +
    '</section>';
  }

  FM.pages.collection = { render };

  FM.actions.cat = (el) => {
    S.coll.cat = el.dataset.cat;
    history.replaceState(null, '', S.coll.cat === 'all' ? '#/collection' : '#/collection?cat=' + S.coll.cat);
    FM.router.remember();
    refresh();
  };
  FM.actions.flag = (el) => { S.coll[el.dataset.flag] = !S.coll[el.dataset.flag]; refresh(); };
  FM.actions.cols = (el) => { S.coll.cols = Number(el.dataset.cols); refresh(); };
  FM.actions['clear-filters'] = () => {
    Object.assign(S.coll, { cat: 'all', q: '', pro: false, stock: false });
    const q = U.$('#q'); if (q) q.value = '';
    refresh();
  };
  FM.handlers.input.push((e) => { if (e.target.id === 'q') { S.coll.q = e.target.value; refresh(); } });
  FM.handlers.change.push((e) => { if (e.target.id === 'sort') { S.coll.sort = e.target.value; refresh(); } });
})(window.FM = window.FM || {});
