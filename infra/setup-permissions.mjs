#!/usr/bin/env node
// infra/setup-permissions.mjs
// Directus 11: Public policy uchun READ/CREATE permissionlarini sozlaydi
// Ishlatish: node infra/setup-permissions.mjs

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

async function getPublicPolicyId(token) {
  // Directus 11: Public is a policy (not a role)
  const r = await api(token, 'GET', '/policies?fields=id,name&limit=100');
  if (!r.ok) throw new Error(`Cannot get policies: ${r.raw}`);
  const policies = r.data.data;
  // Public policy is named "$t:public_label"
  const pub = policies.find(p => p.name === '$t:public_label' || p.name === 'Public');
  if (!pub) throw new Error(`Public policy not found. Available: ${policies.map(p=>p.name).join(', ')}`);
  return pub.id;
}

async function setPermission(token, policyId, collection, action, fields = ['*'], customFilter = {}) {
  // Check if permission already exists
  const check = await api(
    token, 'GET',
    `/permissions?filter[policy][_eq]=${policyId}&filter[collection][_eq]=${collection}&filter[action][_eq]=${action}&fields=id`
  );
  if (check.ok && check.data.data?.length > 0) {
    console.log(`  ⚠  ${collection} ${action}: already exists, skipping`);
    return;
  }

  const body = {
    policy: policyId,
    collection,
    action,
    fields: fields.join(','),
    permissions: customFilter,
    validation: {},
  };

  const r = await api(token, 'POST', '/permissions', body);
  if (!r.ok) {
    console.log(`  ✗  ${collection} ${action}: ${r.raw.slice(0, 200)}`);
    return;
  }
  console.log(`  ✓  ${collection} ${action}`);
}

async function main() {
  console.log('🔐  Logging in...');
  const token = await login();
  console.log('✓  Logged in\n');

  console.log('🔍  Getting Public policy ID...');
  const publicPolicyId = await getPublicPolicyId(token);
  console.log(`✓  Public policy ID: ${publicPolicyId}\n`);

  // Collections with READ access (filter: status = published)
  const readWithStatus = ['categories', 'brands', 'products', 'banners', 'pages'];

  console.log('🔓  Setting READ permissions (status=published filter)...');
  for (const col of readWithStatus) {
    await setPermission(token, publicPolicyId, col, 'read', ['*'], { status: { _eq: 'published' } });
  }

  // Settings singleton — no status field
  await setPermission(token, publicPolicyId, 'settings', 'read', ['*'], {});

  // Junction tables — no status field
  console.log('\n🔓  Setting READ permissions for junction/file tables...');
  for (const col of ['products_images', 'products_documents', 'directus_files']) {
    await setPermission(token, publicPolicyId, col, 'read', ['*'], {});
  }

  // inquiries — public CREATE only
  console.log('\n📝  Setting CREATE permission on inquiries...');
  const allowedFields = ['name', 'phone', 'email', 'company', 'message', 'quantity', 'product_id', 'source', 'ip_address'];
  await setPermission(token, publicPolicyId, 'inquiries', 'create', allowedFields, {});

  console.log('\n✅  Permissions done!\n');

  // Verify
  console.log('🧪  Verifying public read (no auth)...');
  const verify = await api(null, 'GET', '/items/categories?filter[status][_eq]=published&fields=id,name_uz&limit=3');
  if (verify.ok) {
    console.log(`✓  Public API works! Got ${verify.data.data?.length ?? 0} categories`);
  } else {
    console.log(`✗  Verification failed: ${verify.raw.slice(0, 200)}`);
    console.log('   Note: In Directus 11, permissions may take a moment to apply. Try again in a few seconds.');
  }

  console.log('\n📋  Manual step — Static Token:');
  console.log('   1. Open http://localhost:8055/admin/settings/access-tokens');
  console.log('   2. Click "Create Token"');
  console.log('   3. Name: "next-revalidate", leave Role empty');
  console.log('   4. Copy token → apps/web/.env.local → DIRECTUS_TOKEN="<paste here>"');
}

main().catch((err) => { console.error('❌', err.message); process.exit(1); });
