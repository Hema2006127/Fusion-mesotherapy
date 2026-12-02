/* =================================================================
   components/bottle.js — monochrome CSS product packaging.
   FM.bottle({ kind, tone, h, label, reflect })  → HTML
   FM.visual(product, scale, extra)              → product photo if the
       admin uploaded one (image_url), otherwise the CSS bottle.
   Used by the storefront and by the admin previews.
================================================================= */
(function (FM) {
  'use strict';
  const esc = FM.utils.esc;

  const CHROME = 'linear-gradient(90deg,#5e4c30 0%,#8a714b 12%,#c9ae80 30%,#fff3d9 40%,#d8bf92 50%,#a88d61 72%,#6f5a3a 90%,#4d3e27 100%)';  // brushed gold
  const RUBBER = 'linear-gradient(90deg,#050505 0%,#262626 22%,#4a4a4a 34%,#1a1a1a 55%,#0a0a0a 100%)';
  const TONES = {
    white:    { bg: 'linear-gradient(90deg,#b3b3b3 0%,#d8d8d8 12%,#f1f1f1 28%,#ffffff 38%,#efefef 56%,#d9d9d9 78%,#b6b6b6 100%)', ink: '#0A0A0A', sub: '#6B6B6B', rule: '#B69B70', shine: .55 },
    black:    { bg: 'linear-gradient(90deg,#030303 0%,#1a1a1a 14%,#3a3a3a 28%,#202020 40%,#0f0f0f 70%,#242424 90%,#070707 100%)', ink: '#F2F2F2', sub: '#9A9A9A', rule: '#C9AE80', shine: .16 },
    graphite: { bg: 'linear-gradient(90deg,#141414 0%,#2e2e2e 14%,#565656 30%,#7a7a7a 38%,#3e3e3e 52%,#262626 82%,#141414 100%)', ink: '#F2F2F2', sub: '#BDBDBD', rule: '#C9AE80', shine: .35 },
    smoke:    { bg: 'linear-gradient(90deg,#4a4a4a 0%,#707070 14%,#a3a3a3 30%,#c4c4c4 38%,#888 58%,#626262 84%,#444 100%)', ink: '#FFFFFF', sub: '#EEEEEE', rule: '#E2CDA4', shine: .3 },
    glass:    { bg: 'linear-gradient(90deg,rgba(150,150,150,.45) 0%,rgba(255,255,255,.25) 18%,rgba(255,255,255,.85) 34%,rgba(255,255,255,.2) 48%,rgba(235,235,235,.35) 80%,rgba(140,140,140,.5) 100%)', ink: '#0A0A0A', sub: '#6B6B6B', rule: '#B69B70', shine: .7 }
  };
  const KINDS = ['dropper', 'pump', 'ampoule', 'tube', 'jar', 'cylinder'];
  const px = (n) => (Math.round(n * 10) / 10) + 'px';
  function part(w, h, bg, r, extra) {
    return { w, html: '<div class="b-part" style="width:' + px(w) + ';height:' + px(h) + ';background:' + bg + ';border-radius:' + r + ';' + (extra || '') + '"><i></i></div>' };
  }

  function bottle(o) {
    const kind = o.kind || 'dropper', toneKey = TONES[o.tone] ? o.tone : 'white', T = TONES[toneKey];
    const h = o.h || 320, name = o.label || '', reflect = o.reflect !== false;
    const glassB = 'border:1px solid rgba(120,120,120,.28);';
    let above = [], below = [], bw, bh, br, label = true, liquid = false, clip = '';
    if (kind === 'dropper') {
      above = [part(.15 * h, .19 * h, RUBBER, px(.075 * h) + ' ' + px(.075 * h) + ' 3px 3px'), part(.23 * h, .1 * h, CHROME, '3px'), part(.13 * h, .025 * h, T.bg, '0')];
      bw = .36 * h; bh = .675 * h; br = px(.07 * h) + ' ' + px(.07 * h) + ' 6px 6px';
    } else if (kind === 'pump') {
      above = [part(.24 * h, .045 * h, CHROME, '3px 6px 2px 2px'), part(.045 * h, .08 * h, CHROME, '0'), part(.17 * h, .065 * h, CHROME, '5px 5px 2px 2px')];
      bw = .33 * h; bh = .8 * h; br = px(.05 * h) + ' ' + px(.05 * h) + ' 8px 8px';
    } else if (kind === 'ampoule') {
      above = [part(.035 * h, .1 * h, T.bg, '40% 40% 2px 2px', glassB), part(.075 * h, .05 * h, T.bg, '50%', glassB), part(.045 * h, .07 * h, T.bg, '0', glassB)];
      bw = .16 * h; bh = .76 * h; br = px(.035 * h) + ' ' + px(.035 * h) + ' ' + px(.06 * h) + ' ' + px(.06 * h); label = false; liquid = true;
    } else if (kind === 'tube') {
      above = [part(.36 * h, .04 * h, 'repeating-linear-gradient(90deg,#cfcfcf 0 3px,#f3f3f3 3px 6px)', '2px')];
      bw = .36 * h; bh = .76 * h; br = '0'; clip = 'clip-path:polygon(0 0,100% 0,90% 100%,10% 100%);';
      below = [part(.24 * h, .18 * h, CHROME, '3px 3px 10px 10px')];
    } else if (kind === 'jar') {
      above = [part(.9 * h, .3 * h, CHROME, '10px 10px 4px 4px')];
      bw = .86 * h; bh = .68 * h; br = '6px 6px 18px 18px';
    } else {
      above = [part(.29 * h, .24 * h, CHROME, '6px 6px 2px 2px')];
      bw = .3 * h; bh = .74 * h; br = '2px 2px 6px 6px';
    }
    const W = Math.max(bw, ...above.concat(below).map((p) => p.w));
    const fs = Math.max(6, Math.min(26, bw * .105));
    const body =
      '<div class="b-body b-tone-' + toneKey + '" style="width:' + px(bw) + ';height:' + px(bh) + ';background:' + T.bg + ';border-radius:' + br + ';' + clip + (toneKey === 'glass' ? glassB : '') + '">' +
        (liquid ? '<div style="position:absolute;left:0;right:0;bottom:0;height:70%;background:linear-gradient(90deg,#5a5a5a,#9a9a9a 20%,#e9e9e9 38%,#b0b0b0 55%,#6a6a6a 100%);opacity:.85"></div>' : '') +
        '<div class="b-shine" style="background:linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,' + T.shine + ') 18%,rgba(255,255,255,' + (T.shine * .4) + ') 82%,rgba(255,255,255,0))"></div>' +
        (label && fs > 7 ?
          '<div class="b-label keep-ls" lang="en" style="gap:' + px(fs * .35) + ';margin-top:' + px(bh * .08) + '">' +
            '<div style="font-size:' + px(fs * .62) + ';letter-spacing:.32em;color:' + T.ink + ';font-weight:500;padding-left:.32em">FUSION</div>' +
            '<div style="width:' + px(bw * .18) + ';height:1px;background:' + T.rule + ';opacity:.6"></div>' +
            '<div class="bn" style="font-size:' + px(fs) + ';color:' + T.ink + '">' + esc(name) + '</div>' +
            '<div style="font-size:' + px(fs * .42) + ';letter-spacing:.28em;color:' + T.sub + ';padding-left:.28em">MESOTHERAPY</div>' +
          '</div>' : '') +
      '</div>';
    return '<div class="bottle" aria-hidden="true" style="width:' + px(W) + '">' +
      above.map((p) => p.html).join('') + body + below.map((p) => p.html).join('') +
      '<div class="b-shadow" style="width:' + px(W * 1.5) + ';height:' + px(h * .045) + ';margin-top:' + px(-h * .02) + '"></div>' +
      (reflect ? '<div class="b-refl" style="width:' + px(bw) + ';height:' + px(h * .16) + ';margin-top:' + px(-h * .02) + ';background:' + T.bg + '"></div>' : '') +
      '</div>';
  }

  /* product → photo (if uploaded) or CSS bottle */
  function visual(p, scale, extra) {
    extra = extra || {};
    const h = Math.round(extra.h || (Number(p.height) || 320) * (scale || 1));
    if (p.image_url) {
      const ih = p.kind === 'jar' ? h * 1.6 : h;
      return '<div class="p-img" aria-hidden="true"><img src="' + esc(p.image_url) + '" alt="" loading="lazy" draggable="false" style="height:' + Math.round(ih) + 'px"></div>';
    }
    return bottle({ kind: p.kind, tone: p.tone, h, label: p.name_en, reflect: extra.reflect });
  }

  FM.bottle = bottle;
  FM.visual = visual;
  FM.BOTTLE = { TONES: Object.keys(TONES), KINDS };
})(window.FM = window.FM || {});
