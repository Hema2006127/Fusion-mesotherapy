/* =================================================================
   sections/categories.js — Home › 04 shop by category
   Data: categories table (name, description, optional photo, sort)
   Texts: cats_eyebrow, cats_title, explore_cat (admin › Site content › Categories)
================================================================= */
(function (FM) {
  'use strict';
  const esc = FM.utils.esc, h = FM.h, S = FM.S;

  /* default packaging art per category when no photo is uploaded */
  const ART = {
    growth: [{ kind: 'cylinder', tone: 'black', h: 300 }, { kind: 'dropper', tone: 'graphite', h: 380 }],
    meso: [{ kind: 'ampoule', tone: 'glass', h: 260 }, { kind: 'ampoule', tone: 'glass', h: 320 }, { kind: 'ampoule', tone: 'glass', h: 260 }],
    treatment: [{ kind: 'jar', tone: 'white', h: 150 }],
    care: [{ kind: 'tube', tone: 'white', h: 230 }],
    pro: [{ kind: 'cylinder', tone: 'smoke', h: 220 }]
  };
  const LAYOUT = ['w7 cat-dark', 'w5 bg-1', 'bg-2', 'bg-3', 'bg-4'];

  function render() {
    if (!S.categories.length) return '';
    const cats = S.categories.map((c, i) => {
      const photo = c.image_url;
      const cls = (LAYOUT[i] || ['bg-2', 'bg-3', 'bg-4'][i % 3]) + (photo ? ' has-photo' : '');
      const art = photo ? '' : (ART[c.code] || [{ kind: 'cylinder', tone: i % 2 ? 'white' : 'smoke', h: 220 }])
        .map((b) => FM.bottle(Object.assign({ label: c.name_en }, b))).join('');
      const style = photo ? ' style="background-image:url(\'' + esc(photo) + '\')"' : (i === 1 ? ' style="padding-bottom:130px"' : '');
      return '<a href="#/collection?cat=' + esc(c.code) + '" class="cat ' + cls + '">' +
        '<div class="img"' + style + '>' + art + '</div>' +
        '<div class="cat-meta"><div><span class="eyebrow">' + h.pad2(i + 1) + '</span><span class="cat-title">' + esc(h.L(c, 'name')) + '</span><span class="cat-desc">' + esc(h.L(c, 'desc')) + '</span></div>' +
        (i === 0 ? '<span class="link-u">' + esc(h.t('explore_cat')) + '</span>' : '') + '</div>' +
      '</a>';
    }).join('');
    return '<section class="container sec" id="categories">' +
      '<div class="sec-head"><div><span class="eyebrow">' + esc(h.t('cats_eyebrow')) + '</span><h2 class="display h2">' + h.tr('cats_title') + '</h2></div></div>' +
      '<div class="cats">' + cats + '</div>' +
    '</section>';
  }

  FM.sections.categories = { render };
})(window.FM = window.FM || {});
