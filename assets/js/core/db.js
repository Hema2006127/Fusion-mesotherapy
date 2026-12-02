/* =================================================================
   core/db.js — data layer shared by the storefront and the admin.

   mode "supabase": everything is read/written in your Supabase project
                    (config.js has SUPABASE_URL + SUPABASE_ANON_KEY).
   mode "local"   : no keys yet → a demo database kept in this browser's
                    localStorage, seeded from assets/demo-data.js, so the
                    admin page and the storefront still work together.
================================================================= */
(function (FM) {
  'use strict';
  const U = FM.utils;
  const CFG = window.FUSION_CONFIG || {};

  /* primary key of each table */
  const KEYS = {
    products: 'id', categories: 'code', delivery_zones: 'code', orders: 'id',
    order_items: 'id', subscribers: 'id', site_content: 'key', settings: 'key'
  };
  const ORDER_STATUSES = ['pending', 'confirmed', 'dispatched', 'delivered', 'cancelled'];

  let sb = null;
  if (CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase && window.supabase.createClient) {
    sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
  }
  const mode = sb ? 'supabase' : 'local';

  /* ------------------------------------------------------------ local (demo) database */
  const LKEY = 'fm.db.v1';
  function seed() {
    const D = window.DEMO;
    const now = Date.now();
    return {
      products: D.products.map((p, i) => Object.assign({ is_active: true, image_url: null, created_at: new Date(now - (D.products.length - i) * 864e5).toISOString() }, p)),
      categories: D.categories.map((c) => Object.assign({ image_url: null }, c)),
      delivery_zones: D.zones.map((z) => Object.assign({ is_active: true }, z)),
      orders: [], order_items: [], subscribers: [], site_content: [],
      settings: [{ key: 'whatsapp', value: CFG.WHATSAPP || '' }, { key: 'phone', value: '' }, { key: 'email', value: '' }, { key: 'instagram', value: '' }],
      seq: 1000
    };
  }
  function ldb() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(LKEY) || 'null'); } catch (e) { d = null; }
    if (!d) { d = seed(); lsave(d); }
    return d;
  }
  function lsave(d) {
    try { localStorage.setItem(LKEY, JSON.stringify(d)); }
    catch (e) { throw new Error('Browser storage is full — use smaller images, or connect Supabase.'); }
  }
  const bySort = (a, b) => (Number(a.sort) || 0) - (Number(b.sort) || 0);
  const settingsObj = (rows) => rows.reduce((o, r) => { o[r.key] = r.value; return o; }, {});

  /* ------------------------------------------------------------ storefront API */
  async function catalog() {
    if (mode === 'supabase') {
      const [p, c, z, sc, st] = await Promise.all([
        sb.from('products').select('*').eq('is_active', true).order('sort'),
        sb.from('categories').select('*').order('sort'),
        sb.from('delivery_zones').select('*').eq('is_active', true).order('sort'),
        sb.from('site_content').select('*'),
        sb.from('settings').select('*')
      ]);
      const err = p.error || c.error || z.error || sc.error || st.error;
      if (err) throw err;
      return { products: p.data.map(U.normalizeProduct), categories: c.data, zones: z.data, content: sc.data, settings: settingsObj(st.data) };
    }
    const d = ldb();
    return {
      products: d.products.filter((p) => p.is_active !== false).map(U.normalizeProduct).sort(bySort),
      categories: d.categories.slice().sort(bySort),
      zones: d.delivery_zones.filter((z) => z.is_active !== false).sort(bySort),
      content: d.site_content.slice(),
      settings: settingsObj(d.settings)
    };
  }

  /* payload: { full_name, email, phone, alt_phone, city, area, street, building, floor, apartment, notes, lang,
                items: [{ product_id, size_index, qty }] }  →  { order_no, subtotal, delivery_fee, total } */
  async function placeOrder(payload) {
    if (mode === 'supabase') {
      const { data, error } = await sb.rpc('place_order', { payload });
      if (error) throw error;
      return data;
    }
    const d = ldb();
    const zone = d.delivery_zones.find((z) => z.code === payload.city && z.is_active !== false);
    if (!zone) throw new Error('invalid_city');
    if (!payload.items || !payload.items.length) throw new Error('empty_cart');
    d.seq = (d.seq || 1000) + 1;
    const order = {
      id: U.uuid(), order_no: 'FM-' + d.seq, status: 'pending', payment_method: 'cod',
      full_name: payload.full_name, email: payload.email, phone: payload.phone, alt_phone: payload.alt_phone,
      city: payload.city, area: payload.area, street: payload.street, building: payload.building, floor: payload.floor,
      apartment: payload.apartment, notes: payload.notes, lang: payload.lang, delivery_fee: Number(zone.fee) || 0,
      subtotal: 0, total: 0, created_at: new Date().toISOString()
    };
    payload.items.forEach((it) => {
      const p = d.products.find((x) => x.id === it.product_id && x.is_active !== false && x.in_stock !== false);
      if (!p) throw new Error('product_unavailable');
      const np = U.normalizeProduct(p);
      const size = np.sizes[it.size_index] || np.sizes[0];
      const qty = Math.max(1, Math.min(99, Number(it.qty) || 1));
      d.order_items.push({ id: U.uuid(), order_id: order.id, product_id: p.id, product_name: p.name_en, size_label: size.en, unit_price: size.price, qty, line_total: size.price * qty });
      order.subtotal += size.price * qty;
    });
    order.total = order.subtotal + order.delivery_fee;
    d.orders.push(order);
    lsave(d);
    return { order_no: order.order_no, subtotal: order.subtotal, delivery_fee: order.delivery_fee, total: order.total };
  }

  async function subscribe(email, lang) {
    if (mode === 'supabase') {
      const { error } = await sb.from('subscribers').insert({ email, lang });
      if (error && error.code === '23505') return 'exists';
      if (error) throw error;
      return 'ok';
    }
    const d = ldb();
    if (d.subscribers.some((s) => s.email === email)) return 'exists';
    d.subscribers.push({ id: U.uuid(), email, lang, created_at: new Date().toISOString() });
    lsave(d);
    return 'ok';
  }

  /* ------------------------------------------------------------ admin API */
  async function list(table) {
    if (mode === 'supabase') {
      let q = sb.from(table).select('*');
      if (['products', 'categories', 'delivery_zones'].includes(table)) q = q.order('sort');
      if (['orders', 'subscribers'].includes(table)) q = q.order('created_at', { ascending: false });
      const { data, error } = await q;
      if (error) throw error;
      return table === 'products' ? data.map(U.normalizeProduct) : data;
    }
    const rows = (ldb()[table] || []).slice();
    if (['products', 'categories', 'delivery_zones'].includes(table)) rows.sort(bySort);
    if (['orders', 'subscribers'].includes(table)) rows.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
    return table === 'products' ? rows.map(U.normalizeProduct) : rows;
  }

  /* insert or update one row (matched by the table's primary key) */
  async function save(table, row) {
    const key = KEYS[table];
    if (mode === 'supabase') {
      const clean = Object.assign({}, row);
      if (table === 'products' && !clean.id) delete clean.id;
      delete clean.order_items;
      const { data, error } = await sb.from(table).upsert(clean, { onConflict: key }).select().single();
      if (error) throw error;
      return data;
    }
    const d = ldb();
    const rows = d[table];
    if (table === 'products' && !row.id) row = Object.assign({ id: U.uuid(), created_at: new Date().toISOString() }, row);
    if (table === 'products' && rows.some((r) => r.slug === row.slug && r.id !== row.id)) throw new Error('duplicate key: slug "' + row.slug + '" already exists');
    const i = rows.findIndex((r) => r[key] === row[key]);
    if (i >= 0) rows[i] = Object.assign({}, rows[i], row); else rows.push(row);
    lsave(d);
    return i >= 0 ? rows[i] : row;
  }

  async function remove(table, keyValue) {
    const key = KEYS[table];
    if (mode === 'supabase') {
      const { error } = await sb.from(table).delete().eq(key, keyValue);
      if (error) throw error;
      return;
    }
    const d = ldb();
    if (table === 'categories' && d.products.some((p) => p.category === keyValue)) throw new Error('This category still has products — move or delete them first.');
    d[table] = d[table].filter((r) => r[key] !== keyValue);
    if (table === 'orders') d.order_items = d.order_items.filter((it) => it.order_id !== keyValue);
    lsave(d);
  }

  async function orders() {
    if (mode === 'supabase') {
      const { data, error } = await sb.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
    const d = ldb();
    return d.orders.slice().sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
      .map((o) => Object.assign({}, o, { order_items: d.order_items.filter((it) => it.order_id === o.id) }));
  }

  async function setOrderStatus(id, status) {
    if (!ORDER_STATUSES.includes(status)) throw new Error('invalid status');
    if (mode === 'supabase') {
      const { error } = await sb.from('orders').update({ status }).eq('id', id);
      if (error) throw error;
      return;
    }
    const d = ldb();
    const o = d.orders.find((x) => x.id === id);
    if (o) { o.status = status; lsave(d); }
  }

  /* upload an image → public URL (Supabase Storage bucket "media", or a data: URL in demo mode) */
  async function upload(file, folder) {
    if (!file || !/^image\//.test(file.type)) throw new Error('Please choose an image file.');
    if (mode === 'supabase') {
      const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
      const path = (folder || 'misc') + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      const { error } = await sb.storage.from('media').upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
    }
    if (file.size > 900 * 1024) throw new Error('Demo mode keeps images in the browser — please use an image under 900 KB (no limit once Supabase is connected).');
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
  }

  function resetDemo() { localStorage.removeItem(LKEY); ldb(); }
  function exportDemo() { return ldb(); }

  /* ------------------------------------------------------------ admin auth */
  const auth = {
    async session() {
      if (mode !== 'supabase') return { demo: true };
      const { data } = await sb.auth.getSession();
      return data.session;
    },
    async signIn(email, password) {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data.session;
    },
    async signOut() { if (sb) await sb.auth.signOut(); },
    async isAdmin() {
      if (mode !== 'supabase') return true;
      const { data, error } = await sb.rpc('is_admin');
      if (error) throw error;
      return data === true;
    }
  };

  FM.db = { mode, KEYS, ORDER_STATUSES, catalog, placeOrder, subscribe, list, save, remove, orders, setOrderStatus, upload, resetDemo, exportDemo, auth };
})(window.FM = window.FM || {});
