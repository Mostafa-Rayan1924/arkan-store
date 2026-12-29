import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'max-w-lg',
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  size?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button aria-label="إغلاق" className="absolute inset-0 bg-ink-900/45" onClick={onClose} />
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className={`relative w-full ${size} rounded-t-[1.75rem] bg-white p-5 shadow-lift sm:rounded-[1.75rem]`}
          >
            <header className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink-800">{title}</h2>
              <button
                onClick={onClose}
                aria-label="إغلاق"
                className="rounded-full p-2 text-charcoal transition-colors hover:bg-cream-200"
              >
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="max-h-[65vh] overflow-y-auto">{children}</div>
            {footer ? <div className="mt-4 flex flex-wrap gap-2">{footer}</div> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
