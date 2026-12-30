import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'

/**
 * ظهور هادئ عند الوصول للعنصر أثناء التمرير.
 * بيتحول لظهور فوري لو المستخدم مفعّل "تقليل الحركة".
 */
export function Reveal({
  children,
  delay = 0,
  y = 20,
  className,
  as = 'div',
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'section' | 'li'
}) {
  const reduced = useReducedMotion()
  const Component = motion[as] as typeof motion.div

  if (reduced) {
    const Plain = as
    return <Plain className={className}>{children}</Plain>
  }

  return (
    <Component
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Component>
  )
}
