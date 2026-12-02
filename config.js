/* ------------------------------------------------------------------
   Fusion Mesotherapy — runtime config
   Put your Supabase project URL + anon (public) key here.
   Supabase Dashboard → Project Settings → API.
   If left empty, the site runs on built-in demo data and orders
   are only saved in the browser.
------------------------------------------------------------------- */
window.FUSION_CONFIG = {
  SUPABASE_URL: "https://tdjfmzdistwpnhriwriz.supabase.co",
  // Publishable key ("sb_publishable_…") or legacy "anon" key — safe for the browser.
  // NEVER put the secret key ("sb_secret_…") or service_role key here.
  SUPABASE_ANON_KEY: "sb_publishable_TwH0C7V_XUY_ErQI40DHGw_KIi_m2h0",
  CURRENCY: "EGP",
  WHATSAPP: "201000000000",  // international format, no "+"
  DEFAULT_LANG: "ar"         // "ar" or "en"
};
