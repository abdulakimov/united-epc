#!/usr/bin/env node
// infra/setup-schema.mjs
// Barcha Directus collectionlarni yaratadi
// Ishlatish: node infra/setup-schema.mjs

const BASE   = process.env.DIRECTUS_URL            ?? 'http://localhost:8055';
const EMAIL  = process.env.DIRECTUS_ADMIN_EMAIL    ?? 'admin@unitedepc.uz';
const PASS   = process.env.DIRECTUS_ADMIN_PASSWORD ?? 'Admin123!';

// ─── HTTP helper ────────────────────────────────────────────────────────────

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

async function createCollection(token, def) {
  const r = await api(token, 'POST', '/collections', def);
  if (!r.ok) {
    const isDupe = r.raw.includes('already exists') || r.raw.includes('duplicate') || r.status === 400;
    if (isDupe) { console.log(`  ⚠  ${def.collection}: already exists, skipping`); return; }
    throw new Error(`Cannot create "${def.collection}": ${r.raw.slice(0, 300)}`);
  }
  console.log(`  ✓  ${def.collection}`);
}

async function createRelation(token, rel) {
  const r = await api(token, 'POST', '/relations', rel);
  if (!r.ok) {
    console.log(`  ⚠  ${rel.collection}.${rel.field} → ${rel.related_collection}: ${r.raw.slice(0, 120)}`);
    return;
  }
  console.log(`  ✓  ${rel.collection}.${rel.field} → ${rel.related_collection}`);
}

// ─── Field helpers ───────────────────────────────────────────────────────────

const UUID_PK = {
  field: 'id', type: 'uuid',
  meta: { hidden: true, readonly: true, interface: 'input', special: ['uuid'] },
  schema: { is_primary_key: true, default_value: 'gen_random_uuid()', is_nullable: false },
};
const INT_PK = {
  field: 'id', type: 'integer',
  meta: { hidden: true, readonly: true, interface: 'input' },
  schema: { is_primary_key: true, has_auto_increment: true, is_nullable: false },
};
const STATUS_FIELD = {
  field: 'status', type: 'string',
  meta: {
    interface: 'select-dropdown', width: 'full', display: 'labels',
    options: { choices: [
      { text: 'Published', value: 'published', color: '#00C897' },
      { text: 'Draft',     value: 'draft',     color: '#D3DAE4' },
      { text: 'Archived',  value: 'archived',  color: '#F7971C' },
    ]},
  },
  schema: { default_value: 'draft', is_nullable: false },
};
const SORT      = { field: 'sort',         type: 'integer',   meta: { interface: 'input', hidden: true }, schema: {} };
const DATE_CRE  = { field: 'date_created', type: 'timestamp', meta: { special: ['date-created'], interface: 'datetime', readonly: true, hidden: true, width: 'half', display: 'datetime' }, schema: {} };
const DATE_UPD  = { field: 'date_updated', type: 'timestamp', meta: { special: ['date-updated'], interface: 'datetime', readonly: true, hidden: true, width: 'half', display: 'datetime' }, schema: {} };

function str(field, { required = false, unique = false, max = 255, width = 'half', meta: extraMeta = {} } = {}) {
  return {
    field, type: 'string',
    meta: { interface: 'input', width, required, ...extraMeta },
    schema: { is_nullable: !required, max_length: max, is_unique: unique },
  };
}
function txt(field, { width = 'half' } = {}) {
  return { field, type: 'text', meta: { interface: 'input-multiline', width }, schema: { is_nullable: true } };
}
function bool(field, defaultValue = false) {
  return { field, type: 'boolean', meta: { interface: 'boolean', width: 'half' }, schema: { default_value: defaultValue, is_nullable: false } };
}
function fk(field) {
  return { field, type: 'uuid', meta: { interface: 'select-dropdown-m2o', width: 'half', special: ['m2o'] }, schema: { is_nullable: true } };
}
function img(field) {
  return { field, type: 'uuid', meta: { interface: 'file-image', special: ['file'], width: 'full' }, schema: { is_nullable: true } };
}

// ─── Collection definitions ──────────────────────────────────────────────────

const COLLECTIONS = [

  // 1 ── categories
  {
    collection: 'categories',
    meta: {
      icon: 'folder',
      display_template: '{{name_uz}}',
      archive_field: 'status', archive_value: 'archived', unarchive_value: 'draft',
      sort_field: 'sort',
    },
    schema: {},
    fields: [
      UUID_PK, STATUS_FIELD, SORT, DATE_CRE, DATE_UPD,
      str('name_uz',        { required: true }),
      str('name_ru',        { required: true }),
      str('slug',           { required: true, unique: true, width: 'full' }),
      txt('description_uz'),
      txt('description_ru'),
      img('image'),
      fk('parent_id'),
      bool('show_in_menu', true),
    ],
  },

  // 2 ── brands
  {
    collection: 'brands',
    meta: {
      icon: 'verified',
      display_template: '{{name_uz}}',
      archive_field: 'status', archive_value: 'archived', unarchive_value: 'draft',
      sort_field: 'sort',
    },
    schema: {},
    fields: [
      UUID_PK, STATUS_FIELD, SORT, DATE_CRE, DATE_UPD,
      str('name_uz',        { required: true }),
      str('name_ru',        { required: true }),
      str('slug',           { required: true, unique: true, width: 'full' }),
      img('logo'),
      txt('description_uz'),
      txt('description_ru'),
      str('website',        { max: 500, width: 'full' }),
      bool('show_in_menu', true),
    ],
  },

  // 3 ── products
  {
    collection: 'products',
    meta: {
      icon: 'inventory_2',
      display_template: '{{name_uz}}',
      archive_field: 'status', archive_value: 'archived', unarchive_value: 'draft',
      sort_field: 'sort',
    },
    schema: {},
    fields: [
      UUID_PK, STATUS_FIELD, SORT, DATE_CRE, DATE_UPD,
      str('name_uz',             { required: true, max: 500 }),
      str('name_ru',             { required: true, max: 500 }),
      str('slug',                { required: true, unique: true, max: 500, width: 'full' }),
      txt('description_uz'),
      txt('description_ru'),
      fk('category_id'),
      fk('brand_id'),
      str('sku',                 { max: 100 }),
      bool('price_on_request',   true),
      {
        field: 'price', type: 'decimal',
        meta: { interface: 'input', width: 'half' },
        schema: { is_nullable: true, numeric_precision: 12, numeric_scale: 2 },
      },
      str('currency',            { max: 10, meta: { } }),
      {
        field: 'specs', type: 'json',
        meta: { interface: 'input-code', options: { language: 'json' }, special: ['cast-json'], width: 'full' },
        schema: { data_type: 'jsonb', is_nullable: true },
      },
      bool('in_stock',   true),
      bool('is_featured', false),
      str('seo_title_uz',        { max: 255 }),
      str('seo_title_ru',        { max: 255 }),
      str('seo_description_uz',  { max: 500 }),
      str('seo_description_ru',  { max: 500 }),
    ],
  },

  // 4 ── products_images  (junction, hidden)
  {
    collection: 'products_images',
    meta: { icon: 'photo_library', hidden: true },
    schema: {},
    fields: [
      INT_PK,
      fk('product_id'),
      fk('directus_files_id'),
      SORT,
      bool('is_primary', false),
      str('alt_uz', { max: 255 }),
      str('alt_ru', { max: 255 }),
    ],
  },

  // 5 ── products_documents  (junction, hidden)
  {
    collection: 'products_documents',
    meta: { icon: 'description', hidden: true },
    schema: {},
    fields: [
      INT_PK,
      fk('product_id'),
      fk('directus_files_id'),
      str('name_uz', { max: 255 }),
      str('name_ru', { max: 255 }),
      {
        field: 'doc_type', type: 'string',
        meta: {
          interface: 'select-dropdown', width: 'half',
          options: { choices: [
            { text: 'Datasheet',   value: 'datasheet'   },
            { text: 'Certificate', value: 'certificate' },
            { text: 'Manual',      value: 'manual'      },
          ]},
        },
        schema: { max_length: 50, is_nullable: true },
      },
    ],
  },

  // 6 ── banners
  {
    collection: 'banners',
    meta: {
      icon: 'image',
      display_template: '{{title_uz}}',
      archive_field: 'status', archive_value: 'archived', unarchive_value: 'draft',
      sort_field: 'sort',
    },
    schema: {},
    fields: [
      UUID_PK, STATUS_FIELD, SORT,
      str('title_uz',        { max: 255 }),
      str('title_ru',        { max: 255 }),
      str('subtitle_uz',     { max: 500 }),
      str('subtitle_ru',     { max: 500 }),
      img('image'),
      str('link',            { max: 500, width: 'full' }),
      str('button_text_uz',  { max: 100 }),
      str('button_text_ru',  { max: 100 }),
    ],
  },

  // 7 ── pages
  {
    collection: 'pages',
    meta: {
      icon: 'article',
      display_template: '{{title_uz}}',
      archive_field: 'status', archive_value: 'archived', unarchive_value: 'draft',
    },
    schema: {},
    fields: [
      UUID_PK, STATUS_FIELD,
      str('slug',       { unique: true, width: 'full' }),
      str('title_uz',   { max: 255 }),
      str('title_ru',   { max: 255 }),
      txt('content_uz', { width: 'full' }),
      txt('content_ru', { width: 'full' }),
      str('seo_title_uz',  { max: 255 }),
      str('seo_title_ru',  { max: 255 }),
      str('seo_desc_uz',   { max: 500  }),
      str('seo_desc_ru',   { max: 500  }),
    ],
  },

  // 8 ── inquiries
  {
    collection: 'inquiries',
    meta: {
      icon: 'mail',
      display_template: '{{name}} — {{phone}}',
      archive_field: 'status', archive_value: 'spam', unarchive_value: 'new',
    },
    schema: {},
    fields: [
      UUID_PK, DATE_CRE,
      {
        field: 'status', type: 'string',
        meta: {
          interface: 'select-dropdown', width: 'full', display: 'labels',
          options: { choices: [
            { text: 'New',       value: 'new',       color: '#FCA61B' },
            { text: 'Contacted', value: 'contacted', color: '#2563EB' },
            { text: 'Quoted',    value: 'quoted',    color: '#7C3AED' },
            { text: 'Closed',    value: 'closed',    color: '#16A34A' },
            { text: 'Spam',      value: 'spam',      color: '#DC2626' },
          ]},
        },
        schema: { default_value: 'new', max_length: 20, is_nullable: false },
      },
      str('name',       { required: true, max: 255 }),
      str('phone',      { required: true, max: 50  }),
      str('email',      { max: 255 }),
      str('company',    { max: 255 }),
      txt('message',    { width: 'full' }),
      str('quantity',   { max: 100 }),
      fk('product_id'),
      str('source',     { max: 50 }),
      str('ip_address', { max: 50 }),
      {
        field: 'metadata', type: 'json',
        meta: { interface: 'input-code', options: { language: 'json' }, special: ['cast-json'], width: 'full', hidden: true },
        schema: { data_type: 'jsonb', is_nullable: true },
      },
    ],
  },

  // 9 ── settings  (singleton)
  {
    collection: 'settings',
    meta: {
      icon: 'settings',
      singleton: true,
      display_template: 'Site Settings',
    },
    schema: {},
    fields: [
      INT_PK,
      str('phone',            { max: 50  }),
      str('phone_secondary',  { max: 50  }),
      str('email',            { max: 255, width: 'full' }),
      str('address_uz',       { max: 500 }),
      str('address_ru',       { max: 500 }),
      str('telegram',         { max: 255 }),
      str('instagram',        { max: 255 }),
      str('working_hours_uz', { max: 255 }),
      str('working_hours_ru', { max: 255 }),
      txt('about_short_uz'),
      txt('about_short_ru'),
    ],
  },
];

// ─── Relations ───────────────────────────────────────────────────────────────

const RELATIONS = [
  { collection: 'categories',         field: 'image',              related_collection: 'directus_files' },
  { collection: 'categories',         field: 'parent_id',          related_collection: 'categories'     },
  { collection: 'brands',             field: 'logo',               related_collection: 'directus_files' },
  { collection: 'products',           field: 'category_id',        related_collection: 'categories'     },
  { collection: 'products',           field: 'brand_id',           related_collection: 'brands'         },
  { collection: 'products_images',    field: 'product_id',         related_collection: 'products'       },
  { collection: 'products_images',    field: 'directus_files_id',  related_collection: 'directus_files' },
  { collection: 'products_documents', field: 'product_id',         related_collection: 'products'       },
  { collection: 'products_documents', field: 'directus_files_id',  related_collection: 'directus_files' },
  { collection: 'banners',            field: 'image',              related_collection: 'directus_files' },
  { collection: 'inquiries',          field: 'product_id',         related_collection: 'products'       },
];

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🔐  Logging in...');
  const token = await login();
  console.log('✓  Logged in\n');

  console.log('📦  Creating collections...');
  for (const col of COLLECTIONS) {
    await createCollection(token, col);
  }

  console.log('\n🔗  Creating relations...');
  for (const rel of RELATIONS) {
    await createRelation(token, rel);
  }

  console.log('\n✅  Done!');
  console.log('   Open http://localhost:8055/admin/settings/data-model to verify.');
}

main().catch((err) => { console.error('❌', err.message); process.exit(1); });
