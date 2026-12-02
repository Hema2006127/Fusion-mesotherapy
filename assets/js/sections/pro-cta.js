/* =================================================================
   sections/pro-cta.js — Home › 06 "for salons & clinics" call to action
   Texts: pro_eyebrow, pro_title, pro_cta · WhatsApp number: admin › Settings
================================================================= */
(function (FM) {
  'use strict';
  const esc = FM.utils.esc, h = FM.h;

  function render() {
    return '<section class="container cta">' +
      '<div><span class="eyebrow">' + esc(h.t('pro_eyebrow')) + '</span><span class="display">' + esc(h.t('pro_title')) + '</span></div>' +
      '<a href="' + h.waLink() + '" target="_blank" rel="noopener" class="btn btn-solid">' + FM.IC.wa + esc(h.t('pro_cta')) + '</a>' +
    '</section>';
  }

  FM.sections.proCta = { render };
})(window.FM = window.FM || {});
