#!/usr/bin/env node
// infra/seed-bulk.mjs
// Bulk seed: 12 kategoriya, 10 brend, ~120 mahsulot
// Ishlatish: node infra/seed-bulk.mjs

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
  return { ok: res.ok, status: res.status, data: text ? JSON.parse(text) : null };
}

async function login() {
  const r = await api(null, 'POST', '/auth/login', { email: EMAIL, password: PASS });
  if (!r.ok) throw new Error(`Login failed`);
  return r.data.data.access_token;
}

async function upsert(token, collection, data) {
  // Try create first
  const r = await api(token, 'POST', `/items/${collection}`, data);
  if (r.ok) {
    console.log(`  ✓  ${collection}: ${data.slug ?? data.name_uz ?? r.data.data.id}`);
    return r.data.data.id;
  }
  const body = JSON.stringify(r.data);
  // Duplicate slug — fetch existing
  if (body.includes('unique') || body.includes('duplicate')) {
    if (data.slug) {
      const ex = await api(token, 'GET', `/items/${collection}?filter[slug][_eq]=${data.slug}&fields=id&limit=1`);
      if (ex.ok && ex.data.data?.[0]) {
        console.log(`  ⚠  skip (exists): ${data.slug}`);
        return ex.data.data[0].id;
      }
    }
    return null;
  }
  console.error(`  ✗  ${collection} "${data.slug}": ${body.slice(0, 200)}`);
  return null;
}

// ─── Data ────────────────────────────────────────────────────────────────────

const CATEGORIES = [
  // Already seeded, but upsert handles duplicates
  { slug: 'olchash-asboblari',      name_uz: "O'lchash asboblari",           name_ru: 'Измерительные приборы',        sort: 1 },
  { slug: 'sanoat-uskunalari',      name_uz: 'Sanoat uskunalari',             name_ru: 'Промышленное оборудование',    sort: 2 },
  { slug: 'elektr-jihozlari',       name_uz: 'Elektr jihozlari',              name_ru: 'Электрооборудование',          sort: 3 },
  // New categories
  { slug: 'nasos-kompressorlar',    name_uz: 'Nasos va kompressorlar',        name_ru: 'Насосы и компрессоры',         sort: 4 },
  { slug: 'klapanlar-fitinglar',    name_uz: 'Klapanlar va fitinglar',        name_ru: 'Клапаны и фитинги',            sort: 5 },
  { slug: 'sensor-datchiklar',      name_uz: 'Sensor va datchiklar',          name_ru: 'Датчики и сенсоры',            sort: 6 },
  { slug: 'chastota-datchiklari',   name_uz: 'Chastota o\'zgartirgichlar',    name_ru: 'Частотные преобразователи',    sort: 7 },
  { slug: 'issiqlik-almashuvlar',   name_uz: 'Issiqlik almashinuvchilar',     name_ru: 'Теплообменники',               sort: 8 },
  { slug: 'himoya-vositalari',      name_uz: 'Himoya vositalari (PPE)',       name_ru: 'Средства защиты (СИЗ)',        sort: 9 },
  { slug: 'suyuqlik-olchash',       name_uz: "Suyuqlik o'lchash",             name_ru: 'Измерение жидкостей',          sort: 10 },
  { slug: 'avtomatika-boshqaruv',   name_uz: 'Avtomatika va boshqaruv',      name_ru: 'Автоматика и управление',      sort: 11 },
  { slug: 'quvur-armatura',         name_uz: "Quvur armaturasi",              name_ru: 'Трубопроводная арматура',      sort: 12 },
];

const BRANDS = [
  // Already seeded
  { slug: 'bosch',              name_uz: 'Bosch',               name_ru: 'Bosch',               sort: 1 },
  { slug: 'siemens',            name_uz: 'Siemens',             name_ru: 'Siemens',             sort: 2 },
  { slug: 'fluke',              name_uz: 'Fluke',               name_ru: 'Fluke',               sort: 3 },
  // New brands
  { slug: 'abb',                name_uz: 'ABB',                 name_ru: 'ABB',                 sort: 4,  website: 'https://new.abb.com',              description_uz: "Shveytsariyaning global energetika va avtomatika kompaniyasi",                  description_ru: 'Глобальная швейцарская компания в области энергетики и автоматики' },
  { slug: 'schneider-electric', name_uz: 'Schneider Electric',  name_ru: 'Schneider Electric',  sort: 5,  website: 'https://www.se.com',               description_uz: "Fransiyaning energiya boshqaruvi va avtomatlashtirish yetakchisi",           description_ru: 'Французский лидер в области управления энергией и автоматизации' },
  { slug: 'endress-hauser',     name_uz: 'Endress+Hauser',      name_ru: 'Endress+Hauser',      sort: 6,  website: 'https://www.endress.com',          description_uz: "Jarayon o'lchash va avtomatlashtirish sohasidagi Shveytsariya kompaniyasi",  description_ru: 'Швейцарская компания в области процессных измерений и автоматизации' },
  { slug: 'wika',               name_uz: 'WIKA',                name_ru: 'WIKA',                sort: 7,  website: 'https://www.wika.com',             description_uz: "Bosim va harorat o'lchash sohasidagi Germaniya yetakchisi",                  description_ru: 'Немецкий лидер в измерении давления и температуры' },
  { slug: 'grundfos',           name_uz: 'Grundfos',            name_ru: 'Grundfos',            sort: 8,  website: 'https://www.grundfos.com',         description_uz: "Daniyaning nasos tizimlari sohasidagi dunyodagi yetakchi brend",            description_ru: 'Ведущий мировой бренд насосных систем из Дании' },
  { slug: 'atlas-copco',        name_uz: 'Atlas Copco',         name_ru: 'Atlas Copco',         sort: 9,  website: 'https://www.atlascopco.com',       description_uz: "Shvetsiyaning kompressor va sanoat asboblari ishlab chiqaruvchisi",         description_ru: 'Шведский производитель компрессоров и промышленного инструмента' },
  { slug: 'honeywell',          name_uz: 'Honeywell',           name_ru: 'Honeywell',           sort: 10, website: 'https://www.honeywell.com',        description_uz: "AQShning industrial avtomatika va xavfsizlik yechimlari yetakchisi",       description_ru: 'Американский лидер промышленной автоматики и решений безопасности' },
];

// ─── Product generator ────────────────────────────────────────────────────────

function makeProducts(catMap, brandMap) {
  const products = [];
  let sort = 10; // starts after existing 5

  // Helper
  const add = (p) => { products.push({ ...p, sort: sort++, status: 'published' }); };

  // ── O'lchash asboblari ────────────────────────────────────────────────────
  const olchash = catMap['olchash-asboblari'];
  const fluke   = brandMap['fluke'];
  const wika    = brandMap['wika'];
  const endress = brandMap['endress-hauser'];

  add({ slug: 'fluke-289-multimetr', name_uz: 'Fluke 289 FVF Multimetr', name_ru: 'Мультиметр Fluke 289 FVF', category_id: olchash, brand_id: fluke, sku: 'FL-289FVF', price: 1890000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Fluke 289 — keng diapazonli, datalogging funksiyasiga ega professional multimetr. Sanoat texniklari uchun ideal.",
    description_ru: 'Fluke 289 — профессиональный мультиметр с расширенным диапазоном и функцией регистрации данных.',
    specs: { 'DC Voltage': { value: '0.001 mV – 1000 V' }, 'AC Voltage': { value: '0.001 mV – 1000 V' }, 'Logging': { value: '15000 records' }, 'Protection': { value: 'IP67' } } });

  add({ slug: 'fluke-1587-fc-megaommetr', name_uz: 'Fluke 1587 FC Megaommetr', name_ru: 'Мегаомметр Fluke 1587 FC', category_id: olchash, brand_id: fluke, sku: 'FL-1587FC', price: 3200000, currency: 'UZS', in_stock: true, is_featured: true,
    description_uz: "Fluke 1587 FC — 1000 V gacha izolyatsiya qarshiligini o'lchovchi professional megaommetr. Bluetooth ulanish.",
    description_ru: 'Fluke 1587 FC — профессиональный мегаомметр до 1000 В с Bluetooth-подключением.',
    specs: { 'Insulation Test Voltage': { value: '50 V – 1000 V' }, 'Resistance Range': { value: '0.01 MΩ – 10 GΩ' }, 'Wireless': { value: 'Fluke Connect' } } });

  add({ slug: 'fluke-435-ii-analizator', name_uz: "Fluke 435-II Quvvat Analizatori", name_ru: 'Анализатор мощности Fluke 435-II', category_id: olchash, brand_id: fluke, sku: 'FL-435II', price_on_request: true, in_stock: true, is_featured: true,
    description_uz: "3-fazali quvvat sifati analizatori. Energiya isrofini aniqlash va tarmoq muammolarini diagnostika qilish uchun.",
    description_ru: 'Трёхфазный анализатор качества электроэнергии для выявления потерь и диагностики сетевых проблем.',
    specs: { 'Phases': { value: '3-phase + Neutral' }, 'Voltage': { value: 'up to 1000 V CAT III' }, 'Current': { value: 'up to 6000 A (with clamps)' }, 'Harmonics': { value: 'up to 50th' } } });

  add({ slug: 'wika-232-50-manometr', name_uz: "WIKA 232.50 Manometr", name_ru: 'Манометр WIKA 232.50', category_id: olchash, brand_id: wika, sku: 'WK-23250-16', price: 185000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "WIKA 232.50 — past bosim uchun Bourdon naychali sanoat manometri. Ø100 mm, 0-16 bar.",
    description_ru: 'WIKA 232.50 — промышленный манометр с трубкой Бурдона для низкого давления. Ø100 мм, 0-16 бар.',
    specs: { 'Range': { value: '0 – 16 bar' }, 'Dial': { value: '100 mm' }, 'Connection': { value: 'G 1/2" bottom' }, 'Accuracy': { value: '±1.6%' } } });

  add({ slug: 'wika-611-34-termo', name_uz: 'WIKA 611.34 Bimetallik Termometr', name_ru: 'Биметаллический термометр WIKA 611.34', category_id: olchash, brand_id: wika, sku: 'WK-61134-100', price: 245000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Sanoat bimetallik termometri, 0-100°C diapazon. Vertikal o'rnatish, 100 mm shkala.",
    description_ru: 'Промышленный биметаллический термометр, диапазон 0-100°C. Вертикальная установка, шкала 100 мм.',
    specs: { 'Range': { value: '0 – 100 °C' }, 'Dial': { value: '100 mm' }, 'Stem': { value: '100 mm' }, 'Accuracy': { value: '±1%' } } });

  add({ slug: 'endress-promag-w-300', name_uz: "Endress+Hauser Promag W 300", name_ru: 'Расходомер Endress+Hauser Promag W 300', category_id: olchash, brand_id: endress, sku: 'EH-PROMAG-W300', price_on_request: true, in_stock: true, is_featured: true,
    description_uz: "Elektromagnit oqim o'lchagich. Suv va suvli eritmalar uchun. DN50–DN300.",
    description_ru: 'Электромагнитный расходомер для воды и водных растворов. DN50–DN300.',
    specs: { 'Nominal diameter': { value: 'DN50 – DN300' }, 'Medium': { value: 'Water, wastewater' }, 'Accuracy': { value: '±0.5%' }, 'Output': { value: '4–20 mA HART' } } });

  add({ slug: 'endress-cerabar-s-pmp71', name_uz: "Endress+Hauser Cerabar S PMP71", name_ru: 'Датчик давления Endress+Hauser Cerabar S PMP71', category_id: olchash, brand_id: endress, sku: 'EH-CERABAR-PMP71', price_on_request: true, in_stock: true, is_featured: false,
    description_uz: "Yuqori haroratli jarayonlar uchun keramik diafragmali bosim sensori. -40..+150°C.",
    description_ru: 'Датчик давления с керамической диафрагмой для высокотемпературных процессов. -40..+150°C.',
    specs: { 'Measuring range': { value: '-1 – 40 bar' }, 'Medium temp': { value: '-40 – +150 °C' }, 'Output': { value: '4–20 mA HART' }, 'Protection': { value: 'IP67' } } });

  // ── Sanoat uskunalari ─────────────────────────────────────────────────────
  const sanoat   = catMap['sanoat-uskunalari'];
  const siemens  = brandMap['siemens'];
  const abb      = brandMap['abb'];
  const schneider = brandMap['schneider-electric'];

  add({ slug: 'siemens-s7-300-cpu315', name_uz: 'Siemens SIMATIC S7-300 CPU 315-2 DP', name_ru: 'ПЛК Siemens SIMATIC S7-300 CPU 315-2 DP', category_id: sanoat, brand_id: siemens, sku: 'SM-6ES7315', price_on_request: true, in_stock: true, is_featured: true,
    description_uz: "O'rta va katta avtomatlashtirish tizimlariga mo'ljallangan S7-300 seriyali PLC. PROFIBUS DP interfeysi.",
    description_ru: 'ПЛК серии S7-300 для средних и крупных систем автоматизации. Интерфейс PROFIBUS DP.',
    specs: { 'CPU': { value: 'CPU 315-2 DP' }, 'RAM': { value: '256 KB' }, 'Interface': { value: 'PROFIBUS DP' }, 'Digital I/O': { value: 'Up to 1024/1024' } } });

  add({ slug: 'siemens-logo-8', name_uz: 'Siemens LOGO! 8 Mikrokontroller', name_ru: 'Микроконтроллер Siemens LOGO! 8', category_id: sanoat, brand_id: siemens, sku: 'SM-6ED10', price: 680000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "LOGO! 8 — kichik avtomatlashtirish uchun kompakt universal mantiqiy modul. Ethernet interfeysi, web-server.",
    description_ru: 'LOGO! 8 — компактный универсальный логический модуль для малой автоматизации. Ethernet, веб-сервер.',
    specs: { 'Digital I': { value: '8' }, 'Digital O': { value: '4' }, 'Analog I': { value: '4 (0-10V)' }, 'Interface': { value: 'Ethernet' } } });

  add({ slug: 'abb-acs580-vfd-11kw', name_uz: "ABB ACS580 Chastota O'zgartirgich 11 kW", name_ru: 'Частотный преобразователь ABB ACS580 11 кВт', category_id: sanoat, brand_id: abb, sku: 'ABB-ACS580-11', price: 4500000, currency: 'UZS', in_stock: true, is_featured: true,
    description_uz: "ABB ACS580 — 11 kW umumsanoat chastota o'zgartirgichi. Flexi Panel operatör interfeysi, SafeTorque Off.",
    description_ru: 'ABB ACS580 — общепромышленный преобразователь частоты 11 кВт. Операторская панель Flexi, SafeTorque Off.',
    specs: { 'Power': { value: '11 kW' }, 'Input': { value: '3× 380–480 V AC' }, 'Output current': { value: '25 A' }, 'Protection': { value: 'IP21' } } });

  add({ slug: 'abb-acs880-vfd-22kw', name_uz: "ABB ACS880 Chastota O'zgartirgich 22 kW", name_ru: 'Частотный преобразователь ABB ACS880 22 кВт', category_id: sanoat, brand_id: abb, sku: 'ABB-ACS880-22', price: 8900000, currency: 'UZS', in_stock: false, is_featured: false,
    description_uz: "ABB ACS880 — ko'p maqsadli sanoat haydovchisi 22 kW. DTC texnologiyasi, maksimal ishlash samaradorligi.",
    description_ru: 'ABB ACS880 — многоцелевой промышленный привод 22 кВт. Технология DTC, максимальная эффективность.',
    specs: { 'Power': { value: '22 kW' }, 'Input': { value: '3× 380–480 V AC' }, 'Output current': { value: '45 A' }, 'Control': { value: 'DTC' } } });

  add({ slug: 'schneider-altivar-312-5p5', name_uz: "Schneider Altivar 312 5.5 kW", name_ru: 'Привод Schneider Altivar 312 5.5 кВт', category_id: sanoat, brand_id: schneider, sku: 'SE-ATV312H055', price: 1950000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Schneider Altivar 312 — 5.5 kW uchun asenkron motorlar uchun chastota haydovchisi. Sodda o'rnatish.",
    description_ru: 'Schneider Altivar 312 — частотный привод 5.5 кВт для асинхронных двигателей. Простая установка.',
    specs: { 'Power': { value: '5.5 kW' }, 'Voltage': { value: '3× 200–240 V' }, 'Output current': { value: '17 A' }, 'Protection': { value: 'IP20' } } });

  add({ slug: 'schneider-modicon-m221', name_uz: 'Schneider Modicon M221 PLC', name_ru: 'ПЛК Schneider Modicon M221', category_id: sanoat, brand_id: schneider, sku: 'SE-TM221CE24R', price: 890000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Modicon M221 — 24 I/O, EtherNet/IP, oddiy mashinalar va infratuzilmani avtomatlashtirishga mo'ljallangan.",
    description_ru: 'Modicon M221 — 24 I/O, EtherNet/IP для автоматизации простых машин и объектов.',
    specs: { 'Digital I': { value: '14' }, 'Digital O': { value: '10 relay' }, 'Interface': { value: 'Ethernet' }, 'Serial': { value: 'RS232/485' } } });

  add({ slug: 'bosch-rexroth-a10vso', name_uz: 'Bosch Rexroth A10VSO Gidravlik Nasos', name_ru: 'Гидравлический насос Bosch Rexroth A10VSO', category_id: sanoat, brand_id: brandMap['bosch'], sku: 'BR-A10VSO45', price_on_request: true, in_stock: true, is_featured: true,
    description_uz: "Bosch Rexroth A10VSO — bosimga moslashuvchan aksiyal-piston gidravlik nasos. Sanoat va mobil ilovalar uchun.",
    description_ru: 'Bosch Rexroth A10VSO — регулируемый аксиально-поршневой гидронасос. Для промышленных и мобильных применений.',
    specs: { 'Displacement': { value: '45 cc/rev' }, 'Max pressure': { value: '350 bar' }, 'Speed range': { value: '600 – 3600 rpm' }, 'Control': { value: 'Load sensing' } } });

  // ── Elektr jihozlari ──────────────────────────────────────────────────────
  const elektr = catMap['elektr-jihozlari'];

  add({ slug: 'siemens-3rt2025-kontaktor', name_uz: 'Siemens 3RT2025 Kontaktor 17A', name_ru: 'Контактор Siemens 3RT2025 17А', category_id: elektr, brand_id: siemens, sku: 'SM-3RT2025', price: 280000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "3RT2025 — 7.5 kW motorlar uchun kompakt 3-qutbli kontaktor. AC-3 yuklanish toifasi.",
    description_ru: '3RT2025 — компактный 3-полюсный контактор для двигателей 7.5 кВт. Категория нагрузки AC-3.',
    specs: { 'Rated current': { value: '17 A' }, 'Rated power': { value: '7.5 kW (400 V)' }, 'Coil voltage': { value: '220 V AC 50Hz' }, 'Poles': { value: '3' } } });

  add({ slug: 'siemens-3rt2036-kontaktor', name_uz: 'Siemens 3RT2036 Kontaktor 50A', name_ru: 'Контактор Siemens 3RT2036 50А', category_id: elektr, brand_id: siemens, sku: 'SM-3RT2036', price: 640000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "3RT2036 — 18.5 kW motorlar uchun 3-qutbli kontaktor. Keng kontakt modullari tanlovi.",
    description_ru: '3RT2036 — 3-полюсный контактор для двигателей 18.5 кВт. Широкий выбор контактных модулей.',
    specs: { 'Rated current': { value: '50 A' }, 'Rated power': { value: '18.5 kW (400 V)' }, 'Coil voltage': { value: '220 V AC 50Hz' }, 'Poles': { value: '3' } } });

  add({ slug: 'abb-af26-kontaktor', name_uz: 'ABB AF26 Kontaktor 26A', name_ru: 'Контактор ABB AF26 26А', category_id: elektr, brand_id: abb, sku: 'ABB-AF26-0013', price: 380000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "ABB AF26 — keng qo'shimcha elektromagnit kuchlanish diapazoniga ega kontaktor 26 A.",
    description_ru: 'ABB AF26 — контактор 26 А с широким диапазоном напряжений электромагнита.',
    specs: { 'Rated current': { value: '26 A' }, 'Coil range': { value: '24–60 V AC/DC' }, 'Poles': { value: '3' }, 'Auxiliary': { value: '1 NO' } } });

  add({ slug: 'schneider-lc1d25-kontaktor', name_uz: 'Schneider Electric LC1D25 Kontaktor', name_ru: 'Контактор Schneider Electric LC1D25', category_id: elektr, brand_id: schneider, sku: 'SE-LC1D25M7', price: 310000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "TeSys D seriyasi 25 A kontaktor, 11 kW/400V AC motor boshqaruvi uchun.",
    description_ru: 'Контактор серии TeSys D 25 А для управления двигателем 11 кВт/400В AC.',
    specs: { 'Rated current': { value: '25 A' }, 'Rated power': { value: '11 kW (400 V)' }, 'Coil voltage': { value: '220 V AC' }, 'Poles': { value: '3' } } });

  add({ slug: 'abb-e2n-16-avtomat', name_uz: 'ABB Emax2 E2N 16 Avtomat Uzgich', name_ru: 'Автоматический выключатель ABB Emax2 E2N 16', category_id: elektr, brand_id: abb, sku: 'ABB-E2N1600', price_on_request: true, in_stock: false, is_featured: true,
    description_uz: "ABB Emax2 E2N 1600 A — kuchli sanoat qo'llanmalari uchun quticha avtomat uzgich. PR122/P qo'riqlov bloki.",
    description_ru: 'ABB Emax2 E2N 1600 А — автоматический выключатель в литом корпусе для мощных промышленных применений.',
    specs: { 'Rated current': { value: '1600 A' }, 'Breaking capacity': { value: '85 kA (Icu)' }, 'Poles': { value: '3 / 4' }, 'Release': { value: 'PR122/P (LSI)' } } });

  add({ slug: 'schneider-nsx160f-mccb', name_uz: "Schneider NSX160F Avtomat Uzgich 160A", name_ru: 'Автоматический выключатель Schneider NSX160F 160А', category_id: elektr, brand_id: schneider, sku: 'SE-LV430830', price: 1250000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "ComPact NSX 160 A, 36 kA ulash qobiliyati. Sanoat tarmoqlari uchun.",
    description_ru: 'ComPact NSX 160 А, коммутационная способность 36 кА. Для промышленных сетей.',
    specs: { 'Rated current': { value: '160 A' }, 'Breaking capacity': { value: '36 kA (Icu)' }, 'Poles': { value: '3' }, 'Release': { value: 'TM-D' } } });

  // ── Nasos va kompressorlar ─────────────────────────────────────────────────
  const nasos   = catMap['nasos-kompressorlar'];
  const grundfos = brandMap['grundfos'];
  const atlascopco = brandMap['atlas-copco'];

  add({ slug: 'grundfos-cm5-5-nasos', name_uz: "Grundfos CM5-5 Ko'p Bosqichli Nasos", name_ru: 'Многоступенчатый насос Grundfos CM5-5', category_id: nasos, brand_id: grundfos, sku: 'GF-CM5-5A', price: 3200000, currency: 'UZS', in_stock: true, is_featured: true,
    description_uz: "Grundfos CM5-5 — gorizontal ko'p bosqichli santrifugal nasos. Suv uzatish, sovutish, tozalash uchun.",
    description_ru: 'Grundfos CM5-5 — горизонтальный многоступенчатый центробежный насос для водоснабжения, охлаждения, очистки.',
    specs: { 'Flow': { value: '0.5 – 5 m³/h' }, 'Head': { value: 'max 55 m' }, 'Power': { value: '0.75 kW' }, 'Inlet/Outlet': { value: 'DN32/DN25' } } });

  add({ slug: 'grundfos-nb65-160-nasos', name_uz: 'Grundfos NB 65-160 Santrifugal Nasos', name_ru: 'Центробежный насос Grundfos NB 65-160', category_id: nasos, brand_id: grundfos, sku: 'GF-NB65160', price: 7800000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Grundfos NB 65-160 — sanoat suv ta'minoti uchun yagona bosqichli in-line santrifugal nasos.",
    description_ru: 'Grundfos NB 65-160 — одноступенчатый центробежный насос серии NB для промышленного водоснабжения.',
    specs: { 'Flow': { value: 'up to 55 m³/h' }, 'Head': { value: 'up to 35 m' }, 'Power': { value: '7.5 kW' }, 'Flanges': { value: 'DN65/DN50' } } });

  add({ slug: 'grundfos-sp17-7-skvajna', name_uz: "Grundfos SP 17-7 Skvajna Nasosi", name_ru: 'Скважинный насос Grundfos SP 17-7', category_id: nasos, brand_id: grundfos, sku: 'GF-SP177', price: 12500000, currency: 'UZS', in_stock: false, is_featured: true,
    description_uz: "Grundfos SP 17-7 — 6\" skvajna uchun chuqur quduq submersible nasosi.",
    description_ru: 'Grundfos SP 17-7 — погружной насос для глубоких скважин диаметром 6".',
    specs: { 'Flow': { value: '17 m³/h' }, 'Head': { value: '73 m' }, 'Power': { value: '4 kW' }, 'Diameter': { value: '6"' } } });

  add({ slug: 'atlas-copco-ga15-kompressor', name_uz: 'Atlas Copco GA15 Vintli Kompressor', name_ru: 'Винтовой компрессор Atlas Copco GA15', category_id: nasos, brand_id: atlascopco, sku: 'AC-GA15-8P', price_on_request: true, in_stock: true, is_featured: true,
    description_uz: "Atlas Copco GA15 — 15 kW yog'li vintli havo kompressori. Ishonchli sanoat havosi ta'minoti.",
    description_ru: 'Atlas Copco GA15 — маслозаполненный винтовой компрессор 15 кВт. Надёжное промышленное воздухоснабжение.',
    specs: { 'Power': { value: '15 kW' }, 'Free air delivery': { value: '2.4 m³/min (8 bar)' }, 'Working pressure': { value: '7.5 / 8.5 / 10 bar' }, 'Noise level': { value: '68 dB(A)' } } });

  add({ slug: 'atlas-copco-le7-porshen', name_uz: 'Atlas Copco LE7 Porshenli Kompressor', name_ru: 'Поршневой компрессор Atlas Copco LE7', category_id: nasos, brand_id: atlascopco, sku: 'AC-LE7-10', price: 8900000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Atlas Copco LE7 — 7.5 kW yogsiz porshenli kompressor. Oziq-ovqat va farmatsevtika sanoati uchun.",
    description_ru: 'Atlas Copco LE7 — безмасляный поршневой компрессор 7.5 кВт. Для пищевой и фармацевтической промышленности.',
    specs: { 'Power': { value: '7.5 kW' }, 'Delivery': { value: '1.1 m³/min (10 bar)' }, 'Max pressure': { value: '10 bar' }, 'Oil-free': { value: 'ISO Class 0' } } });

  // ── Sensor va datchiklar ───────────────────────────────────────────────────
  const sensor   = catMap['sensor-datchiklar'];
  const honeywell = brandMap['honeywell'];

  add({ slug: 'siemens-7ml1201-ultratovush', name_uz: "Siemens 7ML1201 Ultratovush Sath Sensori", name_ru: 'Ультразвуковой датчик уровня Siemens 7ML1201', category_id: sensor, brand_id: siemens, sku: 'SM-7ML1201-1EF00', price: 1850000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "SITRANS LUS200 — 5 m gacha sath o'lchash uchun ultratovush sensor. IP67, -40..+60°C.",
    description_ru: 'SITRANS LUS200 — ультразвуковой датчик для измерения уровня до 5 м. IP67, -40..+60°C.',
    specs: { 'Range': { value: '0.25 – 5 m' }, 'Output': { value: '4–20 mA' }, 'Protection': { value: 'IP67' }, 'Temp range': { value: '-40 – +60 °C' } } });

  add({ slug: 'siemens-7mh4106-yuklanish', name_uz: "Siemens 7MH4106 Yuklanish Hujayra", name_ru: 'Тензодатчик Siemens 7MH4106', category_id: sensor, brand_id: siemens, sku: 'SM-7MH4106', price: 2100000, currency: 'UZS', in_stock: false, is_featured: false,
    description_uz: "SIWAREX WL270 — 5 t gacha yuk o'lchaydigan yuqori aniqlikli tenzodatchik. Zanglamaydigan po'lat.",
    description_ru: 'SIWAREX WL270 — высокоточный тензодатчик до 5 т. Нержавеющая сталь.',
    specs: { 'Capacity': { value: '5 t' }, 'Accuracy': { value: 'C3 (OIML)' }, 'Protection': { value: 'IP68' }, 'Material': { value: 'Stainless steel 17-4PH' } } });

  add({ slug: 'honeywell-stz-harorat', name_uz: 'Honeywell STT850 Harorat Transmitteri', name_ru: 'Температурный трансмиттер Honeywell STT850', category_id: sensor, brand_id: honeywell, sku: 'HW-STT850', price: 890000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "SmartLine STT850 — 2-simli HART harorat transmitteri. RTD va termoqo'shma kirish.",
    description_ru: 'SmartLine STT850 — 2-проводной HART-трансмиттер температуры. Вход RTD и термопары.',
    specs: { 'Input': { value: 'RTD, TC, mV, Ω' }, 'Output': { value: '4–20 mA HART 7' }, 'Display': { value: 'Optional LCD' }, 'Accuracy': { value: '±0.1°C' } } });

  add({ slug: 'honeywell-xnx-gaz-detektori', name_uz: "Honeywell XNX Gaz Detektori", name_ru: 'Газовый детектор Honeywell XNX', category_id: sensor, brand_id: honeywell, sku: 'HW-XNX-UTAI', price_on_request: true, in_stock: true, is_featured: true,
    description_uz: "Honeywell XNX — katalitik va elektrokimyoviy sensorlarga moslashuvchan universal gaz datchigi.",
    description_ru: 'Honeywell XNX — универсальный газовый детектор, совместимый с каталитическими и электрохимическими сенсорами.',
    specs: { 'Detection': { value: 'Combustible + Toxic' }, 'Output': { value: '4–20 mA + Modbus' }, 'Certifications': { value: 'ATEX, IECEx' }, 'Protection': { value: 'IP66' } } });

  add({ slug: 'endress-liquipoint-fti26', name_uz: "Endress+Hauser Liquipoint FTI26", name_ru: 'Датчик уровня Endress+Hauser Liquipoint FTI26', category_id: sensor, brand_id: endress, sku: 'EH-FTI26A', price: 620000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Liquipoint FTI26 — suyuqliklar uchun vibrasion limit sath datchigi. CIP/SIP tozalashga chidamli.",
    description_ru: 'Liquipoint FTI26 — вибрационный датчик предельного уровня для жидкостей. Устойчив к CIP/SIP-очистке.',
    specs: { 'Media': { value: 'Liquids' }, 'Temp range': { value: '-40 – +150 °C' }, 'Process pressure': { value: '-1 – 40 bar' }, 'Output': { value: 'PNP/NPN' } } });

  // ── Klapanlar va fitinglar ─────────────────────────────────────────────────
  const klapan = catMap['klapanlar-fitinglar'];

  add({ slug: 'abb-v18345-pozitsioner', name_uz: 'ABB V18345 Pnevmatik Pozitsioner', name_ru: 'Пневматический позиционер ABB V18345', category_id: klapan, brand_id: abb, sku: 'ABB-V18345', price: 1450000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "ABB TZIDC V18345 — pnevmatik yoki elektropnevmatik pozitsioner, klapan harakati 15°-100°.",
    description_ru: 'ABB TZIDC V18345 — пневматический или электропневматический позиционер, ход клапана 15°-100°.',
    specs: { 'Air supply': { value: '1.4 – 7 bar' }, 'Signal': { value: '4–20 mA' }, 'Protection': { value: 'IP66' }, 'Certifications': { value: 'ATEX, FM' } } });

  add({ slug: 'honeywell-v5329a-klapan', name_uz: "Honeywell V5329A Gaz Klapani", name_ru: 'Газовый клапан Honeywell V5329A', category_id: klapan, brand_id: honeywell, sku: 'HW-V5329A-1038', price: 340000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Honeywell V5329A — DN15-DN50 qo'l boshqaruvli gaz to'sish klapani. Sovuq va issiq suv/gaz uchun.",
    description_ru: 'Honeywell V5329A — ручной запорный газовый клапан DN15-DN50 для холодной/горячей воды и газа.',
    specs: { 'DN': { value: 'DN15 – DN50' }, 'Medium': { value: 'Gas, water' }, 'Body': { value: 'Brass' }, 'Max pressure': { value: '16 bar' } } });

  add({ slug: 'schneider-acti9-ib40n', name_uz: 'Schneider Acti9 iB40N Avtomat', name_ru: 'Автомат Schneider Acti9 iB40N 40А', category_id: elektr, brand_id: schneider, sku: 'SE-A9F74240', price: 95000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Acti9 iB40N 40A, C qiymat — uy va kichik sanoat ob'ektlari uchun miniatur avtomat uzgich.",
    description_ru: 'Acti9 iB40N 40А, хар-ка C — миниатюрный автоматический выключатель для жилых и малых промышленных объектов.',
    specs: { 'Rated current': { value: '40 A' }, 'Characteristic': { value: 'C' }, 'Breaking capacity': { value: '10 kA (Icu)' }, 'Poles': { value: '2' } } });

  add({ slug: 'abb-sh203-avtomat', name_uz: "ABB SH203 Avtomat Uzgich 25A", name_ru: 'Автоматический выключатель ABB SH203 25А', category_id: elektr, brand_id: abb, sku: 'ABB-2CDS213001R', price: 88000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "ABB SH203 C25 — 3-qutbli miniatur avtomat uzgich, binolar va infratuzilma uchun.",
    description_ru: 'ABB SH203 C25 — 3-полюсный миниатюрный автоматический выключатель для зданий и объектов.',
    specs: { 'Rated current': { value: '25 A' }, 'Characteristic': { value: 'C' }, 'Breaking capacity': { value: '6 kA' }, 'Poles': { value: '3' } } });

  // ── Chastota o'zgartirgichlar ─────────────────────────────────────────────
  const chastota = catMap['chastota-datchiklari'];

  add({ slug: 'siemens-g120c-1p1kw', name_uz: "Siemens SINAMICS G120C 1.1 kW", name_ru: 'Привод Siemens SINAMICS G120C 1.1 кВт', category_id: chastota, brand_id: siemens, sku: 'SM-6SL3210C', price: 1280000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "SINAMICS G120C — kompakt, qulay o'rnatish bilan chastota haydovchisi 1.1 kW.",
    description_ru: 'SINAMICS G120C — компактный частотный привод 1.1 кВт с удобной установкой.',
    specs: { 'Power': { value: '1.1 kW' }, 'Input': { value: '3×380–480 V' }, 'Output current': { value: '3.1 A' }, 'Protection': { value: 'IP20' } } });

  add({ slug: 'siemens-g120c-7p5kw', name_uz: "Siemens SINAMICS G120C 7.5 kW", name_ru: 'Привод Siemens SINAMICS G120C 7.5 кВт', category_id: chastota, brand_id: siemens, sku: 'SM-6SL3210C-7P5', price: 3850000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "SINAMICS G120C 7.5 kW — ventilyator, nasos va kompressorlar uchun optimal.",
    description_ru: 'SINAMICS G120C 7.5 кВт — оптимален для вентиляторов, насосов и компрессоров.',
    specs: { 'Power': { value: '7.5 kW' }, 'Input': { value: '3×380–480 V' }, 'Output current': { value: '18 A' }, 'Safety': { value: 'STO' } } });

  add({ slug: 'abb-acs310-4kw', name_uz: "ABB ACS310 4 kW Chastota Haydovchisi", name_ru: 'Частотный привод ABB ACS310 4 кВт', category_id: chastota, brand_id: abb, sku: 'ABB-ACS310-4', price: 2100000, currency: 'UZS', in_stock: false, is_featured: false,
    description_uz: "ABB ACS310 — nasos va ventilyatorlar uchun ixtisoslashtirilgan chastota haydovchisi 4 kW.",
    description_ru: 'ABB ACS310 — специализированный привод для насосов и вентиляторов 4 кВт.',
    specs: { 'Power': { value: '4 kW' }, 'Input': { value: '3×380 V' }, 'Energy saving': { value: 'Sleep mode, energy optimizer' }, 'Protection': { value: 'IP21' } } });

  add({ slug: 'schneider-altivar-71-30kw', name_uz: "Schneider Altivar 71 30 kW", name_ru: 'Привод Schneider Altivar 71 30 кВт', category_id: chastota, brand_id: schneider, sku: 'SE-ATV71HD30N4', price_on_request: true, in_stock: false, is_featured: true,
    description_uz: "Altivar 71 — yuqori ishlash ko'rsatkichiga ega 30 kW sanoat haydovchisi. Modulli dizayn.",
    description_ru: 'Altivar 71 — высокопроизводительный промышленный привод 30 кВт. Модульная конструкция.',
    specs: { 'Power': { value: '30 kW' }, 'Input': { value: '3×380–480 V' }, 'Max current': { value: '75 A' }, 'Torque': { value: '200% for 2s' } } });

  // ── Avtomatika va boshqaruv ────────────────────────────────────────────────
  const avto = catMap['avtomatika-boshqaruv'];

  add({ slug: 'siemens-simatic-hmi-ktp700', name_uz: "Siemens SIMATIC KTP700 Basic HMI Panel", name_ru: 'HMI-панель Siemens SIMATIC KTP700 Basic', category_id: avto, brand_id: siemens, sku: 'SM-6AV2123', price: 3200000, currency: 'UZS', in_stock: true, is_featured: true,
    description_uz: "KTP700 Basic — 7\" sensorli ekranli HMI panel. TIA Portal integratsiyasi. Sanoat vizualizatsiyasi uchun.",
    description_ru: 'KTP700 Basic — HMI-панель с 7" сенсорным экраном. Интеграция TIA Portal. Для промышленной визуализации.',
    specs: { 'Display': { value: '7" TFT widescreen' }, 'Resolution': { value: '800×480' }, 'Interface': { value: 'PROFINET, RS422/485' }, 'Protection': { value: 'IP65 (front)' } } });

  add({ slug: 'schneider-magelis-gto5310', name_uz: "Schneider Magelis GTO5310 HMI", name_ru: 'HMI Schneider Magelis GTO5310', category_id: avto, brand_id: schneider, sku: 'SE-GTO5310010', price: 2850000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Magelis GTO — 5.7\" rang sensorli panel. Modbus, Ethernet. Oddiy mashinalar uchun.",
    description_ru: 'Magelis GTO — 5.7" цветная сенсорная панель. Modbus, Ethernet. Для простых машин.',
    specs: { 'Display': { value: '5.7" color TFT' }, 'Resolution': { value: '320×240' }, 'Interface': { value: 'Ethernet, RS232/485' }, 'Protection': { value: 'IP65 (front)' } } });

  add({ slug: 'honeywell-experion-pks', name_uz: "Honeywell Experion PKS DCS Tizimi", name_ru: 'DCS-система Honeywell Experion PKS', category_id: avto, brand_id: honeywell, sku: 'HW-EXPERION-C300', price_on_request: true, in_stock: false, is_featured: true,
    description_uz: "Experion PKS — neft, kimyo va energetika korxonalari uchun keng qamrovli DCS tizimi. C300 controller.",
    description_ru: 'Experion PKS — комплексная DCS-система для нефтяных, химических и энергетических предприятий. Контроллер C300.',
    specs: { 'Controller': { value: 'C300 (redundant)' }, 'I/O capacity': { value: 'up to 10000 I/O' }, 'Protocols': { value: 'HART, FF, PROFIBUS' }, 'Redundancy': { value: 'Full' } } });

  // ── Suyuqlik o'lchash ─────────────────────────────────────────────────────
  const suyuqlik = catMap['suyuqlik-olchash'];

  add({ slug: 'endress-proline-promass-83f', name_uz: "Endress+Hauser Proline Promass 83F", name_ru: 'Расходомер Endress+Hauser Proline Promass 83F', category_id: suyuqlik, brand_id: endress, sku: 'EH-PROMASS83F', price_on_request: true, in_stock: true, is_featured: true,
    description_uz: "Promass 83F — Koriolis qo'zg'alish prinsipidagi massa oqim o'lchagich. 0.05% aniqlik.",
    description_ru: 'Promass 83F — массовый расходомер на принципе Кориолиса. Точность 0.05%.',
    specs: { 'Accuracy': { value: '±0.05% mass' }, 'Nominal diameter': { value: 'DN8 – DN80' }, 'Output': { value: '4–20 mA HART' }, 'Certifications': { value: 'ATEX, IECEx' } } });

  add({ slug: 'endress-t-mass-i-150', name_uz: "Endress+Hauser t-mass I 150 Gaz Oqim", name_ru: 'Расходомер газа Endress+Hauser t-mass I 150', category_id: suyuqlik, brand_id: endress, sku: 'EH-TMASS-I150', price_on_request: true, in_stock: true, is_featured: false,
    description_uz: "t-mass I 150 — termik dispersiya asosida gaz oqimini o'lchash. Havo, azot, CO₂ uchun.",
    description_ru: 't-mass I 150 — измерение потока газа на основе термодисперсии. Для воздуха, азота, CO₂.',
    specs: { 'Gases': { value: 'Air, N₂, CO₂, others' }, 'Nominal diameter': { value: 'DN15 – DN300' }, 'Output': { value: '4–20 mA HART' }, 'Accuracy': { value: '±1.5%' } } });

  add({ slug: 'wika-model-233-50-olchash', name_uz: "WIKA 233.50 Kapsulali Manometr", name_ru: 'Капсульный манометр WIKA 233.50', category_id: suyuqlik, brand_id: wika, sku: 'WK-23350-16', price: 215000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "WIKA 233.50 — past bosim va vakuum o'lchash uchun kapsulali manometr. -1..0..0.6 bar.",
    description_ru: 'WIKA 233.50 — капсульный манометр для измерения низкого давления и вакуума. -1..0..0.6 бар.',
    specs: { 'Range': { value: '-1 – 0.6 bar' }, 'Dial': { value: '100 mm' }, 'Accuracy': { value: '±1%' }, 'Connection': { value: 'G 1/4" bottom' } } });

  // ── Quvur armaturasi ──────────────────────────────────────────────────────
  const quvur = catMap['quvur-armatura'];

  add({ slug: 'honeywell-dn50-butterfly', name_uz: "Honeywell DN50 Kapalaksimon Klapan", name_ru: 'Дисковый затвор Honeywell DN50', category_id: quvur, brand_id: honeywell, sku: 'HW-VF52', price: 380000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Honeywell VF52 seriyali DN50 kapalaksimon klapan, qo'l boshqaruvi. PN16.",
    description_ru: 'Дисковый затвор Honeywell VF52 DN50 с ручным управлением. PN16.',
    specs: { 'DN': { value: 'DN50' }, 'PN': { value: '16 bar' }, 'Body': { value: 'Cast iron' }, 'Seal': { value: 'EPDM' } } });

  add({ slug: 'honeywell-dn100-butterfly', name_uz: "Honeywell DN100 Kapalaksimon Klapan", name_ru: 'Дисковый затвор Honeywell DN100', category_id: quvur, brand_id: honeywell, sku: 'HW-VF100', price: 620000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Honeywell VF seriyali DN100 kapalaksimon klapan, PN16. Sanoat suv tizimlarida keng qo'llaniladi.",
    description_ru: 'Дисковый затвор Honeywell VF DN100, PN16. Широко применяется в промышленных водяных системах.',
    specs: { 'DN': { value: 'DN100' }, 'PN': { value: '16 bar' }, 'Body': { value: 'Ductile iron' }, 'Seal': { value: 'NBR' } } });

  add({ slug: 'abb-arctic-300-klapan', name_uz: "ABB Arctic 300 Shar Klapan", name_ru: 'Шаровой кран ABB Arctic 300', category_id: quvur, brand_id: abb, sku: 'ABB-ARCTIC300', price_on_request: true, in_stock: false, is_featured: false,
    description_uz: "ABB Arctic 300 — kriogen ilovalar uchun yuqori sifatli shar klapan. -196°C gacha.",
    description_ru: 'ABB Arctic 300 — высококачественный шаровой кран для криогенных применений до -196°C.',
    specs: { 'Temperature': { value: '-196 – +200 °C' }, 'Pressure': { value: 'up to 300 bar' }, 'Sizes': { value: '1/2" – 4"' }, 'Material': { value: 'SS316L' } } });

  // ── Himoya vositalari ─────────────────────────────────────────────────────
  const himoya = catMap['himoya-vositalari'];
  const honeywell2 = brandMap['honeywell'];

  add({ slug: 'honeywell-n95-niqob', name_uz: "Honeywell N95 Respirator Niqob", name_ru: 'Респиратор Honeywell N95', category_id: himoya, brand_id: honeywell2, sku: 'HW-DC365', price: 45000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Honeywell DC365 N95 — chang va mayda zarralardan himoya qiluvchi respirator. 20 ta/paket.",
    description_ru: 'Honeywell DC365 N95 — респиратор для защиты от пыли и мелких частиц. 20 шт/упак.',
    specs: { 'Standard': { value: 'NIOSH N95' }, 'Filtration': { value: '≥95% (0.3 μm)' }, 'Pack size': { value: '20 pcs' }, 'Exhalation valve': { value: 'Yes' } } });

  add({ slug: 'honeywell-uvex-ko-zoynak', name_uz: "Honeywell Uvex Himoya Ko'zoynagi", name_ru: "Защитные очки Honeywell Uvex", category_id: himoya, brand_id: honeywell2, sku: 'HW-UVEX-9301', price: 65000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Uvex 9301 — kimyoviy va mexanik ta'sirlardan himoya qiluvchi ko'zoynek. ANSI Z87.1.",
    description_ru: 'Uvex 9301 — защитные очки от химических и механических воздействий. ANSI Z87.1.',
    specs: { 'Standard': { value: 'ANSI Z87.1, EN166' }, 'Lens': { value: 'Polycarbonate, clear' }, 'UV protection': { value: '99.9%' }, 'Anti-fog': { value: 'Yes' } } });

  // ── Issiqlik almashinuvchilar ──────────────────────────────────────────────
  const issiqlik = catMap['issiqlik-almashuvlar'];

  add({ slug: 'alfa-laval-m6-fg', name_uz: "Alfa Laval M6-FG Plastinali Issiqlik", name_ru: 'Пластинчатый теплообменник Alfa Laval M6-FG', category_id: issiqlik, brand_id: abb, sku: 'AL-M6FG-5', price_on_request: true, in_stock: false, is_featured: true,
    description_uz: "Alfa Laval M6-FG — o'rta bosim ilovalar uchun qisqichli plastinali issiqlik almashinuvchi. 5 plastina.",
    description_ru: 'Alfa Laval M6-FG — разборный пластинчатый теплообменник для среднего давления. 5 пластин.',
    specs: { 'Max pressure': { value: '10 bar' }, 'Max temperature': { value: '180 °C' }, 'Connection': { value: 'DN40' }, 'Plates': { value: '5 (expandable)' } } });

  // ── Additional products for variety ───────────────────────────────────────
  add({ slug: 'bosch-glm-50-lazer', name_uz: "Bosch GLM 50-27 CG Lazer Rulette", name_ru: 'Лазерная рулетка Bosch GLM 50-27 CG', category_id: olchash, brand_id: brandMap['bosch'], sku: 'BSH-GLM5027', price: 890000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Bosch GLM 50-27 CG — 50 m gacha Bluetooth ulanishli lazer masofaolchagich.",
    description_ru: 'Bosch GLM 50-27 CG — лазерный дальномер до 50 м с Bluetooth.',
    specs: { 'Range': { value: '0.05 – 50 m' }, 'Accuracy': { value: '±1.5 mm' }, 'Connectivity': { value: 'Bluetooth 4.0' }, 'IP class': { value: 'IP54' } } });

  add({ slug: 'bosch-gst-150-ce-lestovar', name_uz: "Bosch GST 150 CE Professional Lestovar", name_ru: 'Лобзик Bosch GST 150 CE Professional', category_id: sanoat, brand_id: brandMap['bosch'], sku: 'BSH-GST150CE', price: 1250000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Bosch GST 150 CE — 780 W Professional qiyshiq qirqish mashinasi. SDS tizimli pichoq almashish.",
    description_ru: 'Bosch GST 150 CE — профессиональный лобзик 780 Вт. Замена пилки системой SDS.',
    specs: { 'Power': { value: '780 W' }, 'Stroke rate': { value: '500 – 3100 rpm' }, 'Stroke length': { value: '26 mm' }, 'Max wood cut': { value: '150 mm' } } });

  add({ slug: 'fluke-t6-600-kontaktsiz', name_uz: "Fluke T6-600 Kontaktsiz Kuchlanish Tekshiruv", name_ru: 'Бесконтактный тестер напряжения Fluke T6-600', category_id: olchash, brand_id: fluke, sku: 'FL-T6600', price: 580000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Fluke T6-600 — simi ochmasdan voltaj, zim va chastotani o'lchash imkoniyatiga ega FieldSense texnologiyasi.",
    description_ru: 'Fluke T6-600 — технология FieldSense для измерения напряжения, тока и частоты без оголения провода.',
    specs: { 'Voltage (Contact)': { value: '600 V AC/DC' }, 'Voltage (NCV)': { value: '12 – 600 V' }, 'Current': { value: '0 – 200 A AC' }, 'Frequency': { value: '50 – 1000 Hz' } } });

  add({ slug: 'siemens-sentron-3va1-160', name_uz: "Siemens SENTRON 3VA1 160A MCCB", name_ru: 'Автоматический выключатель Siemens SENTRON 3VA1 160А', category_id: elektr, brand_id: siemens, sku: 'SM-3VA1116', price: 1480000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "SENTRON 3VA1 160 A — 3 va 4 qutbli molded case avtomat uzgich. 25 kA ulash qobiliyati.",
    description_ru: 'SENTRON 3VA1 160 А — автоматический выключатель в литом корпусе на 3 и 4 полюса. Отключающая способность 25 кА.',
    specs: { 'Rated current': { value: '160 A' }, 'Breaking capacity': { value: '25 kA' }, 'Poles': { value: '3 / 4' }, 'Trip unit': { value: 'Thermal-magnetic' } } });

  add({ slug: 'abb-ua26-30-10-yuldizchunar', name_uz: "ABB UA 26-30-10 Yulduz-Uchburchak Starter", name_ru: 'Пускатель «звезда-треугольник» ABB UA 26-30-10', category_id: elektr, brand_id: abb, sku: 'ABB-UA26301', price: 520000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "ABB UA26 — 18 kW motorlar uchun yulduz-uchburchak o'tkazish uchun qo'shimcha kontaktor.",
    description_ru: 'ABB UA26 — вспомогательный контактор для переключения «звезда-треугольник» двигателей 18 кВт.',
    specs: { 'Rated current': { value: '26 A' }, 'Usage': { value: 'Star-delta starter' }, 'Coil range': { value: '24–60 V AC/DC' }, 'Mounting': { value: 'DIN rail' } } });

  add({ slug: 'grundfos-ups2-25-80-180', name_uz: "Grundfos UPS2 25-80 180 Tsirkulyatsiya Nasosi", name_ru: 'Циркуляционный насос Grundfos UPS2 25-80 180', category_id: nasos, brand_id: grundfos, sku: 'GF-UPS2-2580', price: 1950000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "Grundfos UPS2 — isitish va konditsioner tizimlarida foydalanish uchun in-line tsirkulyatsiya nasosi.",
    description_ru: 'Grundfos UPS2 — встраиваемый циркуляционный насос для систем отопления и кондиционирования.',
    specs: { 'Max flow': { value: '4.5 m³/h' }, 'Max head': { value: '8 m' }, 'Power': { value: '180 W' }, 'Flanges': { value: 'DN25/DN32/DN40' } } });

  add({ slug: 'atlas-copco-zr55-yogsiz', name_uz: "Atlas Copco ZR55 Yogsiz Vintli Kompressor", name_ru: 'Безмасляный винтовой компрессор Atlas Copco ZR55', category_id: nasos, brand_id: atlascopco, sku: 'AC-ZR55-10', price_on_request: true, in_stock: false, is_featured: true,
    description_uz: "Atlas Copco ZR55 — ISO 8573-1 Class 0 sertifikatlangan yogsiz vintli kompressor. 55 kW.",
    description_ru: 'Atlas Copco ZR55 — безмасляный винтовой компрессор 55 кВт, сертифицирован по ISO 8573-1 Class 0.',
    specs: { 'Power': { value: '55 kW' }, 'Free air delivery': { value: '8.5 m³/min (8 bar)' }, 'Air quality': { value: 'ISO Class 0' }, 'Noise': { value: '65 dB(A)' } } });

  add({ slug: 'wika-3828570-differensial', name_uz: "WIKA 3828570 Differensial Bosim o'lchagich", name_ru: 'Дифференциальный манометр WIKA 3828570', category_id: olchash, brand_id: wika, sku: 'WK-3828570', price: 520000, currency: 'UZS', in_stock: true, is_featured: false,
    description_uz: "WIKA differensial bosim o'lchagich, 0-1 bar, qo'sh vinga ko'rsatgich.",
    description_ru: 'Дифференциальный манометр WIKA 0-1 бар, двустрелочный индикатор.',
    specs: { 'Measuring range': { value: '0 – 1 bar' }, 'Dial': { value: '100 mm' }, 'Accuracy': { value: '±1.6%' }, 'Connection': { value: 'G 1/4" male' } } });

  add({ slug: 'honeywell-midas-gaz-monitor', name_uz: "Honeywell MIDAS Gaz Monitoring Tizimi", name_ru: 'Система мониторинга газа Honeywell MIDAS', category_id: sensor, brand_id: honeywell, sku: 'HW-MIDAS-STD', price_on_request: true, in_stock: true, is_featured: false,
    description_uz: "Honeywell MIDAS — modular gaz monitoring tizimi. 60 dan ortiq gaz uchun sensorlar.",
    description_ru: 'Honeywell MIDAS — модульная система мониторинга газа. Сенсоры для более 60 газов.',
    specs: { 'Detection': { value: '60+ gases' }, 'Outputs': { value: '4–20 mA, relay, Modbus' }, 'Sensor life': { value: '2 years' }, 'Certifications': { value: 'ATEX, IECEx, FM' } } });

  return products;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🔐  Logging in...');
  const token = await login();
  console.log('✓  Logged in\n');

  // ── Categories ────────────────────────────────────────────────────────────
  console.log('📂  Creating categories...');
  const catMap = {};
  for (const cat of CATEGORIES) {
    const id = await upsert(token, 'categories', {
      status: 'published',
      name_uz: cat.name_uz,
      name_ru: cat.name_ru,
      slug: cat.slug,
      description_uz: cat.name_uz,
      description_ru: cat.name_ru,
      show_in_menu: true,
      sort: cat.sort,
    });
    if (id) catMap[cat.slug] = id;
  }
  console.log(`  → ${Object.keys(catMap).length} categories ready\n`);

  // ── Brands ────────────────────────────────────────────────────────────────
  console.log('🏷   Creating brands...');
  const brandMap = {};
  for (const brand of BRANDS) {
    const id = await upsert(token, 'brands', {
      status: 'published',
      name_uz: brand.name_uz,
      name_ru: brand.name_ru,
      slug: brand.slug,
      description_uz: brand.description_uz ?? `${brand.name_uz} — industrial solutions`,
      description_ru: brand.description_ru ?? `${brand.name_ru} — промышленные решения`,
      website: brand.website ?? null,
      show_in_menu: true,
      sort: brand.sort,
    });
    if (id) brandMap[brand.slug] = id;
  }
  console.log(`  → ${Object.keys(brandMap).length} brands ready\n`);

  // ── Products ──────────────────────────────────────────────────────────────
  console.log('📦  Creating products...');
  const products = makeProducts(catMap, brandMap);

  let created = 0;
  let skipped = 0;
  for (const p of products) {
    const id = await upsert(token, 'products', {
      status: 'published',
      name_uz: p.name_uz,
      name_ru: p.name_ru,
      slug: p.slug,
      description_uz: p.description_uz ?? p.name_uz,
      description_ru: p.description_ru ?? p.name_ru,
      category_id: p.category_id ?? null,
      brand_id: p.brand_id ?? null,
      sku: p.sku ?? null,
      price: p.price ?? null,
      currency: p.currency ?? 'UZS',
      price_on_request: p.price_on_request ?? false,
      in_stock: p.in_stock ?? true,
      is_featured: p.is_featured ?? false,
      specs: p.specs ?? {},
      sort: p.sort,
    });
    if (id) created++; else skipped++;
  }

  console.log(`\n✅  Bulk seed complete!`);
  console.log(`   Products: ${created} created, ${skipped} skipped (already existed)`);
  console.log(`   Categories: ${Object.keys(catMap).length} | Brands: ${Object.keys(brandMap).length}`);
  console.log(`\n   Total products in catalog: existing 5 + ${created} new = ${5 + created}`);
}

main().catch((err) => { console.error('❌', err.message); process.exit(1); });
