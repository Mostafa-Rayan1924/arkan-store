import { BadgeCheck } from 'lucide-react'
import { Rating } from '@/components/ui/Rating'

type Review = {
  id: string
  rating: number
  body: string
  author: string
  verified?: boolean
  productName: string
}

/** شريط آراء بيتحرك ببطء، بيقف عند التحويم، وبيتحول لشبكة ثابتة مع تقليل الحركة. */
export function ReviewsMarquee({ reviews }: { reviews: Review[] }) {
  const loop = [...reviews, ...reviews]

  return (
    <div className="marquee relative overflow-hidden [mask-image:linear-gradient(to_left,transparent,black_6%,black_94%,transparent)] motion-reduce:[mask-image:none]">
      <ul className="marquee-track flex w-max gap-3 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center">
        {loop.map((review, index) => (
          <li
            key={`${review.id}-${index}`}
            className="flex w-[17rem] shrink-0 flex-col gap-2 rounded-[1.3rem] border border-line bg-surface p-4 sm:w-[20rem]"
            aria-hidden={index >= reviews.length}
          >
            <div className="flex items-center justify-between">
              <Rating value={review.rating} showValue={false} />
              {review.verified ? <BadgeCheck className="h-4 w-4 text-green-600" /> : null}
            </div>
            <blockquote className="line-clamp-3 text-[0.78rem] leading-6 text-fg-muted">«{review.body}»</blockquote>
            <p className="mt-auto text-[0.68rem] font-semibold text-fg">
              {review.author}
              <span className="font-normal text-fg-soft"> · {review.productName}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
