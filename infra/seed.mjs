#!/usr/bin/env node
// infra/seed.mjs
// Sample data: 3 categories, 3 brands, 5 products, 2 banners, settings
// Ishlatish: node infra/seed.mjs

const BASE  = process.env.DIRECTUS_URL            ?? 'http://localhost:8055';
const EMAIL = process.env.DIRECTUS_ADMIN_EMAIL    ?? 'admin@unitedepc.uz';
const PASS  = process.env.DIRECTUS_ADMIN_PASSWORD ?? 'Admin123!';

async function api(token, method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, data: text ? JSON.parse(text) : null, raw: text };
}

async function login() {
  const r = await api(null, 'POST', '/auth/login', { email: EMAIL, password: PASS });
  if (!r.ok) throw new Error(`Login failed: ${r.raw}`);
  return r.data.data.access_token;
}

async function create(token, collection, data) {
  const r = await api(token, 'POST', `/items/${collection}`, data);
  if (!r.ok) {
    // Check for slug duplicate
    if (r.raw.includes('unique') || r.raw.includes('duplicate')) {
      console.log(`  ⚠  ${collection} "${data.slug ?? data.name_uz ?? ''}" already exists, skipping`);
      // Try to fetch existing
      if (data.slug) {
        const existing = await api(token, 'GET', `/items/${collection}?filter[slug][_eq]=${data.slug}&fields=id&limit=1`);
        if (existing.ok && existing.data.data?.[0]) return existing.data.data[0].id;
      }
      return null;
    }
    throw new Error(`Cannot create ${collection}: ${r.raw.slice(0, 300)}`);
  }
  const id = r.data.data.id;
  console.log(`  ✓  ${collection}: ${data.slug ?? data.name_uz ?? id}`);
  return id;
}

async function main() {
  console.log('🔐  Logging in...');
  const token = await login();
  console.log('✓  Logged in\n');

  // ── Categories ────────────────────────────────────────────────────────────
  console.log('📂  Creating categories...');
  const catIds = {};

  catIds.olchash = await create(token, 'categories', {
    status: 'published',
    name_uz: "O'lchash asboblari",
    name_ru: 'Измерительные приборы',
    slug: 'olchash-asboblari',
    description_uz: "Aniq o'lchash va nazorat qurilmalari",
    description_ru: 'Точные измерительные и контрольные приборы',
    show_in_menu: true,
    sort: 1,
  });

  catIds.sanoat = await create(token, 'categories', {
    status: 'published',
    name_uz: 'Sanoat uskunalari',
    name_ru: 'Промышленное оборудование',
    slug: 'sanoat-uskunalari',
    description_uz: 'Sanoat jarayonlari uchun professional uskunalar',
    description_ru: 'Профессиональное оборудование для промышленных процессов',
    show_in_menu: true,
    sort: 2,
  });

  catIds.elektr = await create(token, 'categories', {
    status: 'published',
    name_uz: 'Elektr jihozlari',
    name_ru: 'Электрооборудование',
    slug: 'elektr-jihozlari',
    description_uz: "Elektr tizimlarini nazorat qilish va himoya vositalari",
    description_ru: 'Средства контроля и защиты электрических систем',
    show_in_menu: true,
    sort: 3,
  });

  // ── Brands ────────────────────────────────────────────────────────────────
  console.log('\n🏷   Creating brands...');
  const brandIds = {};

  brandIds.bosch = await create(token, 'brands', {
    status: 'published',
    name_uz: 'Bosch',
    name_ru: 'Bosch',
    slug: 'bosch',
    description_uz: "Germaniyaning yetakchi sanoat asboblar ishlab chiqaruvchisi",
    description_ru: 'Ведущий немецкий производитель промышленных инструментов',
    website: 'https://www.bosch-professional.com',
    show_in_menu: true,
    sort: 1,
  });

  brandIds.siemens = await create(token, 'brands', {
    status: 'published',
    name_uz: 'Siemens',
    name_ru: 'Siemens',
    slug: 'siemens',
    description_uz: "Germaniyaning yirik elektrotexnika va elektronika kompaniyasi",
    description_ru: 'Крупнейшая немецкая электротехническая и электронная компания',
    website: 'https://www.siemens.com',
    show_in_menu: true,
    sort: 2,
  });

  brandIds.fluke = await create(token, 'brands', {
    status: 'published',
    name_uz: 'Fluke',
    name_ru: 'Fluke',
    slug: 'fluke',
    description_uz: "AQShning o'lchov asboblari sohasidagi yetakchi brend",
    description_ru: 'Ведущий американский бренд в области измерительных приборов',
    website: 'https://www.fluke.com',
    show_in_menu: true,
    sort: 3,
  });

  // ── Products ──────────────────────────────────────────────────────────────
  console.log('\n📦  Creating products...');

  await create(token, 'products', {
    status: 'published',
    name_uz: 'Fluke 87V Raqamli Multimetr',
    name_ru: 'Цифровой мультиметр Fluke 87V',
    slug: 'fluke-87v-multimetr',
    description_uz: "Fluke 87V — professional multimetr bo'lib, industrial muhitda ishlatish uchun mo'ljallangan. Yuqori aniqlik va ishonchlilik bilan ajralib turadi.",
    description_ru: 'Fluke 87V — профессиональный мультиметр для работы в промышленной среде. Отличается высокой точностью и надёжностью.',
    category_id: catIds.olchash,
    brand_id: brandIds.fluke,
    sku: 'FL-87V',
    price_on_request: false,
    price: 1250000,
    currency: 'UZS',
    in_stock: true,
    is_featured: true,
    specs: {
      "DC Voltage": { value: "0.1 mV – 1000 V", value_ru: "0.1 мВ – 1000 В" },
      "AC Voltage": { value: "0.1 mV – 1000 V", value_ru: "0.1 мВ – 1000 В" },
      "DC Current": { value: "0.01 mA – 10 A", value_ru: "0.01 мА – 10 А" },
      "Resistance": { value: "0.1 Ω – 50 MΩ", value_ru: "0.1 Ом – 50 МОм" },
      "Protection": { value: "IP67", value_ru: "IP67" },
    },
    seo_title_uz: "Fluke 87V Raqamli Multimetr — O'lchash Asboblari | UNITED EPC",
    seo_title_ru: 'Цифровой мультиметр Fluke 87V — Измерительные приборы | UNITED EPC',
    seo_description_uz: "Fluke 87V professional raqamli multimetri. Industrial muhit uchun IP67 himoya darajasi.",
    seo_description_ru: 'Профессиональный цифровой мультиметр Fluke 87V. Защита IP67 для промышленной среды.',
    sort: 1,
  });

  await create(token, 'products', {
    status: 'published',
    name_uz: 'Siemens SIMATIC S7-1200 PLC',
    name_ru: 'ПЛК Siemens SIMATIC S7-1200',
    slug: 'siemens-s7-1200-plc',
    description_uz: "SIMATIC S7-1200 — kichik va o'rta avtomatlashtirish tizimlariga mo'ljallangan kompakt PLC. TIA Portal bilan to'liq integratsiya.",
    description_ru: 'SIMATIC S7-1200 — компактный ПЛК для малых и средних систем автоматизации. Полная интеграция с TIA Portal.',
    category_id: catIds.sanoat,
    brand_id: brandIds.siemens,
    sku: 'SM-S71200',
    price_on_request: true,
    in_stock: true,
    is_featured: true,
    specs: {
      "CPU": { value: "CPU 1214C", value_ru: "CPU 1214C" },
      "Digital Inputs": { value: "14 DI 24VDC", value_ru: "14 DI 24VDC" },
      "Digital Outputs": { value: "10 DO 24VDC", value_ru: "10 DO 24VDC" },
      "Analog Inputs": { value: "2 AI", value_ru: "2 AI" },
      "Communication": { value: "PROFINET, RS485", value_ru: "PROFINET, RS485" },
    },
    seo_title_uz: 'Siemens SIMATIC S7-1200 PLC — Sanoat Uskunalari | UNITED EPC',
    seo_title_ru: 'ПЛК Siemens SIMATIC S7-1200 — Промышленное оборудование | UNITED EPC',
    sort: 2,
  });

  await create(token, 'products', {
    status: 'published',
    name_uz: 'Bosch GBH 2-28 Perforator',
    name_ru: 'Перфоратор Bosch GBH 2-28',
    slug: 'bosch-gbh-2-28-perforator',
    description_uz: "GBH 2-28 — professional perforator, qurilish va ta'mirlash ishlarida keng qo'llaniladi. SDS-plus chuck tizimi.",
    description_ru: 'GBH 2-28 — профессиональный перфоратор для строительных и ремонтных работ. Система патрона SDS-plus.',
    category_id: catIds.sanoat,
    brand_id: brandIds.bosch,
    sku: 'BSH-GBH228',
    price_on_request: false,
    price: 890000,
    currency: 'UZS',
    in_stock: true,
    is_featured: true,
    specs: {
      "Power": { value: "880 W", value_ru: "880 Вт" },
      "Impact Energy": { value: "3.2 J", value_ru: "3.2 Дж" },
      "Chuck Type": { value: "SDS-plus", value_ru: "SDS-plus" },
      "Max Drill (Concrete)": { value: "28 mm", value_ru: "28 мм" },
      "Weight": { value: "2.9 kg", value_ru: "2.9 кг" },
    },
    seo_title_uz: 'Bosch GBH 2-28 Professional Perforator | UNITED EPC',
    seo_title_ru: 'Профессиональный перфоратор Bosch GBH 2-28 | UNITED EPC',
    sort: 3,
  });

  await create(token, 'products', {
    status: 'published',
    name_uz: 'Siemens 3RV2 Motor Himoya Kaliti',
    name_ru: 'Выключатель защиты двигателя Siemens 3RV2',
    slug: 'siemens-3rv2-motor-himoya',
    description_uz: "3RV2 seriyali motor himoya kaliti qisqa tutashuv va ortiqcha yuklanishdan himoya qiladi. Montaj oson, DIN-reykaga o'rnatiladi.",
    description_ru: 'Выключатель защиты двигателя серии 3RV2 защищает от коротких замыканий и перегрузок. Простой монтаж на DIN-рейку.',
    category_id: catIds.elektr,
    brand_id: brandIds.siemens,
    sku: 'SM-3RV2011',
    price_on_request: false,
    price: 320000,
    currency: 'UZS',
    in_stock: true,
    is_featured: false,
    specs: {
      "Current Range": { value: "0.45 – 0.63 A", value_ru: "0.45 – 0.63 А" },
      "Rated Voltage": { value: "690 V AC", value_ru: "690 В AC" },
      "Trip Class": { value: "CLASS 10", value_ru: "CLASS 10" },
      "Mounting": { value: "DIN rail", value_ru: "DIN-рейка" },
      "Protection": { value: "IP20", value_ru: "IP20" },
    },
    seo_title_uz: 'Siemens 3RV2 Motor Himoya Kaliti — Elektr Jihozlari | UNITED EPC',
    seo_title_ru: 'Выключатель защиты двигателя Siemens 3RV2 — Электрооборудование | UNITED EPC',
    sort: 4,
  });

  await create(token, 'products', {
    status: 'published',
    name_uz: 'Fluke 376 FC Qisqich Ampermetr',
    name_ru: 'Токоизмерительные клещи Fluke 376 FC',
    slug: 'fluke-376-fc-ampermetr',
    description_uz: "Fluke 376 FC — simsiz texnologiyaga ega professional qisqich ampermetr. iFlex toroidal zond bilan 2500 A gacha o'lchaydi.",
    description_ru: 'Fluke 376 FC — профессиональные токоизмерительные клещи с беспроводной технологией. Измерение до 2500 А с зондом iFlex.',
    category_id: catIds.olchash,
    brand_id: brandIds.fluke,
    sku: 'FL-376FC',
    price_on_request: false,
    price: 2100000,
    currency: 'UZS',
    in_stock: false,
    is_featured: true,
    specs: {
      "AC Current": { value: "0.1 A – 1000 A (2500 A with iFlex)", value_ru: "0.1 А – 1000 А (2500 А с iFlex)" },
      "DC Current": { value: "0.1 A – 1000 A", value_ru: "0.1 А – 1000 А" },
      "Wireless": { value: "Fluke Connect (Bluetooth)", value_ru: "Fluke Connect (Bluetooth)" },
      "Display": { value: "Backlit LCD", value_ru: "ЖК с подсветкой" },
      "Protection": { value: "CAT III 1000V", value_ru: "CAT III 1000V" },
    },
    seo_title_uz: "Fluke 376 FC Qisqich Ampermetr — O'lchash Asboblari | UNITED EPC",
    seo_title_ru: 'Токоизмерительные клещи Fluke 376 FC — Измерительные приборы | UNITED EPC',
    sort: 5,
  });

  // ── Banners ───────────────────────────────────────────────────────────────
  console.log('\n🖼   Creating banners...');

  await create(token, 'banners', {
    status: 'published',
    title_uz: "Professional sanoat uskunalari va o'lchash asboblari",
    title_ru: 'Профессиональное промышленное оборудование и измерительные приборы',
    subtitle_uz: "Bosch, Siemens, Fluke va boshqa yetakchi brendlarning rasmiy distribyutori",
    subtitle_ru: 'Официальный дистрибьютор Bosch, Siemens, Fluke и других ведущих брендов',
    link: '/uz/catalog',
    button_text_uz: "Katalogni ko'rish",
    button_text_ru: 'Смотреть каталог',
    sort: 1,
  });

  await create(token, 'banners', {
    status: 'published',
    title_uz: "Narxni so'rash — bepul va tez",
    title_ru: 'Запросить цену — бесплатно и быстро',
    subtitle_uz: "Mahsulot sahifasidan so'rov yuboring — 2 soat ichida javob beramiz",
    subtitle_ru: 'Отправьте заявку со страницы товара — ответим в течение 2 часов',
    link: '/uz/contact',
    button_text_uz: "So'rov yuborish",
    button_text_ru: 'Отправить заявку',
    sort: 2,
  });

  // ── Settings (singleton) ─────────────────────────────────────────────────
  console.log('\n⚙   Upserting settings...');
  {
    // Singleton: always PATCH /items/settings (Directus creates record if missing)
    const settingsData = {
      phone: '+998 71 200 00 00',
      phone_secondary: '+998 90 000 00 00',
      email: 'info@unitedepc.uz',
      address_uz: "Toshkent sh., Yunusobod t., Amir Temur ko'chasi 1",
      address_ru: 'г. Ташкент, р-н Юнусабад, ул. Амир Темур 1',
      telegram: 'https://t.me/unitedepc',
      instagram: 'https://instagram.com/unitedepc',
      working_hours_uz: "Dush-Shanba: 09:00-18:00",
      working_hours_ru: 'Пн-Сб: 09:00-18:00',
      about_short_uz: "UNITED EPC — O'zbekistonda sanoat uskunalari va o'lchash asboblarining yetakchi distribyutori. 10 yildan ortiq tajriba.",
      about_short_ru: 'UNITED EPC — ведущий дистрибьютор промышленного оборудования и измерительных приборов в Узбекистане. Более 10 лет опыта.',
    };
    const r = await api(token, 'PATCH', '/items/settings', settingsData);
    console.log(r.ok ? '  ✓  settings saved' : `  ✗  settings: ${r.raw.slice(0, 150)}`);
  }

  console.log('\n✅  Seed complete!');
  console.log('   Open http://localhost:8055/admin/content to verify data.');
  console.log('\n   Verify API:');
  console.log('   curl "http://localhost:8055/items/products?filter[status][_eq]=published&fields=id,name_uz,slug"');
}

main().catch((err) => { console.error('❌', err.message); process.exit(1); });
