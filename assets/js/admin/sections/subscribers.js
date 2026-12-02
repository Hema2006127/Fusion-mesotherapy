/* admin/sections/subscribers.js — newsletter emails: list, delete, export */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, AD = FM.admin, t = AD.t;
  let rows = [];

  async function render(el) {
    rows = await FM.db.list('subscribers');
    el.innerHTML = AD.head('subscribers') +
      '<div class="atools"><span class="muted">' + rows.length + '</span><span class="spacer"></span><button class="abtn ghost" id="s-csv"' + (rows.length ? '' : ' disabled') + '>' + esc(t('export_csv')) + '</button></div>' +
      (rows.length ? '<div class="tbl-wrap"><table class="tbl" style="min-width:520px"><thead><tr><th>' + esc(t('c_email')) + '</th><th>' + esc(t('c_lang')) + '</th><th>' + esc(t('c_date')) + '</th><th></th></tr></thead><tbody>' +
        rows.map((s) => '<tr><td class="ltr"><a href="mailto:' + esc(s.email) + '">' + esc(s.email) + '</a></td><td>' + esc(s.lang === 'en' ? 'English' : 'العربية') + '</td><td class="num">' + esc(AD.date(s.created_at)) + '</td>' +
          '<td class="acts"><button class="iconbtn" data-del="' + esc(s.id) + '" aria-label="' + esc(t('delete')) + '">' + FM.IC.trash + '</button></td></tr>').join('') +
      '</tbody></table></div>' : '<div class="tbl-wrap"><div class="empty-row">' + esc(t('no_rows')) + '</div></div>');
    U.$('#s-csv').addEventListener('click', () => AD.csv('subscribers.csv', [['email', 'lang', 'created_at']].concat(rows.map((s) => [s.email, s.lang, s.created_at]))));
    el.addEventListener('click', async (e) => {
      const del = e.target.closest('[data-del]'); if (!del) return;
      const s = rows.find((r) => String(r.id) === del.dataset.del);
      if (!s || !confirm(t('confirm_delete', { x: s.email }))) return;
      try { await FM.db.remove('subscribers', s.id); AD.toast(t('deleted')); AD.refresh(); } catch (err) { AD.fail(err); }
    });
  }

  AD.register('subscribers', { render, count: async () => (await FM.db.list('subscribers')).length });
})(window.FM = window.FM || {});
