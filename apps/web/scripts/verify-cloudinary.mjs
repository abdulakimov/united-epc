// Phase 1.6 verify: upload a test image to Cloudinary, print the result as JSON.
// Run: node --env-file=.env.local scripts/verify-cloudinary.mjs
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
const up = await cloudinary.uploader.upload(b64, { folder: 'unitedepc/products', resource_type: 'image' })

console.log(JSON.stringify({ public_id: up.public_id, url: up.secure_url, width: up.width, height: up.height }))
