/* =================================================================
   admin/ui.js — admin helpers: text, toast, modal, form fields,
   image upload widget, switches, CSV
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils, esc = U.esc;
  const AD = FM.admin = FM.admin || { sections: {}, order: [] };

  AD.lang = U.store.get('fm.lang', (window.FUSION_CONFIG || {}).DEFAULT_LANG === 'en' ? 'en' : 'ar');
  AD.t = function (key, vars) {
    const D = window.ADMIN_I18N;
    let s = (D[AD.lang] && D[AD.lang][key]) || D.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  };
  const t = AD.t;
  AD.money = (n) => new Intl.NumberFormat(AD.lang === 'ar' ? 'ar-EG' : 'en-EG', { style: 'currency', currency: (window.FUSION_CONFIG || {}).CURRENCY || 'EGP', maximumFractionDigits: 0 }).format(Number(n) || 0);
  AD.date = (iso) => { try { return new Intl.DateTimeFormat(AD.lang === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso)); } catch (e) { return iso || ''; } };
  AD.L = (row, f) => (row ? (row[f + '_' + AD.lang] || row[f + '_en'] || '') : '');

  /* ---------- toast ---------- */
  let tt = 0;
  AD.toast = function (msg, isErr) {
    const el = U.$('#atoast');
    el.textContent = msg; el.className = 'atoast show' + (isErr ? ' err' : '');
    clearTimeout(tt); tt = setTimeout(() => { el.className = 'atoast' + (isErr ? ' err' : ''); }, isErr ? 6000 : 2400);
  };
  /* turn common Supabase setup errors into a clear instruction */
  AD.errText = function (err) {
    const m = (err && (err.message || err.error_description)) || String(err);
    if ((err && err.code === '42501') || /permission denied for (table|schema|sequence)/i.test(m)) return t('no_grants');
    if ((err && (err.code === 'PGRST202' || err.code === 'PGRST205' || err.code === '42P01')) || /could not find the (function|table)|does not exist/i.test(m)) return t('no_schema');
    return m;
  };
  AD.fail = function (err) {
    console.error(err);
    AD.toast(AD.errText(err), true);
  };

  /* ---------- modal ---------- */
  AD.modal = function (title, body, opts) {
    opts = opts || {};
    const d = U.$('#amodal');
    d.className = 'amodal' + (opts.wide ? ' wide' : '');
    d.innerHTML = '<form method="dialog" class="amodal-form" novalidate>' +
      '<div class="amodal-h"><h3>' + esc(title) + '</h3><button type="button" class="iconbtn" data-close aria-label="' + esc(t('close')) + '">' + FM.IC.x + '</button></div>' +
      '<div class="amodal-b">' + body + '</div>' +
      (opts.footer === false ? '' : '<div class="amodal-f">' + (opts.footer || '<button type="button" class="abtn ghost" data-close>' + esc(t('cancel')) + '</button><button type="submit" class="abtn solid">' + esc(t('save')) + '</button>') + '</div>') +
    '</form>';
    U.$$('[data-close]', d).forEach((b) => b.addEventListener('click', () => AD.closeModal()));
    if (opts.onSubmit) {
      U.$('form', d).addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = U.$('button[type="submit"]', d);
        if (btn) btn.disabled = true;
        try { await opts.onSubmit(U.$('form', d)); } catch (err) { AD.fail(err); }
        if (btn) btn.disabled = false;
      });
    }
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    return d;
  };
  AD.closeModal = () => { const d = U.$('#amodal'); if (d.open) d.close(); };

  /* ---------- form fields ---------- */
  const attrs = (o) => Object.keys(o || {}).filter((k) => o[k] !== false && o[k] != null).map((k) => o[k] === true ? k : k + '="' + esc(o[k]) + '"').join(' ');
  AD.f = {
    input(name, label, value, o) {
      o = o || {};
      return '<div class="af' + (o.full ? ' full' : '') + '"><label for="af-' + name + '">' + esc(label) + '</label>' +
        '<input id="af-' + name + '" name="' + name + '" value="' + esc(value == null ? '' : value) + '" ' + attrs(Object.assign({ type: 'text' }, o.attrs)) + '>' +
        (o.help ? '<small>' + esc(o.help) + '</small>' : '') + '</div>';
    },
    textarea(name, label, value, o) {
      o = o || {};
      return '<div class="af' + (o.full ? ' full' : '') + '"><label for="af-' + name + '">' + esc(label) + '</label>' +
        '<textarea id="af-' + name + '" name="' + name + '" ' + attrs(o.attrs) + '>' + esc(value || '') + '</textarea></div>';
    },
    select(name, label, value, options, o) {
      o = o || {};
      return '<div class="af' + (o.full ? ' full' : '') + '"><label for="af-' + name + '">' + esc(label) + '</label>' +
        '<select id="af-' + name + '" name="' + name + '" ' + attrs(o.attrs) + '>' +
        options.map((op) => '<option value="' + esc(op.value) + '"' + (String(op.value) === String(value) ? ' selected' : '') + '>' + esc(op.label) + '</option>').join('') +
        '</select></div>';
    },
    check(name, label, checked) {
      return '<div class="af af-check"><label class="sw"><input type="checkbox" name="' + name + '" id="af-' + name + '"' + (checked ? ' checked' : '') + '><span></span></label><label for="af-' + name + '">' + esc(label) + '</label></div>';
    },
    section(title) { return '<div class="af-sec">' + esc(title) + '</div>'; },
    image(name, label, url, help) {
      return '<div class="af full" data-img="' + name + '"><span class="af-label">' + esc(label) + '</span>' +
        '<div class="img-ed"><div class="prev' + (url ? '' : ' empty') + '" style="' + (url ? 'background-image:url(\'' + esc(url) + '\')' : '') + '">' + (url ? '' : esc(t('no_image'))) + '</div>' +
        '<input type="hidden" name="' + name + '" value="' + esc(url || '') + '">' +
        '<label class="abtn ghost sm">' + FM.IC.upload + '<span>' + esc(t('upload')) + '</span><input type="file" accept="image/*"></label>' +
        '<button type="button" class="abtn ghost sm" data-img-clear>' + esc(t('remove')) + '</button></div>' +
        (help ? '<small>' + esc(help) + '</small>' : '') + '</div>';
    }
  };

  /* wire up image widgets inside a container (upload → URL in hidden input) */
  AD.bindImages = function (root, folder, onChange) {
    U.$$('[data-img]', root).forEach((box) => {
      const hidden = U.$('input[type="hidden"]', box), prev = U.$('.prev', box), file = U.$('input[type="file"]', box);
      const lbl = U.$('label.abtn span', box);
      const set = (url) => {
        hidden.value = url || '';
        prev.className = 'prev' + (url ? '' : ' empty');
        prev.style.backgroundImage = url ? 'url("' + url.replace(/"/g, '%22') + '")' : '';
        prev.textContent = url ? '' : t('no_image');
        if (onChange) onChange();
      };
      file.addEventListener('change', async () => {
        if (!file.files[0]) return;
        lbl.textContent = t('uploading');
        try { set(await FM.db.upload(file.files[0], folder)); } catch (err) { AD.fail(err); }
        lbl.textContent = t('upload'); file.value = '';
      });
      U.$('[data-img-clear]', box).addEventListener('click', () => set(''));
    });
  };

  /* form → plain object (checkboxes → booleans, data-num → numbers) */
  AD.read = function (form) {
    const o = {};
    U.$$('input, select, textarea', form).forEach((el) => {
      if (!el.name || el.type === 'file' || el.closest('[data-skip]')) return;
      if (el.type === 'checkbox') o[el.name] = el.checked;
      else if (el.dataset.num !== undefined) o[el.name] = el.value === '' ? null : Number(el.value);
      else o[el.name] = el.value.trim();
    });
    return o;
  };
  AD.formError = function (form, msg) {
    let box = U.$('.af-err', form);
    if (!box) { box = document.createElement('div'); box.className = 'af-err'; box.setAttribute('role', 'alert'); U.$('.amodal-b', form).prepend(box); }
    box.textContent = msg; box.classList.add('show');
    U.$('#amodal').scrollTop = 0;
  };

  AD.sw = (attrsStr, checked, label) => '<label class="sw" title="' + esc(label || '') + '"><input type="checkbox" ' + attrsStr + (checked ? ' checked' : '') + ' aria-label="' + esc(label || '') + '"><span></span></label>';

  AD.csv = function (filename, rows) {
    const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const text = '﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  AD.head = (key) => '<div class="ad-top"><div><h1 class="display">' + esc(t('nav_' + key)) + '</h1><p>' + esc(t('d_' + key)) + '</p></div><div class="btn-row" id="ad-top-acts"></div></div>';
  AD.register = function (id, def) { AD.sections[id] = def; if (!AD.order.includes(id)) AD.order.push(id); };
})(window.FM = window.FM || {});
