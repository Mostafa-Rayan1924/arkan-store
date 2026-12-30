import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import type { Category } from '@/types'
import { ProductImage } from '@/components/ui/ProductImage'

/** كارت قسم بصورة في الأعلى والاسم والعدد تحت. */
export function CategoryCard({
  category,
  image,
  count,
  index = 0,
}: {
  category: Category
  image?: string
  count: number
  index?: number
}) {
  const reduced = useReducedMotion()

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <Link
        to={`/products?category=${category.slug}`}
        className="group flex h-full flex-col overflow-hidden rounded-[1.3rem] border border-line bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-green-500/40 hover:shadow-soft"
      >
        <div className="relative overflow-hidden">
          <ProductImage
            src={image}
            alt={category.name}
            need={category.need}
            label={category.name}
            className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.06]"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>
        <div className="flex flex-1 flex-col justify-between gap-1 px-3 py-3">
          <p className="text-[0.82rem] font-bold leading-5 text-fg">{category.name}</p>
          <p className="num text-[0.72rem] font-semibold text-fg-muted">
            {count} منتج
          </p>
        </div>
      </Link>
    </motion.div>
  )
}
