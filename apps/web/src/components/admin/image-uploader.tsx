'use client'

import { useRef, useState } from 'react'
import { CldImage } from '@/components/shared/cld-image'
import { Upload, X, Star } from 'lucide-react'

export interface UploadedImg {
  cloudinary_public_id: string
  url: string
  width?: number | null
  height?: number | null
  is_primary?: boolean
}

interface ImageUploaderProps {
  value: UploadedImg[]
  onChange: (imgs: UploadedImg[]) => void
  folder?: string
  /** single = one image (logos/banners); multiple = gallery. */
  multiple?: boolean
  label?: string
}

export function ImageUploader({
  value,
  onChange,
  folder = 'unitedepc/products',
  multiple = true,
  label = 'Rasmlar',
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)
    setError('')
    const next: UploadedImg[] = multiple ? [...value] : []
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('folder', folder)
        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error ?? 'Yuklashda xatolik')
          continue
        }
        next.push({
          cloudinary_public_id: data.public_id,
          url: data.url,
          width: data.width,
          height: data.height,
          is_primary: next.length === 0,
        })
        if (!multiple) break
      }
      onChange(next)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function remove(i: number) {
    const next = value.filter((_, idx) => idx !== i)
    if (next.length > 0 && !next.some((x) => x.is_primary)) next[0]!.is_primary = true
    onChange(next)
  }

  function setPrimary(i: number) {
    onChange(value.map((img, idx) => ({ ...img, is_primary: idx === i })))
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">{label}</label>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1.5 rounded-lg border border-input px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
        >
          <Upload className="size-3.5" />
          {uploading ? 'Yuklanmoqda...' : multiple ? "Rasm qo'shish" : 'Rasm yuklash'}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        hidden
        onChange={(e) => handleFiles(e.target.files)}
      />

      {error && <p className="mb-2 text-xs text-destructive">{error}</p>}

      {value.length === 0 ? (
        <div
          onClick={() => inputRef.current?.click()}
          className="flex h-28 cursor-pointer items-center justify-center rounded-lg border border-dashed border-input text-xs text-muted-foreground hover:border-brand"
        >
          Rasm yuklash uchun bosing
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {value.map((img, i) => (
            <div
              key={img.cloudinary_public_id}
              className={`group relative aspect-square overflow-hidden rounded-lg border bg-muted/40 ${
                img.is_primary ? 'border-brand ring-1 ring-brand' : 'border-border'
              }`}
            >
              <CldImage publicId={img.cloudinary_public_id} alt="" fill sizes="120px" className="object-contain p-1" />
              <div className="absolute inset-0 flex items-start justify-end gap-1 bg-black/0 p-1 opacity-0 transition-opacity group-hover:bg-black/10 group-hover:opacity-100">
                {multiple && (
                  <button
                    type="button"
                    onClick={() => setPrimary(i)}
                    title="Asosiy rasm"
                    className="rounded bg-card/90 p-1 text-muted-foreground hover:text-brand"
                  >
                    <Star className={`size-3 ${img.is_primary ? 'fill-brand text-brand' : ''}`} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(i)}
                  title="O'chirish"
                  className="rounded bg-card/90 p-1 text-muted-foreground hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
