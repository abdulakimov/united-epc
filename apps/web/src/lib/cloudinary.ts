import 'server-only'
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME ?? '',
  api_key: process.env.CLOUDINARY_API_KEY ?? '',
  api_secret: process.env.CLOUDINARY_API_SECRET ?? '',
  secure: true,
})

export interface UploadedImage {
  public_id: string
  url: string
  width: number
  height: number
}

/**
 * Upload an image to Cloudinary from a Buffer or a remote URL.
 * Returns the stored public_id + secure_url + dimensions.
 */
export async function uploadImage(
  source: Buffer | string,
  folder = 'unitedepc/products',
): Promise<UploadedImage> {
  const payload: string =
    typeof source === 'string'
      ? source
      : `data:image/jpeg;base64,${source.toString('base64')}`

  const res = await cloudinary.uploader.upload(payload, {
    folder,
    resource_type: 'image',
    overwrite: false,
    unique_filename: true,
  })

  return {
    public_id: res.public_id,
    url: res.secure_url,
    width: res.width,
    height: res.height,
  }
}

/**
 * Upload a fixed-public_id asset (used for the brand watermark logo).
 * Overwrites any existing asset at that id.
 */
export async function uploadFixed(
  source: Buffer | string,
  publicId: string,
): Promise<UploadedImage> {
  const payload: string =
    typeof source === 'string'
      ? source
      : `data:image/png;base64,${source.toString('base64')}`

  const res = await cloudinary.uploader.upload(payload, {
    public_id: publicId,
    overwrite: true,
    resource_type: 'image',
  })

  return {
    public_id: res.public_id,
    url: res.secure_url,
    width: res.width,
    height: res.height,
  }
}

/** Delete an image by public_id. */
export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId)
}

export { cloudinary }
