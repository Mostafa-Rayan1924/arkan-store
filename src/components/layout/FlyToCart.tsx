import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

type Flight = { id: number; fromX: number; fromY: number; toX: number; toY: number }

export const FLY_TO_CART_EVENT = 'arkan:fly-to-cart'

/** يطلق رحلة صغيرة من مكان الإضافة لحد أيقونة السلة. */
export function flyToCart(from: { x: number; y: number }) {
  const target = document.querySelector('[data-cart-target]')
  if (!target) return
  const rect = target.getBoundingClientRect()
  window.dispatchEvent(
    new CustomEvent(FLY_TO_CART_EVENT, {
      detail: { x: from.x, y: from.y, toX: rect.left + rect.width / 2, toY: rect.top + rect.height / 2 },
    }),
  )
}

export function FlyToCart() {
  const [flights, setFlights] = useState<Flight[]>([])
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    let counter = 0
    const onFly = (event: Event) => {
      const detail = (event as CustomEvent<{ x: number; y: number; toX: number; toY: number }>).detail
      if (!detail) return
      const id = ++counter
      setFlights((current) => [...current, { id, fromX: detail.x, fromY: detail.y, toX: detail.toX, toY: detail.toY }])
      window.setTimeout(() => setFlights((current) => current.filter((flight) => flight.id !== id)), 700)
    }
    window.addEventListener(FLY_TO_CART_EVENT, onFly)
    return () => window.removeEventListener(FLY_TO_CART_EVENT, onFly)
  }, [reduced])

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]">
      <AnimatePresence>
        {flights.map((flight) => (
          <motion.span
            key={flight.id}
            initial={{ x: flight.fromX, y: flight.fromY, scale: 1, opacity: 0.95 }}
            animate={{ x: flight.toX, y: flight.toY, scale: 0.35, opacity: 0.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.3, 0.7, 0.3, 1] }}
            className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full bg-green-600 text-[0.7rem] font-bold text-white shadow-lift"
          >
            +١
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  )
}
