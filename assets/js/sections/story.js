/* =================================================================
   sections/story.js — Home › 05 brand story ("About", inverse colours)
   Texts: story_eyebrow, story_title, story_body, p1_t … p3_d (admin › Site content › Brand story)
================================================================= */
(function (FM) {
  'use strict';
  const esc = FM.utils.esc, h = FM.h;

  function render() {
    return '<section class="inverse" id="about"><div class="container story">' +
      '<div class="story-copy"><span class="eyebrow">' + esc(h.t('story_eyebrow')) + '</span><h2 class="display">' + h.tr('story_title') + '</h2><p>' + esc(h.t('story_body')) + '</p></div>' +
      '<div class="story-art">' + FM.bottle({ kind: 'pump', tone: 'black', h: 400, label: 'Repair Shampoo' }) + '</div>' +
      '<div class="pillars">' +
        [1, 2, 3].map((n) => '<div><span class="num keep-ls" lang="en">' + ['I.', 'II.', 'III.'][n - 1] + '</span><span class="t">' + esc(h.t('p' + n + '_t')) + '</span><span class="d">' + esc(h.t('p' + n + '_d')) + '</span></div>').join('') +
      '</div>' +
    '</div></section>';
  }

  FM.sections.story = { render };
})(window.FM = window.FM || {});
