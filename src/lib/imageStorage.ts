/**
 * مكان تخزين صور الداشبورد — ملف واحد بس.
 * دلوقتي التخزين محلي: الصورة بتتصغّر وبتتضغط في المتصفح وبتتحفظ في نفس
 * قاعدة بيانات المتجر المحلية (localStorage). لما يبقى فيه Vercel Blob
 * بنغيّر put() بس عشان ترفع وترجّع رابط CDN، وباقي الموقع ما يتغيّرش.
 */
export const IMAGE_STORAGE_MODE: 'local' | 'blob' = 'local'

const MAX_EDGE = 1100
const QUALITY = 0.72
const HARD_LIMIT_BYTES = 320 * 1024

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('الصورة مش مقروءة'))
    }
    img.src = url
  })
}

/** يصغّر ويضغط الصورة في المتصفح قبل التخزين. */
export async function compressImage(file: File): Promise<string> {
  const img = await loadImage(file)
  const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height))
  const width = Math.max(1, Math.round(img.width * scale))
  const height = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('المتصفح مش قادر يجهّز الصورة')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(img, 0, 0, width, height)

  let quality = QUALITY
  let dataUrl = canvas.toDataURL('image/webp', quality)
  while (dataUrl.length * 0.75 > HARD_LIMIT_BYTES && quality > 0.4) {
    quality -= 0.1
    dataUrl = canvas.toDataURL('image/webp', quality)
  }
  return dataUrl
}

export const imageStorage = {
  mode: IMAGE_STORAGE_MODE,
  /** يرجّع القيمة اللي تتخزن في المتجر: دلوقتي data URL، وبعدين رابط Blob. */
  async put(file: File): Promise<string> {
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) throw new Error('المسموح JPG أو PNG أو WebP بس')
    return compressImage(file)
  },
  /** الصور القديمة (/products/instagram/...) بتفضل زي ما هي. */
  isUploaded(value?: string) {
    return Boolean(value && (value.startsWith('data:image/') || value.startsWith('http')))
  },
}
