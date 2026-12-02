/* =================================================================
   pages/home.js — Home page = the sections below, in this order.
   To reorder / remove a section, edit ORDER.
================================================================= */
(function (FM) {
  'use strict';
  const ORDER = ['hero', 'featured', 'filmStrip', 'categories', 'story', 'proCta'];
  const sections = () => ORDER.map((k) => FM.sections[k]).filter(Boolean);

  FM.pages.home = {
    render: () => sections().map((s) => s.render()).join(''),
    mount: () => sections().forEach((s) => s.mount && s.mount()),
    unmount: () => sections().forEach((s) => s.unmount && s.unmount())
  };
})(window.FM = window.FM || {});
