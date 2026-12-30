import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { useSettings } from '@/hooks/queries'
import { useArabicDigits } from '@/lib/digits'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
})

/** Applies the merchant's brand colours as CSS variables at runtime. */
function ThemeBridge() {
  const { data: settings } = useSettings()

  useEffect(() => {
    if (!settings) return
    const root = document.documentElement
    root.style.setProperty('--color-charcoal', settings.theme.charcoal)
    root.style.setProperty('--color-green-500', settings.theme.green)
    root.style.setProperty('--color-gold-600', settings.theme.gold)
    root.style.setProperty('--color-cream', settings.theme.cream)
  }, [settings])

  return null
}

export function AppProviders({ children }: { children: ReactNode }) {
  useArabicDigits()

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeBridge />
      {children}
      <Toaster position="top-center" dir="rtl" richColors closeButton />
    </QueryClientProvider>
  )
}
