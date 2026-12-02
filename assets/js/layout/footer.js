/* =================================================================
   layout/footer.js — footer: brand, shop links, help, contact
   details (from admin Settings), newsletter (saved to Supabase)
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc, h = FM.h, S = FM.S;

  function render(route) {
    const el = document.getElementById('footer');
    if (route.name === 'checkout') { el.innerHTML = ''; return; }
    const wa = h.waLink();
    const st = S.settings || {};
    const contact = [
      st.phone ? '<a href="tel:' + esc(st.phone) + '">' + esc(st.phone) + '</a>' : '',
      st.email ? '<a href="mailto:' + esc(st.email) + '">' + esc(st.email) + '</a>' : '',
      st.instagram ? '<a href="' + esc(/^https?:/.test(st.instagram) ? st.instagram : 'https://instagram.com/' + st.instagram.replace(/^@/, '')) + '" target="_blank" rel="noopener">Instagram</a>' : ''
    ].filter(Boolean).join('');
    const helpLink = (k) => '<li><a href="' + wa + '" target="_blank" rel="noopener">' + esc(h.t(k)) + '</a></li>';

    el.innerHTML =
      '<footer class="ftr" id="contact">' +
        '<div class="container ftr-grid">' +
          '<div class="ftr-brand">' +
            '<a class="logo keep-ls" lang="en" href="#/"><span class="logo-a">FUSION</span><span class="logo-b">MESOTHERAPY</span></a>' +
            '<p>' + esc(h.t('ftr_tag')) + '</p>' +
            (contact ? '<div class="ftr-contact">' + contact + '</div>' : '') +
            '<a class="btn btn-line" href="' + wa + '" target="_blank" rel="noopener">' + FM.IC.wa + esc(h.t('pro_cta')) + '</a>' +
          '</div>' +
          '<div><h4 class="eyebrow">' + esc(h.t('ftr_shop')) + '</h4><ul>' +
            S.categories.map((c) => '<li><a href="#/collection?cat=' + esc(c.code) + '">' + esc(h.L(c, 'name')) + '</a></li>').join('') +
          '</ul></div>' +
          '<div><h4 class="eyebrow">' + esc(h.t('ftr_help')) + '</h4><ul>' +
            helpLink('help_delivery') + helpLink('help_returns') + helpLink('help_contact') + helpLink('help_pro') +
          '</ul></div>' +
          '<div><h4 class="eyebrow">' + esc(h.t('ftr_news')) + '</h4>' +
            '<p class="muted small" style="margin:0">' + esc(h.t('ftr_news_d')) + '</p>' +
            '<form class="news" data-form="news" novalidate><label class="sr" for="news-email">' + esc(h.t('email_ph')) + '</label>' +
              '<input id="news-email" type="email" name="email" autocomplete="email" placeholder="' + esc(h.t('email_ph')) + '" required>' +
              '<button type="submit">' + esc(h.t('subscribe')) + '</button></form>' +
            '<p class="small" data-news-msg style="margin:12px 0 0;min-height:1.5em" aria-live="polite"></p>' +
          '</div>' +
        '</div>' +
        '<div class="container ftr-bottom"><span>© ' + h.num(new Date().getFullYear()) + ' Fusion Mesotherapy. ' + esc(h.t('rights')) + '</span>' +
          '<span style="display:inline-flex;gap:20px;align-items:center"><span class="src-dot' + (S.source === 'supabase' ? ' live' : '') + '">' + esc(h.t(S.source === 'supabase' ? 'src_live' : 'src_demo')) + '</span>' +
          '<a href="admin.html">' + esc(h.t('admin_link')) + '</a></span></div>' +
      '</footer>';
  }

  FM.footer = { render };

  /* newsletter → subscribers table */
  FM.handlers.submit.push(async (e) => {
    if (e.target.dataset.form !== 'news') return;
    e.preventDefault();
    const input = e.target.querySelector('input');
    const msg = document.querySelector('[data-news-msg]');
    const email = input.value.trim().toLowerCase();
    if (!U.isEmail(email)) { msg.textContent = h.t('email_bad'); input.focus(); return; }
    try {
      const r = await FM.db.subscribe(email, S.lang);
      msg.textContent = h.t(r === 'exists' ? 'sub_exists' : 'subscribed');
      if (r === 'ok') input.value = '';
    } catch (err) { console.error(err); msg.textContent = h.t('err_order'); }
  });
})(window.FM = window.FM || {});
