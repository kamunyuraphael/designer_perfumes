import axios from 'axios'
import { uploadsApi } from '../models/admin'
import type { PerfumeImage } from '../models/perfume'

export const MAX_FILE_MB = 10 // Cloudinary's limit on the free plan
const MAX_SIDE = 2000 // plenty for a shop photo, and about 10x smaller than a raw phone picture

// Phone photos are often 4 to 12 MB. Shrinking them first makes the upload fast on mobile data.
// If the browser cannot read the format (HEIC in Chrome), the original is sent and Cloudinary converts it.
async function shrink(file: File): Promise<Blob> {
  if (file.size < 1_000_000 || !/^image\/(jpeg|png|webp)$/.test(file.type)) return file
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88))
    return blob && blob.size < file.size ? blob : file
  } catch {
    return file
  }
}

export function checkPhoto(file: File): string | null {
  if (!file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) return `${file.name} is not a photo.`
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `${file.name} is larger than ${MAX_FILE_MB} MB.`
  return null
}

// Gets a signature from our server, then uploads straight to Cloudinary (the file never passes through our server)
export async function uploadPhoto(file: File, onProgress: (percent: number) => void): Promise<PerfumeImage> {
  const [sig, body] = await Promise.all([uploadsApi.sign(), shrink(file)])

  const form = new FormData()
  form.append('file', body, file.name)
  form.append('api_key', sig.apiKey)
  form.append('timestamp', String(sig.timestamp))
  form.append('signature', sig.signature)
  form.append('folder', sig.folder)
  form.append('allowed_formats', sig.allowedFormats)

  // A plain axios call: our API instance would attach the login token, which Cloudinary must not receive
  const { data } = await axios.post<{ public_id: string; secure_url: string }>(
    `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
    form,
    {
      timeout: 120_000,
      onUploadProgress: (e) => e.total && onProgress(Math.round((e.loaded / e.total) * 100)),
    },
  )
  return { publicId: data.public_id, url: data.secure_url }
}

export function photoErrorMessage(error: unknown, fileName: string): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return `${fileName}: the upload could not reach Cloudinary. Check your connection and try again.`
    const detail = (error.response.data as { error?: { message?: string } } | undefined)?.error?.message
    // Our own server answers with { message } (for example when the Cloudinary keys are missing)
    const ours = (error.response.data as { message?: string } | undefined)?.message
    return `${fileName}: ${detail ?? ours ?? 'the upload failed.'}`
  }
  return `${fileName}: the upload failed.`
}
