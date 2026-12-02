/* components/toast.js — small notification at the bottom of the screen */
(function (FM) {
  'use strict';
  let timer = 0;
  FM.toast = function (html, href, linkText) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.innerHTML = '<span>' + html + '</span>' + (href ? '<a href="' + href + '">' + FM.utils.esc(linkText) + '</a>' : '');
    el.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('show'), 3200);
  };
})(window.FM = window.FM || {});
