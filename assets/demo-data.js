/* Demo data — same shape as the Supabase rows (see supabase/schema.sql).
   Used only when config.js has no Supabase keys, or Supabase can't be reached.
   Prices are placeholders. */
window.DEMO = {
  categories: [
    { code: 'growth',    name_en: 'Hair Growth',            name_ar: 'نمو الشعر',          desc_en: 'Serums and lotions for a fuller-looking scalp routine.',      desc_ar: 'سيرومات ولوشنات لروتين فروة رأس أكثر كثافة.',            sort: 1 },
    { code: 'meso',      name_en: 'Mesotherapy',            name_ar: 'الميزوثيرابي',       desc_en: 'Professional ampoules and cocktails for in-clinic protocols.', desc_ar: 'أمبولات وكوكتيلات احترافية لبروتوكولات العيادة.',        sort: 2 },
    { code: 'treatment', name_en: 'Hair Treatment',         name_ar: 'علاج الشعر',         desc_en: 'Intensive masks and concentrates for lengths in need of care.', desc_ar: 'ماسكات ومركّزات مكثّفة للشعر الذي يحتاج عناية.',        sort: 3 },
    { code: 'care',      name_en: 'Hair Care',              name_ar: 'العناية بالشعر',     desc_en: 'Daily cleansing and conditioning, refined.',                  desc_ar: 'تنظيف وترطيب يومي بلمسة راقية.',                        sort: 4 },
    { code: 'pro',       name_en: 'Professional Solutions', name_ar: 'حلول احترافية',      desc_en: 'Kits and back-bar formats for salons and clinics.',          desc_ar: 'أطقم وأحجام احترافية للصالونات والعيادات.',              sort: 5 }
  ],

  zones: [
    { code: 'cairo',      name_en: 'Cairo',              name_ar: 'القاهرة',       fee: 60,  sort: 1 },
    { code: 'giza',       name_en: 'Giza',               name_ar: 'الجيزة',        fee: 60,  sort: 2 },
    { code: 'alexandria', name_en: 'Alexandria',         name_ar: 'الإسكندرية',    fee: 80,  sort: 3 },
    { code: 'other',      name_en: 'Other governorate',  name_ar: 'محافظة أخرى',   fee: 100, sort: 4 }
  ],

  products: [
    { id: 'growth-serum', slug: 'growth-serum', category: 'growth', name_en: 'Growth Serum', name_ar: 'سيروم النمو',
      description_en: 'A lightweight scalp serum for the daily hair ritual — absorbs quickly and leaves no residue.',
      description_ar: 'سيروم خفيف لفروة الرأس لروتينك اليومي — يُمتص بسرعة ولا يترك أي أثر.',
      sizes: [{ en: '30 ml · Dropper', ar: '٣٠ مل · قطّارة', price: 850 }, { en: '60 ml · Salon', ar: '٦٠ مل · صالون', price: 1490 }],
      kind: 'dropper', tone: 'white', height: 360, badge_en: 'Bestseller', badge_ar: 'الأكثر مبيعًا', is_featured: true, in_stock: true, professional: false, sort: 1 },
    { id: 'meso-ampoule', slug: 'meso-ampoule', category: 'meso', name_en: 'Meso Ampoule', name_ar: 'أمبولة الميزو',
      description_en: 'Single-dose professional ampoules for in-clinic mesotherapy protocols.',
      description_ar: 'أمبولات احترافية أحادية الجرعة لبروتوكولات الميزوثيرابي في العيادة.',
      sizes: [{ en: '10 × 5 ml', ar: '١٠ × ٥ مل', price: 1200 }],
      kind: 'ampoule', tone: 'glass', height: 300, badge_en: 'Pro', badge_ar: 'احترافي', is_featured: true, in_stock: true, professional: true, sort: 2 },
    { id: 'scalp-elixir', slug: 'scalp-elixir', category: 'treatment', name_en: 'Scalp Elixir', name_ar: 'إكسير فروة الرأس',
      description_en: 'A concentrated scalp elixir that soothes and balances between treatments.',
      description_ar: 'إكسير مركّز لفروة الرأس يهدّئ ويوازن بين الجلسات.',
      sizes: [{ en: '50 ml · Dropper', ar: '٥٠ مل · قطّارة', price: 790 }],
      kind: 'dropper', tone: 'graphite', height: 350, badge_en: null, badge_ar: null, is_featured: true, in_stock: true, professional: false, sort: 3 },
    { id: 'repair-shampoo', slug: 'repair-shampoo', category: 'care', name_en: 'Repair Shampoo', name_ar: 'شامبو الإصلاح',
      description_en: 'A gentle, low-foam shampoo that cleanses without stripping.',
      description_ar: 'شامبو لطيف قليل الرغوة ينظّف دون أن يجفف الشعر.',
      sizes: [{ en: '250 ml · Pump', ar: '٢٥٠ مل · مضخة', price: 520 }, { en: '1000 ml · Salon', ar: '١٠٠٠ مل · صالون', price: 1650 }],
      kind: 'pump', tone: 'black', height: 380, badge_en: null, badge_ar: null, is_featured: true, in_stock: true, professional: false, sort: 4 },
    { id: 'peptide-complex', slug: 'peptide-complex', category: 'meso', name_en: 'Peptide Complex', name_ar: 'مركّب الببتيد',
      description_en: 'A peptide-rich professional cocktail for clinic protocols.',
      description_ar: 'كوكتيل احترافي غني بالببتيدات لبروتوكولات العيادة.',
      sizes: [{ en: '5 × 5 ml', ar: '٥ × ٥ مل', price: 980 }],
      kind: 'ampoule', tone: 'glass', height: 290, badge_en: 'New', badge_ar: 'جديد', is_featured: false, in_stock: true, professional: true, sort: 5 },
    { id: 'density-mask', slug: 'density-mask', category: 'treatment', name_en: 'Density Mask', name_ar: 'ماسك الكثافة',
      description_en: 'A rich weekly mask that leaves lengths soft, supple and full.',
      description_ar: 'ماسك أسبوعي غني يترك الشعر ناعمًا ومرنًا وكثيفًا.',
      sizes: [{ en: '200 ml · Jar', ar: '٢٠٠ مل · برطمان', price: 640 }],
      kind: 'jar', tone: 'white', height: 150, badge_en: null, badge_ar: null, is_featured: true, in_stock: true, professional: false, sort: 6 },
    { id: 'fortifying-lotion', slug: 'fortifying-lotion', category: 'growth', name_en: 'Fortifying Lotion', name_ar: 'لوشن التقوية',
      description_en: 'A leave-in lotion that strengthens the daily scalp routine.',
      description_ar: 'لوشن يُترك على الشعر لتقوية روتين فروة الرأس اليومي.',
      sizes: [{ en: '100 ml', ar: '١٠٠ مل', price: 710 }],
      kind: 'cylinder', tone: 'black', height: 340, badge_en: null, badge_ar: null, is_featured: false, in_stock: true, professional: false, sort: 7 },
    { id: 'silk-conditioner', slug: 'silk-conditioner', category: 'care', name_en: 'Silk Conditioner', name_ar: 'بلسم الحرير',
      description_en: 'A silky conditioner that detangles and adds shine without weight.',
      description_ar: 'بلسم حريري يفك التشابك ويمنح لمعانًا دون أن يثقل الشعر.',
      sizes: [{ en: '200 ml · Tube', ar: '٢٠٠ مل · أنبوب', price: 480 }],
      kind: 'tube', tone: 'white', height: 330, badge_en: null, badge_ar: null, is_featured: false, in_stock: false, professional: false, sort: 8 },
    { id: 'pro-cocktail-kit', slug: 'pro-cocktail-kit', category: 'pro', name_en: 'Pro Cocktail Kit', name_ar: 'طقم الكوكتيل الاحترافي',
      description_en: 'A complete back-bar kit for salon and clinic mesotherapy sessions.',
      description_ar: 'طقم احترافي متكامل لجلسات الميزوثيرابي في الصالون والعيادة.',
      sizes: [{ en: 'Kit · 20 sessions', ar: 'طقم · ٢٠ جلسة', price: 4200 }],
      kind: 'cylinder', tone: 'smoke', height: 320, badge_en: 'Pro', badge_ar: 'احترافي', is_featured: false, in_stock: true, professional: true, sort: 9 },
    { id: 'night-concentrate', slug: 'night-concentrate', category: 'treatment', name_en: 'Night Concentrate', name_ar: 'مركّز الليل',
      description_en: 'An overnight concentrate that works while you sleep.',
      description_ar: 'مركّز ليلي يعمل أثناء نومك.',
      sizes: [{ en: '30 ml · Dropper', ar: '٣٠ مل · قطّارة', price: 920 }],
      kind: 'dropper', tone: 'black', height: 340, badge_en: 'New', badge_ar: 'جديد', is_featured: false, in_stock: true, professional: false, sort: 10 }
  ]
};
