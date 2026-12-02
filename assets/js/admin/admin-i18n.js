/* admin/admin-i18n.js — admin dashboard labels (Arabic / English) */
window.ADMIN_I18N = {
  en: {
    admin: 'Admin', open_site: 'Open site', sign_out: 'Sign out', lang: 'العربية', theme: 'Theme',
    mode_live: 'Live · Supabase', mode_demo: 'Demo mode', menu: 'Menu',
    demo_banner: 'Demo mode: Supabase is not connected yet, so changes are saved in this browser only. They do show on the site in this browser. Add your keys to config.js to go live.',
    nav_dashboard: 'Dashboard', nav_orders: 'Orders', nav_products: 'Products', nav_categories: 'Categories',
    nav_zones: 'Delivery zones', nav_content: 'Site content', nav_subscribers: 'Subscribers', nav_settings: 'Settings',
    d_dashboard: 'Overview of the store.',
    d_orders: 'Every order placed on the site. Change the status as you call, ship and deliver.',
    d_products: 'Everything in the shop. The hero carousel shows the first 10 by sort order; "Featured" products fill the Signature Edit section.',
    d_categories: 'Categories appear in the "Shop by category" section, the collection tabs and the footer.',
    d_zones: 'Cities shown at checkout and their delivery fee.',
    d_content: 'Every text on the site, in English and Arabic. Edit and press Save. Empty a box to go back to the default text (● = changed). In headings you can use <em>…</em> for the muted/italic word and <br> for a line break.',
    d_subscribers: 'Emails collected by the newsletter form in the footer.',
    d_settings: 'Contact details used across the site.',

    s_orders: 'Orders', s_pending: 'Pending', s_revenue: 'Revenue', s_products: 'Active products', s_oos: 'Out of stock', s_subs: 'Subscribers',
    recent_orders: 'Recent orders', view_all: 'View all', quick: 'Quick actions', q_add_product: 'Add a product', q_edit_texts: 'Edit site texts', q_zones: 'Delivery fees',
    no_orders: 'No orders yet.', no_rows: 'Nothing here yet.',

    add: 'Add', add_product: 'Add product', add_category: 'Add category', add_zone: 'Add zone', edit: 'Edit', delete: 'Delete', save: 'Save', cancel: 'Cancel', close: 'Close',
    saved: 'Saved', deleted: 'Deleted', confirm_delete: 'Delete "{x}"? This cannot be undone.', search: 'Search…', all: 'All',
    export_csv: 'Export CSV', reset_demo: 'Reset demo data', reset_confirm: 'Reset all demo data (products, orders, texts…) in this browser?', reset_done: 'Demo data reset.',

    c_product: 'Product', c_category: 'Category', c_price: 'Price', c_stock: 'In stock', c_featured: 'Featured', c_active: 'Visible', c_sort: 'Sort',
    c_order: 'Order', c_date: 'Date', c_customer: 'Customer', c_phone: 'Phone', c_city: 'City', c_items: 'Items', c_total: 'Total', c_status: 'Status',
    c_code: 'Code', c_name: 'Name', c_fee: 'Fee', c_email: 'Email', c_lang: 'Language', c_image: 'Image', c_products: 'Products',

    st_pending: 'Pending', st_confirmed: 'Confirmed', st_dispatched: 'Dispatched', st_delivered: 'Delivered', st_cancelled: 'Cancelled',

    f_basics: 'Basics', f_texts: 'Texts', f_look: 'Look', f_sizes: 'Sizes & prices', f_flags: 'Visibility',
    f_name_en: 'Name (English) *', f_name_ar: 'Name (Arabic) *', f_slug: 'URL slug *', f_slug_h: 'Lowercase letters, numbers and dashes — used in the product link.',
    f_category: 'Category *', f_desc_en: 'Short description (English)', f_desc_ar: 'Short description (Arabic)',
    f_details_en: 'Details (English)', f_details_ar: 'Details (Arabic)', f_use_en: 'How to use (English)', f_use_ar: 'How to use (Arabic)',
    f_ingr_en: 'Key ingredients (English)', f_ingr_ar: 'Key ingredients (Arabic)', f_badge_en: 'Badge (English)', f_badge_ar: 'Badge (Arabic)',
    f_kind: 'Packaging shape', f_tone: 'Packaging colour', f_height: 'Display height (px)', f_image: 'Product photo', f_image_h: 'Optional — a transparent PNG looks best. Without a photo the drawn bottle is used.',
    f_size_en: 'Size (English)', f_size_ar: 'Size (Arabic)', f_size_price: 'Price', add_size: 'Add size',
    f_featured: 'Featured on home page', f_in_stock: 'In stock', f_professional: 'Professional use', f_active: 'Visible on site', f_sort: 'Sort order',
    upload: 'Upload', uploading: 'Uploading…', remove: 'Remove', no_image: 'No image',
    f_code: 'Code *', f_code_h: 'Short id, e.g. "growth". Cannot be changed later.', f_cat_desc_en: 'Description (English)', f_cat_desc_ar: 'Description (Arabic)', f_cat_image: 'Category photo (optional)',
    f_fee: 'Delivery fee *',
    err_required: 'Please fill: {x}', err_slug: 'Slug may only contain a–z, 0–9 and dashes.', err_sizes: 'Add at least one size with a price.',

    od_title: 'Order {x}', od_customer: 'Customer', od_address: 'Address', od_payment: 'Payment', od_notes: 'Notes', od_items: 'Items',
    od_subtotal: 'Subtotal', od_delivery: 'Delivery', od_call: 'Call', od_whatsapp: 'WhatsApp', od_cod: 'Cash on delivery',

    ct_group: 'Section', ct_save: 'Save texts', ct_default: 'Default', ct_reset: 'Clear',
    g_header: 'Header & menu', g_hero: 'Hero', g_featured: 'Featured', g_strip: 'Film strip', g_cats: 'Categories', g_story: 'Brand story', g_pro: 'Salons CTA',
    g_footer: 'Footer', g_collection: 'Collection page', g_product: 'Product page', g_cart: 'Bag', g_checkout: 'Checkout', g_order: 'Order confirmation', g_other: 'Other',

    set_whatsapp: 'WhatsApp number', set_whatsapp_h: 'International format without "+", e.g. 201001234567. Used by every WhatsApp button.',
    set_phone: 'Phone (shown in footer)', set_email: 'Email (shown in footer)', set_instagram: 'Instagram (username or link)',
    set_data: 'Data', set_data_live: 'Connected to Supabase: {x}', set_data_demo: 'Not connected. Put SUPABASE_URL and SUPABASE_ANON_KEY in config.js and run supabase/schema.sql.',

    login_title: 'Admin sign in', email: 'Email', password: 'Password', sign_in: 'Sign in', signing_in: 'Signing in…',
    setup_title: 'One step left',
    setup_key: 'The Supabase URL is set, but the key is missing. Open config.js and paste your Publishable key (starts with sb_publishable_) into SUPABASE_ANON_KEY. Never use the secret key.',
    no_grants: 'The database tables have no access permissions yet. In Supabase → SQL Editor, run supabase/grants.sql, then reload this page.',
    no_schema: 'The database is not set up yet. In Supabase open SQL Editor, paste supabase/schema.sql and press Run.',
    login_err: 'Wrong email or password.', not_admin: 'This account is not an admin. Add it in Supabase (see README → "Make yourself admin").', loading: 'Loading…'
  },
  ar: {
    admin: 'لوحة التحكم', open_site: 'فتح الموقع', sign_out: 'تسجيل الخروج', lang: 'English', theme: 'الوضع',
    mode_live: 'متصل · Supabase', mode_demo: 'وضع تجريبي', menu: 'القائمة',
    demo_banner: 'وضع تجريبي: Supabase لسه مش متوصّل، فالتعديلات بتتحفظ في المتصفح ده بس، وبتظهر على الموقع في نفس المتصفح. ضيفي المفاتيح في config.js عشان يشتغل فعليًا.',
    nav_dashboard: 'الرئيسية', nav_orders: 'الطلبات', nav_products: 'المنتجات', nav_categories: 'الفئات',
    nav_zones: 'مناطق التوصيل', nav_content: 'نصوص الموقع', nav_subscribers: 'المشتركين', nav_settings: 'الإعدادات',
    d_dashboard: 'نظرة عامة على المتجر.',
    d_orders: 'كل الطلبات اللي اتعملت من الموقع. غيّري الحالة وانتي بتأكدي وتشحني وتسلّمي.',
    d_products: 'كل منتجات المتجر. الكاروسيل في أول الصفحة بيعرض أول ١٠ حسب الترتيب، والمنتجات "المميزة" بتظهر في قسم الاختيارات المميزة.',
    d_categories: 'الفئات بتظهر في قسم "تسوّقي حسب الفئة"، وفي تبويبات صفحة المجموعة، وفي الفوتر.',
    d_zones: 'المدن اللي بتظهر في صفحة إتمام الطلب وسعر التوصيل لكل مدينة.',
    d_content: 'كل نصوص الموقع بالعربي والإنجليزي. عدّلي ودوسي حفظ. امسحي الخانة عشان ترجع للنص الافتراضي (● = متعدّل). في العناوين تقدري تكتبي <em>…</em> للكلمة الرمادية/المائلة و <br> لسطر جديد.',
    d_subscribers: 'الإيميلات اللي اشتركت في النشرة من الفوتر.',
    d_settings: 'بيانات التواصل اللي بتظهر في الموقع.',

    s_orders: 'الطلبات', s_pending: 'قيد الانتظار', s_revenue: 'الإيرادات', s_products: 'منتجات ظاهرة', s_oos: 'غير متوفر', s_subs: 'المشتركين',
    recent_orders: 'أحدث الطلبات', view_all: 'عرض الكل', quick: 'اختصارات', q_add_product: 'إضافة منتج', q_edit_texts: 'تعديل نصوص الموقع', q_zones: 'أسعار التوصيل',
    no_orders: 'لا توجد طلبات بعد.', no_rows: 'لا يوجد شيء هنا بعد.',

    add: 'إضافة', add_product: 'إضافة منتج', add_category: 'إضافة فئة', add_zone: 'إضافة منطقة', edit: 'تعديل', delete: 'حذف', save: 'حفظ', cancel: 'إلغاء', close: 'إغلاق',
    saved: 'تم الحفظ', deleted: 'تم الحذف', confirm_delete: 'حذف "{x}"؟ لا يمكن التراجع.', search: 'بحث…', all: 'الكل',
    export_csv: 'تصدير CSV', reset_demo: 'إعادة ضبط البيانات التجريبية', reset_confirm: 'إعادة ضبط كل البيانات التجريبية (منتجات، طلبات، نصوص…) في هذا المتصفح؟', reset_done: 'تمت إعادة الضبط.',

    c_product: 'المنتج', c_category: 'الفئة', c_price: 'السعر', c_stock: 'متوفر', c_featured: 'مميز', c_active: 'ظاهر', c_sort: 'الترتيب',
    c_order: 'الطلب', c_date: 'التاريخ', c_customer: 'العميل', c_phone: 'الموبايل', c_city: 'المدينة', c_items: 'القطع', c_total: 'الإجمالي', c_status: 'الحالة',
    c_code: 'الكود', c_name: 'الاسم', c_fee: 'السعر', c_email: 'الإيميل', c_lang: 'اللغة', c_image: 'الصورة', c_products: 'المنتجات',

    st_pending: 'قيد الانتظار', st_confirmed: 'تم التأكيد', st_dispatched: 'تم الشحن', st_delivered: 'تم التوصيل', st_cancelled: 'ملغي',

    f_basics: 'الأساسيات', f_texts: 'النصوص', f_look: 'الشكل', f_sizes: 'الأحجام والأسعار', f_flags: 'الظهور',
    f_name_en: 'الاسم (إنجليزي) *', f_name_ar: 'الاسم (عربي) *', f_slug: 'رابط المنتج *', f_slug_h: 'حروف إنجليزي صغيرة وأرقام وشَرطات — بيستخدم في لينك المنتج.',
    f_category: 'الفئة *', f_desc_en: 'وصف قصير (إنجليزي)', f_desc_ar: 'وصف قصير (عربي)',
    f_details_en: 'التفاصيل (إنجليزي)', f_details_ar: 'التفاصيل (عربي)', f_use_en: 'طريقة الاستخدام (إنجليزي)', f_use_ar: 'طريقة الاستخدام (عربي)',
    f_ingr_en: 'المكونات (إنجليزي)', f_ingr_ar: 'المكونات (عربي)', f_badge_en: 'شارة (إنجليزي)', f_badge_ar: 'شارة (عربي)',
    f_kind: 'شكل العبوة', f_tone: 'لون العبوة', f_height: 'ارتفاع العرض (px)', f_image: 'صورة المنتج', f_image_h: 'اختياري — صورة PNG بخلفية شفافة أفضل. من غير صورة بيظهر شكل الزجاجة المرسوم.',
    f_size_en: 'الحجم (إنجليزي)', f_size_ar: 'الحجم (عربي)', f_size_price: 'السعر', add_size: 'إضافة حجم',
    f_featured: 'مميز في الصفحة الرئيسية', f_in_stock: 'متوفر', f_professional: 'للاستخدام الاحترافي', f_active: 'ظاهر على الموقع', f_sort: 'الترتيب',
    upload: 'رفع صورة', uploading: 'جارٍ الرفع…', remove: 'إزالة', no_image: 'لا توجد صورة',
    f_code: 'الكود *', f_code_h: 'معرّف قصير بالإنجليزي مثل "growth". لا يمكن تغييره بعدين.', f_cat_desc_en: 'الوصف (إنجليزي)', f_cat_desc_ar: 'الوصف (عربي)', f_cat_image: 'صورة الفئة (اختياري)',
    f_fee: 'سعر التوصيل *',
    err_required: 'من فضلك املئي: {x}', err_slug: 'الرابط يحتوي فقط على a–z و 0–9 والشَرطة.', err_sizes: 'ضيفي حجم واحد على الأقل بسعره.',

    od_title: 'الطلب {x}', od_customer: 'العميل', od_address: 'العنوان', od_payment: 'الدفع', od_notes: 'ملاحظات', od_items: 'المنتجات',
    od_subtotal: 'المجموع الفرعي', od_delivery: 'التوصيل', od_call: 'اتصال', od_whatsapp: 'واتساب', od_cod: 'الدفع عند الاستلام',

    ct_group: 'القسم', ct_save: 'حفظ النصوص', ct_default: 'الافتراضي', ct_reset: 'مسح',
    g_header: 'الهيدر والقائمة', g_hero: 'الواجهة الرئيسية', g_featured: 'المميز', g_strip: 'الشريط السينمائي', g_cats: 'الفئات', g_story: 'قصة البراند', g_pro: 'قسم الصالونات',
    g_footer: 'الفوتر', g_collection: 'صفحة المجموعة', g_product: 'صفحة المنتج', g_cart: 'الحقيبة', g_checkout: 'إتمام الطلب', g_order: 'تأكيد الطلب', g_other: 'أخرى',

    set_whatsapp: 'رقم الواتساب', set_whatsapp_h: 'بالصيغة الدولية من غير "+"، مثال: 201001234567. بيستخدم في كل أزرار الواتساب.',
    set_phone: 'رقم التليفون (في الفوتر)', set_email: 'الإيميل (في الفوتر)', set_instagram: 'إنستجرام (اسم المستخدم أو اللينك)',
    set_data: 'البيانات', set_data_live: 'متصل بـ Supabase: {x}', set_data_demo: 'غير متصل. حطي SUPABASE_URL و SUPABASE_ANON_KEY في config.js وشغّلي supabase/schema.sql.',

    login_title: 'دخول لوحة التحكم', email: 'الإيميل', password: 'كلمة السر', sign_in: 'دخول', signing_in: 'جارٍ الدخول…',
    setup_title: 'باقي خطوة واحدة',
    setup_key: 'رابط Supabase موجود، لكن المفتاح ناقص. المطلوب: وضع الـ Publishable key (بيبدأ بـ sb_publishable_) في SUPABASE_ANON_KEY داخل ملف config.js. ممنوع استخدام الـ secret key.',
    no_grants: 'جداول قاعدة البيانات لسه مالهاش صلاحيات وصول. المطلوب: تشغيل ملف supabase/grants.sql من SQL Editor في Supabase، وبعدها إعادة تحميل الصفحة.',
    no_schema: 'قاعدة البيانات لسه متجهزتش. المطلوب: تشغيل ملف supabase/schema.sql من SQL Editor في Supabase.',
    login_err: 'الإيميل أو كلمة السر غلط.', not_admin: 'الحساب ده مش أدمن. ضيفيه في Supabase (شوفي README ← "اجعلي نفسك أدمن").', loading: 'جارٍ التحميل…'
  }
};
