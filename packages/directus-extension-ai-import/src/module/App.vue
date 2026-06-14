<template>
  <div class="ai-import">
    <!-- ── Header ─────────────────────────────────────────────── -->
    <div class="ai-import__header">
      <div class="ai-import__title">
        <span class="material-icons">smart_toy</span>
        <h1>AI Mahsulot Import</h1>
      </div>
      <p class="ai-import__subtitle">
        URL kiriting → AI ma'lumot chiqaradi → Ko'rib chiqing → Saqlang
      </p>
    </div>

    <!-- ── Step: URL ───────────────────────────────────────────── -->
    <div v-if="step === 'url' || step === 'loading'" class="ai-import__card">
      <label class="ai-import__label">Mahsulot sahifasi URL</label>
      <div class="ai-import__url-row">
        <input
          v-model="url"
          type="url"
          class="ai-import__input"
          placeholder="https://example.com/product/..."
          :disabled="step === 'loading'"
          @keydown.enter.prevent="extract"
        />
        <button
          class="ai-import__btn ai-import__btn--primary"
          :disabled="step === 'loading' || !url.trim()"
          @click="extract"
        >
          <span v-if="step === 'loading'" class="ai-import__spinner" />
          <span v-else class="material-icons" style="font-size:18px">auto_awesome</span>
          {{ step === 'loading' ? 'Tahlil qilinmoqda...' : 'AI bilan to\'ldirish' }}
        </button>
      </div>
      <p class="ai-import__hint">Jina.ai + GPT-4o-mini — 15–30 soniya ketishi mumkin</p>
    </div>

    <!-- ── Step: Error ─────────────────────────────────────────── -->
    <div v-if="step === 'error'" class="ai-import__card ai-import__card--error">
      <p class="ai-import__error-title">⚠ Xatolik yuz berdi</p>
      <p class="ai-import__error-msg">{{ errorMsg }}</p>
      <button class="ai-import__btn ai-import__btn--ghost" @click="reset">
        ← Qayta urinish
      </button>
    </div>

    <!-- ── Step: Review ────────────────────────────────────────── -->
    <template v-if="step === 'review' || step === 'saving'">
      <!-- Slug conflict xatosi -->
      <div v-if="slugError" class="ai-import__card ai-import__card--warn">
        ⚠ {{ slugError }}
      </div>

      <div class="ai-import__review-grid">
        <!-- ── LEFT: Asosiy ma'lumotlar ── -->
        <div class="ai-import__card ai-import__review-main">
          <h3 class="ai-import__section-title">Asosiy ma'lumotlar</h3>

          <!-- AI tavsiyalar -->
          <div class="ai-import__suggestions">
            <!-- Category suggestion -->
            <div v-if="form.category_name && !form.category_id" class="ai-import__suggestion">
              <span class="material-icons" style="font-size:16px;color:var(--primary)">auto_awesome</span>
              <span>Kategoriya: <strong>{{ form.category_name }}</strong></span>
              <button class="ai-import__btn ai-import__btn--chip" @click="acceptCategorySuggestion">
                ✓ Qabul
              </button>
            </div>
            <!-- Brand suggestion -->
            <div v-if="form.brand_name && !form.brand_id" class="ai-import__suggestion">
              <span class="material-icons" style="font-size:16px;color:var(--primary)">auto_awesome</span>
              <span>Brand: <strong>{{ form.brand_name }}</strong></span>
              <button class="ai-import__btn ai-import__btn--chip" @click="acceptBrandSuggestion">
                ✓ Qabul
              </button>
            </div>
          </div>

          <!-- Status / Kategoriya / Brand -->
          <div class="ai-import__row-3">
            <div class="ai-import__field">
              <label class="ai-import__label">Status</label>
              <select v-model="form.status" class="ai-import__select">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div class="ai-import__field">
              <label class="ai-import__label">Kategoriya</label>
              <select v-model="form.category_id" class="ai-import__select">
                <option value="">— Tanlang —</option>
                <option v-for="c in categories" :key="c.id" :value="c.id">
                  {{ c.name_uz }}
                </option>
              </select>
            </div>
            <div class="ai-import__field">
              <label class="ai-import__label">Brand</label>
              <select v-model="form.brand_id" class="ai-import__select">
                <option value="">— Tanlang —</option>
                <option v-for="b in brands" :key="b.id" :value="b.id">
                  {{ b.name }}
                </option>
              </select>
            </div>
          </div>

          <!-- SKU + Slug -->
          <div class="ai-import__row-2">
            <div class="ai-import__field">
              <label class="ai-import__label">SKU / Artikul</label>
              <input v-model="form.sku" class="ai-import__input" placeholder="ABC-123" />
            </div>
            <div class="ai-import__field">
              <label class="ai-import__label">
                Slug (URL)
                <span v-if="slugError" style="color:var(--warning);margin-left:4px">⚠</span>
              </label>
              <input
                v-model="form.slug"
                class="ai-import__input"
                :class="{ 'ai-import__input--warn': slugError }"
                placeholder="mahsulot-nomi"
              />
            </div>
          </div>

          <!-- Nomlar -->
          <div class="ai-import__row-2">
            <div class="ai-import__field">
              <label class="ai-import__label">Nomi (UZ) <span class="ai-import__req">*</span></label>
              <input
                v-model="form.name_uz"
                class="ai-import__input"
                placeholder="Mahsulot nomi"
                @input="onNameUzInput"
              />
            </div>
            <div class="ai-import__field">
              <label class="ai-import__label">Nomi (RU) <span class="ai-import__req">*</span></label>
              <input v-model="form.name_ru" class="ai-import__input" placeholder="Название продукта" />
            </div>
          </div>

          <!-- Tavsiflar -->
          <div class="ai-import__row-2">
            <div class="ai-import__field">
              <label class="ai-import__label">Tavsif (UZ)</label>
              <textarea v-model="form.description_uz" class="ai-import__textarea" rows="4" placeholder="Mahsulot tavsifi..." />
            </div>
            <div class="ai-import__field">
              <label class="ai-import__label">Tavsif (RU)</label>
              <textarea v-model="form.description_ru" class="ai-import__textarea" rows="4" placeholder="Описание продукта..." />
            </div>
          </div>
        </div>

        <!-- ── RIGHT: Specs ── -->
        <div class="ai-import__card">
          <div class="ai-import__section-header">
            <h3 class="ai-import__section-title">
              Texnik xususiyatlar
              <span v-if="form.specs.length" class="ai-import__badge">{{ form.specs.length }}</span>
            </h3>
            <button class="ai-import__btn ai-import__btn--outline" @click="addSpec">
              + Qo'shish
            </button>
          </div>

          <div v-if="form.specs.length === 0" class="ai-import__empty">
            Xususiyatlar yo'q
          </div>
          <div v-else class="ai-import__specs">
            <div class="ai-import__specs-header">
              <span>Kalit (UZ)</span>
              <span>Kalit (RU)</span>
              <span>Qiymat (UZ)</span>
              <span>Qiymat (RU)</span>
              <span></span>
            </div>
            <div v-for="(spec, i) in form.specs" :key="i" class="ai-import__spec-row">
              <input v-model="spec.key_uz" class="ai-import__input ai-import__input--sm" />
              <input v-model="spec.key_ru" class="ai-import__input ai-import__input--sm" />
              <input v-model="spec.value_uz" class="ai-import__input ai-import__input--sm" />
              <input v-model="spec.value_ru" class="ai-import__input ai-import__input--sm" />
              <button class="ai-import__remove" @click="removeSpec(i)">✕</button>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Action bar ── -->
      <div class="ai-import__actions">
        <button class="ai-import__btn ai-import__btn--ghost" :disabled="step === 'saving'" @click="reset">
          ← Boshqa URL
        </button>
        <button
          class="ai-import__btn ai-import__btn--primary ai-import__btn--lg"
          :disabled="step === 'saving' || !form.name_uz || !form.name_ru || !form.slug"
          @click="save"
        >
          <span v-if="step === 'saving'" class="ai-import__spinner" />
          {{ step === 'saving' ? 'Saqlanmoqda...' : 'Directus ga saqlash' }}
        </button>
      </div>
    </template>

    <!-- ── Step: Success ───────────────────────────────────────── -->
    <div v-if="step === 'success'" class="ai-import__card ai-import__card--success">
      <div class="ai-import__success-inner">
        <span class="material-icons ai-import__success-icon">check_circle</span>
        <div>
          <p class="ai-import__success-title">Mahsulot muvaffaqiyatli yaratildi!</p>
          <p class="ai-import__success-sub">ID: {{ createdId }}</p>
          <p v-if="saveWarning" class="ai-import__success-warn">⚠ {{ saveWarning }}</p>
        </div>
      </div>
      <div class="ai-import__success-actions">
        <a
          :href="`/admin/content/products/${createdId}`"
          class="ai-import__btn ai-import__btn--primary"
        >
          <span class="material-icons" style="font-size:16px">open_in_new</span>
          Directus da ko'rish
        </a>
        <button class="ai-import__btn ai-import__btn--ghost" @click="reset">
          + Yangi mahsulot import
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useApi } from '@directus/extensions-sdk'

// ─── Types ───────────────────────────────────────────────────────────────────

interface Spec {
  key_uz: string
  key_ru: string
  value_uz: string
  value_ru: string
}

interface Category {
  id: string
  name_uz: string
  name_ru: string
}

interface Brand {
  id: string
  name: string
}

type Step = 'url' | 'loading' | 'review' | 'saving' | 'success' | 'error'

// ─── State ───────────────────────────────────────────────────────────────────

const api = useApi()

const step = ref<Step>('url')
const url = ref('')
const errorMsg = ref('')
const slugError = ref('')
const saveWarning = ref('')
const createdId = ref('')

const categories = ref<Category[]>([])
const brands = ref<Brand[]>([])

// Suggested (from AI) but not yet accepted
const suggestedCategoryId = ref<string | null>(null)
const suggestedBrandId = ref<string | null>(null)

const form = ref({
  name_uz: '',
  name_ru: '',
  description_uz: '',
  description_ru: '',
  sku: '',
  slug: '',
  category_id: '',
  category_name: null as string | null,
  brand_id: '',
  brand_name: null as string | null,
  status: 'draft' as 'draft' | 'published',
  specs: [] as Spec[],
})

// ─── Lifecycle ───────────────────────────────────────────────────────────────

onMounted(async () => {
  try {
    const [catRes, brandRes] = await Promise.all([
      api.get('/items/categories', { params: { fields: 'id,name_uz,name_ru', limit: -1, sort: 'name_uz' } }),
      api.get('/items/brands', { params: { fields: 'id,name', limit: -1, sort: 'name' } }),
    ])
    categories.value = catRes.data.data
    brands.value = brandRes.data.data
  } catch (e) {
    console.error('[ai-import] Meta yuklashda xatolik:', e)
  }
})

// ─── Helpers ─────────────────────────────────────────────────────────────────

function slugify(text: string): string {
  const map: Record<string, string> = {
    а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',
    к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',
    х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',
  }
  return text.toLowerCase()
    .split('').map((c) => map[c] ?? c).join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
}

function onNameUzInput() {
  form.value.slug = slugify(form.value.name_uz)
}

function acceptCategorySuggestion() {
  if (suggestedCategoryId.value) {
    form.value.category_id = suggestedCategoryId.value
    form.value.category_name = null // hide suggestion chip
  }
}

function acceptBrandSuggestion() {
  if (suggestedBrandId.value) {
    form.value.brand_id = suggestedBrandId.value
    form.value.brand_name = null // hide suggestion chip
  }
}

function addSpec() {
  form.value.specs.push({ key_uz: '', key_ru: '', value_uz: '', value_ru: '' })
}

function removeSpec(i: number) {
  form.value.specs.splice(i, 1)
}

function reset() {
  step.value = 'url'
  url.value = ''
  errorMsg.value = ''
  slugError.value = ''
  saveWarning.value = ''
  createdId.value = ''
  suggestedCategoryId.value = null
  suggestedBrandId.value = null
  form.value = {
    name_uz: '', name_ru: '', description_uz: '', description_ru: '',
    sku: '', slug: '', category_id: '', category_name: null,
    brand_id: '', brand_name: null, status: 'draft', specs: [],
  }
}

// ─── Actions ─────────────────────────────────────────────────────────────────

async function extract() {
  if (!url.value.trim()) return
  step.value = 'loading'
  errorMsg.value = ''
  slugError.value = ''

  try {
    const res = await api.post('/ai-import-api', { url: url.value.trim() })
    const data = res.data as {
      name_uz: string; name_ru: string
      description_uz: string; description_ru: string
      sku: string; specs: Spec[]
      category_id: string | null; category_name: string | null
      brand_id: string | null; brand_name: string | null
    }

    // Store AI suggestions separately
    suggestedCategoryId.value = data.category_id
    suggestedBrandId.value = data.brand_id

    form.value = {
      name_uz: data.name_uz,
      name_ru: data.name_ru,
      description_uz: data.description_uz,
      description_ru: data.description_ru,
      sku: data.sku,
      slug: slugify(data.name_uz),
      // Show suggestion chip (not auto-accept)
      category_id: '',
      category_name: data.category_name,
      brand_id: '',
      brand_name: data.brand_name,
      status: 'draft',
      specs: data.specs,
    }

    step.value = 'review'
  } catch (err: any) {
    errorMsg.value = err?.response?.data?.error ?? String(err)
    step.value = 'error'
  }
}

async function save() {
  step.value = 'saving'
  slugError.value = ''
  saveWarning.value = ''

  try {
    const payload = {
      name_uz: form.value.name_uz,
      name_ru: form.value.name_ru,
      description_uz: form.value.description_uz || null,
      description_ru: form.value.description_ru || null,
      sku: form.value.sku || null,
      slug: form.value.slug,
      category_id: form.value.category_id || null,
      brand_id: form.value.brand_id || null,
      status: form.value.status,
      specs: form.value.specs.length > 0 ? form.value.specs : null,
      price_on_request: true,
      in_stock: true,
      is_featured: false,
    }

    const res = await api.post('/items/products', payload)
    createdId.value = res.data.data.id
    step.value = 'success'
  } catch (err: any) {
    const errData = err?.response?.data?.errors?.[0]
    const isSlugConflict =
      errData?.extensions?.code === 'RECORD_NOT_UNIQUE' ||
      JSON.stringify(errData).includes('slug')

    if (isSlugConflict) {
      slugError.value = 'Bu slug allaqachon mavjud. Slug ni o\'zgartiring.'
      step.value = 'review'
      return
    }

    errorMsg.value = errData?.message ?? String(err)
    step.value = 'error'
  }
}
</script>

<style scoped>
.ai-import {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
  font-family: var(--font-sans, system-ui, sans-serif);
  color: var(--foreground);
}

/* Header */
.ai-import__header { margin-bottom: 24px; }
.ai-import__title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.ai-import__title h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: var(--foreground);
}
.ai-import__title .material-icons { color: var(--primary); font-size: 28px; }
.ai-import__subtitle { margin: 0; font-size: 13px; color: var(--foreground-subdued); }

/* Card */
.ai-import__card {
  background: var(--background-normal, #fff);
  border: 1px solid var(--border-normal, #e0e0e0);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
}
.ai-import__card--error {
  background: var(--danger-10, #fff5f5);
  border-color: var(--danger, #e35169);
}
.ai-import__card--warn {
  background: var(--warning-10, #fffbf0);
  border-color: var(--warning, #f0a500);
  color: var(--warning, #a06000);
  font-size: 13px;
  padding: 12px 16px;
}
.ai-import__card--success {
  background: var(--success-10, #f0fff4);
  border-color: var(--success, #2ecda7);
}

/* URL step */
.ai-import__url-row { display: flex; gap: 12px; margin: 8px 0; }
.ai-import__hint { font-size: 12px; color: var(--foreground-subdued); margin: 4px 0 0; }

/* Label */
.ai-import__label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--foreground-subdued);
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.ai-import__req { color: var(--danger, #e35169); }

/* Input */
.ai-import__input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 2px solid var(--border-normal, #e0e0e0);
  border-radius: 8px;
  background: var(--background-input, #fff);
  color: var(--foreground);
  font-size: 14px;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.15s;
}
.ai-import__input:focus { border-color: var(--primary); }
.ai-import__input--sm { height: 32px; font-size: 12px; }
.ai-import__input--warn { border-color: var(--warning, #f0a500); }

.ai-import__textarea {
  width: 100%;
  padding: 10px 12px;
  border: 2px solid var(--border-normal, #e0e0e0);
  border-radius: 8px;
  background: var(--background-input, #fff);
  color: var(--foreground);
  font-size: 14px;
  outline: none;
  resize: vertical;
  box-sizing: border-box;
  font-family: inherit;
  transition: border-color 0.15s;
}
.ai-import__textarea:focus { border-color: var(--primary); }

.ai-import__select {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 2px solid var(--border-normal, #e0e0e0);
  border-radius: 8px;
  background: var(--background-input, #fff);
  color: var(--foreground);
  font-size: 14px;
  outline: none;
  cursor: pointer;
  box-sizing: border-box;
  transition: border-color 0.15s;
}
.ai-import__select:focus { border-color: var(--primary); }

/* Buttons */
.ai-import__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  height: 40px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: opacity 0.15s, background 0.15s;
  white-space: nowrap;
  text-decoration: none;
}
.ai-import__btn:disabled { opacity: 0.5; cursor: not-allowed; }

.ai-import__btn--primary {
  background: var(--primary, #6644ff);
  color: #fff;
}
.ai-import__btn--primary:hover:not(:disabled) { opacity: 0.88; }

.ai-import__btn--outline {
  background: transparent;
  border: 2px solid var(--border-normal, #e0e0e0);
  color: var(--foreground);
}
.ai-import__btn--outline:hover:not(:disabled) { border-color: var(--primary); }

.ai-import__btn--ghost {
  background: transparent;
  color: var(--foreground-subdued);
}
.ai-import__btn--ghost:hover:not(:disabled) { color: var(--foreground); }

.ai-import__btn--chip {
  height: 28px;
  padding: 0 10px;
  font-size: 12px;
  background: var(--primary, #6644ff);
  color: #fff;
  border-radius: 6px;
}

.ai-import__btn--lg { height: 44px; padding: 0 24px; font-size: 15px; }

/* Spinner */
.ai-import__spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* AI suggestions */
.ai-import__suggestions { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
.ai-import__suggestion {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--primary-10, #ede9ff);
  border: 1px solid var(--primary-25, #c4b8ff);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 13px;
  color: var(--foreground);
}

/* Layout */
.ai-import__review-grid {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 16px;
}
@media (max-width: 1024px) {
  .ai-import__review-grid { grid-template-columns: 1fr; }
}

.ai-import__review-main { display: flex; flex-direction: column; gap: 16px; }

.ai-import__section-title {
  margin: 0 0 12px;
  font-size: 14px;
  font-weight: 700;
  color: var(--foreground);
  display: flex;
  align-items: center;
  gap: 8px;
}
.ai-import__section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.ai-import__section-header .ai-import__section-title { margin-bottom: 0; }

.ai-import__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: var(--primary, #6644ff);
  color: #fff;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 700;
}

.ai-import__row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ai-import__row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
.ai-import__field { display: flex; flex-direction: column; }

/* Specs */
.ai-import__empty {
  text-align: center;
  color: var(--foreground-subdued);
  font-size: 13px;
  padding: 24px 0;
}
.ai-import__specs-header {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr 28px;
  gap: 6px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--border-normal);
  font-size: 11px;
  font-weight: 600;
  color: var(--foreground-subdued);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.ai-import__spec-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr 28px;
  gap: 6px;
  padding: 6px 0;
  border-bottom: 1px solid var(--border-subdued, #f0f0f0);
  align-items: center;
}
.ai-import__remove {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--foreground-subdued);
  font-size: 12px;
  padding: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: color 0.15s, background 0.15s;
}
.ai-import__remove:hover { color: var(--danger); background: var(--danger-10); }

/* Actions */
.ai-import__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--background-normal, #fff);
  border: 1px solid var(--border-normal, #e0e0e0);
  border-radius: 12px;
  padding: 16px 20px;
  margin-top: 4px;
}

/* Error */
.ai-import__error-title { font-weight: 700; color: var(--danger); margin: 0 0 4px; }
.ai-import__error-msg { color: var(--danger); font-size: 13px; margin: 0 0 12px; }

/* Success */
.ai-import__success-inner { display: flex; align-items: flex-start; gap: 16px; margin-bottom: 16px; }
.ai-import__success-icon { font-size: 40px; color: var(--success, #2ecda7); }
.ai-import__success-title { font-weight: 700; color: var(--success-150, #1a7a60); margin: 0 0 4px; }
.ai-import__success-sub { font-size: 13px; color: var(--foreground-subdued); margin: 0 0 4px; }
.ai-import__success-warn { font-size: 12px; color: var(--warning); margin: 4px 0 0; }
.ai-import__success-actions { display: flex; gap: 12px; flex-wrap: wrap; }
</style>
