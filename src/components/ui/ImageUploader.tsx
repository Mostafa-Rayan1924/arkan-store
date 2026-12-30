import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, GripVertical, ImagePlus, Link2, Loader2, X } from 'lucide-react'
import { imageStorage } from '@/lib/imageStorage'

type Props = {
  images: string[]
  onChange: (images: string[]) => void
  max?: number
  label?: string
}

export function ImageUploader({ images, onChange, max = 5, label = 'صور المنتج' }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [showUrl, setShowUrl] = useState(false)
  const [urlDraft, setUrlDraft] = useState('')

  const full = images.length >= max

  async function addFiles(files: FileList | File[]) {
    const list = Array.from(files).slice(0, max - images.length)
    if (list.length === 0) return
    setBusy(true)
    setError(null)
    try {
      const next: string[] = []
      for (const file of list) {
        const stored = await imageStorage.put(file)
        // الصورة نفسها ما تتكررش لو رجعت في حدث تاني
        if (!images.includes(stored) && !next.includes(stored)) next.push(stored)
      }
      if (next.length > 0) onChange([...images, ...next].slice(0, max))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصل خطأ في الصورة')
    } finally {
      setBusy(false)
    }
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= images.length) return
    const next = [...images]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-fg">{label}</p>
        <span className="num text-[0.7rem] text-fg-soft">
          {images.length} / {max}
        </span>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragOver(false)
          if (event.dataTransfer.files?.length) void addFiles(event.dataTransfer.files)
        }}
        className={
          'rounded-2xl border border-dashed p-3 transition-colors ' +
          (dragOver ? 'border-green-500 bg-green-50/60 dark:bg-green-900/20' : 'border-line bg-surface-2/40')
        }
      >
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {images.map((src, index) => (
            <div
              key={`${src.slice(-24)}-${index}`}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragEnd={() => setDragIndex(null)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault()
                if (dragIndex !== null && dragIndex !== index) move(dragIndex, index)
                setDragIndex(null)
              }}
              className={
                'group relative aspect-square overflow-hidden rounded-xl border bg-white ' +
                (dragIndex === index ? 'border-green-500 opacity-60 ' : 'border-line ')
              }
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
              {index === 0 ? (
                <span className="absolute inset-x-0 bottom-0 bg-charcoal/80 py-0.5 text-center text-[0.6rem] font-bold text-white">
                  الصورة الأساسية
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => onChange(images.filter((_, i) => i !== index))}
                title="حذف الصورة"
                className="absolute left-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-danger shadow-sm"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <span className="absolute right-1 top-1 rounded-md bg-white/85 p-0.5 text-fg-soft" title="اسحب للترتيب">
                <GripVertical className="h-3.5 w-3.5" />
              </span>
              <div className="absolute inset-x-1 bottom-6 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => move(index, index + 1)}
                  disabled={index === images.length - 1}
                  title="أخّري الصورة"
                  className="grid h-6 w-6 place-items-center rounded-full bg-white/90 text-fg shadow-sm disabled:opacity-30"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, index - 1)}
                  disabled={index === 0}
                  title="قدّمي الصورة"
                  className="grid h-6 w-6 place-items-center rounded-full bg-white/90 text-fg shadow-sm disabled:opacity-30"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {!full ? (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="grid aspect-square place-items-center rounded-xl border border-line bg-surface text-fg-soft transition-colors hover:border-green-500 hover:text-green-700"
            >
              <span className="flex flex-col items-center gap-1 text-[0.65rem] font-semibold">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
                {busy ? 'بنجهّز...' : 'إضافة صورة'}
              </span>
            </button>
          ) : null}
        </div>

        <p className="mt-2 text-[0.65rem] leading-5 text-fg-soft">
          اسحب صورة هنا أو اضغط «إضافة صورة» تختار من جهازك. الصورة الأولى هي اللي تظهر في الكارت، واسحب الصور بترتيبك.
          {full ? ' وصلت للحد الأقصى (٥ صور).' : ''}
        </p>
        {error ? <p className="mt-1 text-[0.7rem] font-semibold text-danger">{error}</p> : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        onChange={(event) => {
          if (event.target.files?.length) void addFiles(event.target.files)
          event.target.value = ''
        }}
      />

      <button
        type="button"
        onClick={() => setShowUrl((value) => !value)}
        className="flex items-center gap-1 text-[0.68rem] text-fg-soft hover:text-green-700"
      >
        <Link2 className="h-3 w-3" />
        خيارات متقدمة: استخدام رابط صورة جاهز
      </button>
      {showUrl ? (
        <div className="flex gap-2">
          <input
            value={urlDraft}
            onChange={(event) => setUrlDraft(event.target.value)}
            placeholder="/products/instagram/example.jpg"
            dir="ltr"
            className="flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-xs text-fg"
          />
          <button
            type="button"
            disabled={!urlDraft.trim() || full}
            onClick={() => {
              onChange([...images, urlDraft.trim()].slice(0, max))
              setUrlDraft('')
            }}
            className="rounded-xl bg-charcoal px-3 py-2 text-xs font-semibold text-white disabled:opacity-40"
          >
            إضافة
          </button>
        </div>
      ) : null}
    </div>
  )
}
