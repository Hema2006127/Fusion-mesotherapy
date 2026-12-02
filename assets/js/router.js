/* =================================================================
   router.js — hash routes → pages
   #/                 home          #/product/<slug>   product
   #/about, #/contact home + scroll #/cart             bag
   #/collection?cat=  collection    #/checkout         checkout
                                    #/order/<no>       confirmation
================================================================= */
(function (FM) {
  'use strict';
  const S = FM.S;
  let lastKey = '';
  let current = null;

  function parse() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, query] = raw.split('?');
    const qs = new URLSearchParams(query || '');
    const seg = path.split('/').filter(Boolean);
    if (!seg.length) return { name: 'home', nav: 'home' };
    switch (seg[0]) {
      case 'about': return { name: 'home', nav: 'about', scroll: 'about' };
      case 'contact': return { name: 'home', nav: 'contact', scroll: 'contact' };
      case 'collection': return { name: 'collection', nav: 'collection', cat: qs.get('cat') };
      case 'product': return { name: 'product', nav: 'collection', slug: decodeURIComponent(seg[1] || '') };
      case 'cart': return { name: 'cart' };
      case 'checkout': return { name: 'checkout' };
      case 'order': return { name: 'order', no: decodeURIComponent(seg[1] || '') };
      default: return { name: 'home', nav: 'home' };
    }
  }

  function render(opts) {
    const app = document.getElementById('app');
    const route = parse();
    if (current && current.unmount) current.unmount();
    FM.quickView.close();
    if (!S.ready) { app.innerHTML = '<div class="loading"><span></span></div>'; return; }
    route.same = location.hash === lastKey;
    lastKey = location.hash;

    const page = FM.pages[route.name] || FM.pages.home;
    current = page;
    FM.header.render(route);
    app.innerHTML = page.render(route);
    FM.footer.render(route);
    if (page.mount) page.mount(route);
    const sub = page.title && page.title(route);
    document.title = 'Fusion Mesotherapy' + (sub ? ' — ' + sub : '');

    const keep = opts && opts.keepScroll;
    if (route.scroll) {
      requestAnimationFrame(() => { const el = document.getElementById(route.scroll); if (el) el.scrollIntoView({ behavior: keep ? 'auto' : 'smooth' }); });
    } else if (!keep && !route.same) {
      window.scrollTo(0, 0);
      app.focus({ preventScroll: true });
    }
  }

  FM.router = { parse, render, remember: () => { lastKey = location.hash; } };
  window.addEventListener('hashchange', () => render());
})(window.FM = window.FM || {});
