// One-off: upload the brand watermark logo to Cloudinary at a fixed public_id.
// Run: node --env-file=.env.local scripts/upload-watermark.mjs
import { v2 as cloudinary } from 'cloudinary'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

const file = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'public', 'brand-watermark.png')
const b64 = `data:image/png;base64,${readFileSync(file).toString('base64')}`

const res = await cloudinary.uploader.upload(b64, {
  public_id: 'unitedepc/brand/watermark',
  overwrite: true,
  resource_type: 'image',
})

console.log('Watermark uploaded:')
console.log('  public_id:', res.public_id)
console.log('  url:', res.secure_url)
console.log('  size:', res.width + 'x' + res.height)
