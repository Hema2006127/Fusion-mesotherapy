# Fusion Mesotherapy — Storefront + Admin

Monochrome storefront (light / dark, Arabic / English) + admin dashboard, backed by Supabase.

- **Site:** `index.html`
- **Admin:** `admin.html`. Use it to manage products, photos, prices, categories, delivery fees, orders, every text on the site, newsletter subscribers, and contact settings.

## File structure — one file per section

```
index.html                     storefront entry
admin.html                     admin entry
config.js                      Supabase URL + anon key, default language
supabase/schema.sql            tables, security, place_order(), storage, seed data

assets/i18n.js                 default site texts (EN + AR) — admin can override them
assets/demo-data.js            fallback data when Supabase isn't connected

assets/css/
  base.css                     colours (light/dark), fonts, buttons
  layout/   header.css  footer.css
  components/ bottle.css  product-card.css  quick-view.css  forms.css  toast.css
  sections/ hero.css  featured.css  film-strip.css  categories.css  story.css  pro-cta.css
  pages/    collection.css  product.css  cart.css  checkout.css  order.css
  admin/    admin.css

assets/js/
  core/      utils.js  db.js          shared helpers + ALL data access (Supabase or demo)
  store/     state.js  cart.js        storefront state, texts, prices, bag
  components/ icons.js bottle.js product-card.js quick-view.js toast.js
  layout/    header.js  footer.js
  sections/  hero.js  featured.js  film-strip.js  categories.js  story.js  pro-cta.js
  pages/     home.js  collection.js  product.js  cart.js  checkout.js  order.js
  router.js  main.js
  admin/     admin-i18n.js  ui.js  app.js
    sections/ dashboard.js orders.js products.js categories.js zones.js content.js subscribers.js settings.js
```

Home page sections and their order are listed in `assets/js/pages/home.js` (`ORDER`).
Each home section has a matching `sections/<name>.js` (HTML + behaviour) and `css/sections/<name>.css` (styles).

## Connect Supabase
1. Create a project at supabase.com.
2. **SQL Editor → New query** → paste `supabase/schema.sql` → **Run**.
3. **Project Settings → API** → copy *Project URL* + *anon public* key into `config.js`.
   (Never put the `service_role` key in the website.)

### Make yourself admin
1. **Authentication → Users → Add user** (email + password, tick *Auto confirm*).
2. In the SQL Editor run, with your email:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
3. Open `admin.html` and sign in.

## Demo mode (before Supabase)
Without keys, `admin.html` opens without a login. Changes are saved in this browser's storage and show on the site in the same browser. Once you connect Supabase, they're saved for everyone.
To reload the data from `demo-data.js`, go to Admin → Settings → *Reset demo data*.

## Security
- Visitors can only read visible products, categories, zones, texts and settings, subscribe to the newsletter, and place orders through `place_order()`. That function recalculates every price and delivery fee on the server.
- Only users listed in `admins` can see orders and change anything, including uploading photos to the `media` storage bucket.

## Run locally
Open `index.html` directly, or serve the folder: `npx serve .`
