import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowLeft,
  BadgeCheck,
  Leaf,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react'
import { useBundles, useCategories, useOffers, useProducts, useSettings } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Reveal } from '@/components/motion/Reveal'
import { Counter } from '@/components/motion/Counter'
import { CategoryCard } from './components/CategoryCard'
import { BestSellersCarousel } from './components/BestSellersCarousel'
import { ReviewsMarquee } from './components/ReviewsMarquee'
import { Button } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ProductCard } from '@/features/products/ProductCard'
import { BundleCard } from '@/features/bundles/BundleCard'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { Rating } from '@/components/ui/Rating'
import { formatPrice } from '@/lib/format'
import { buildWhatsappLink } from '@/lib/whatsapp'
import { bestPrice } from '@/features/products/lib'
import { useRef } from 'react'

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
}

export function HomePage() {
  const { data: settings } = useSettings()
  const { data: categories = [] } = useCategories()
  const { data: featured = [], isLoading: loadingFeatured } = useProducts({ featuredOnly: true })
  const { data: all = [] } = useProducts({ sort: 'newest' })
  const { data: bundles = [] } = useBundles()
  const { data: offers = [] } = useOffers()
  useDocumentTitle(
    'أركان | منتجات طبيعية وعضوية للعناية بالشعر والبشرة والجسم',
    'متجر أركان للمنتجات الطبيعية والعضوية: زيوت، خلطات، وعناية بالشعر والبشرة والجسم. توصيل لكل المحافظات وطلب عبر واتساب.',
  )

  const visible = settings?.home.visibleSections
  const categoryOf = (id: string) => categories.find((category) => category.id === id)
  const bestSellers = all.filter((product) => product.isBestSeller).slice(0, 4)
  const reviews = all.flatMap((product) => product.reviews.slice(0, 1).map((review) => ({ ...review, product }))).slice(0, 3)
  const ratingAverage = all.length
    ? Math.round((all.reduce((sum, product) => sum + product.rating, 0) / all.length) * 10) / 10
    : 0
  const reviewTotal = all.reduce((sum, product) => sum + product.reviewCount, 0)
  const whatsappLink = settings
    ? buildWhatsappLink(settings.whatsappNumber, 'مرحبًا أركان، عايزة أستفسر عن المنتجات.')
    : null
  // صورة لكل قسم من صور العميل الحقيقية (ويُسمح بتكرار الشكل بين قسمين)
  const categoryImage = (categoryId: string) => {
    const preferred: Record<string, string> = {
      'cat-skin': '/products/instagram/DhaPninBpIF.jpg',
      'cat-hair': '/products/instagram/DhVW_kohnoi.jpg',
      'cat-body': '/products/instagram/DhaPqM2vDDk.jpg',
      'cat-bath': '/products/instagram/DhSZhwtPxtn.jpg',
      'cat-oils': '/products/instagram/DhaPqM2vDDk.jpg',
      'cat-blends': '/products/instagram/DhSZhwtPxtn.jpg',
    }
    return (
      preferred[categoryId] ??
      all.find((product) => product.categoryId === categoryId && product.images[0])?.images[0]
    )
  }
  const heroRef = useRef<HTMLDivElement>(null)
  const heroScroll = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroParallax = useTransform(heroScroll.scrollYProgress, [0, 1], [0, -36])
  const reducedMotion = useReducedMotion()
  const heroProduct = all.find((product) => product.id === 'prd-body-lotion') ?? featured[0]
  const secondProduct = all.find((product) => product.id === 'prd-shaan-gel') ?? featured[1]

  return (
    <div className="pb-10">
      {/* ------------------------------- hero ------------------------------- */}
      <section ref={heroRef} className="relative overflow-hidden border-b border-line bg-cream dark:bg-[#131A1F]">
        <div className="organic-glow absolute inset-0 opacity-90 dark:opacity-40" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-bg to-transparent dark:from-[#12181D]" />
        <div className="container-page relative grid items-center gap-7 py-7 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-20">
          <div>
            <motion.span
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.02}
              className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-surface/80 px-4 py-1.5 text-[0.7rem] font-bold tracking-[0.12em] text-gold-700 shadow-card dark:text-gold-400"
            >
              <Leaf className="h-3.5 w-3.5" />
              {settings?.tagline ?? 'Natural, Organic, Pure'}
            </motion.span>

            <motion.h1
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.08}
              className="mt-5 text-balance font-display text-[2.15rem] font-extrabold leading-[1.18] text-fg sm:text-5xl lg:text-[3.4rem]"
            >
              {settings?.home.heroTitle ?? 'طبيعي، عضوي، نقي'}
              <span className="mt-2 block bg-gradient-to-l from-green-700 via-green-600 to-gold-600 bg-clip-text text-[1.55rem] dark:from-green-300 dark:via-green-400 dark:to-gold-300 font-bold text-transparent sm:text-3xl lg:text-4xl">
                عناية من قلب الطبيعة
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.14}
              className="mt-5 max-w-xl text-sm leading-8 text-fg-muted sm:text-[0.98rem]"
            >
              {settings?.home.heroSubtitle}
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.2}
              className="mt-5 flex items-start gap-2 rounded-2xl border border-green-500/25 bg-green-100/60 px-4 py-3 text-[0.78rem] font-medium leading-6 text-green-800 dark:border-green-500/25 dark:bg-green-900/25 dark:text-green-200"
            >
              <Truck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{settings?.deliveryNote}</span>
            </motion.div>

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.26}
              className="mt-6 flex flex-wrap items-center gap-3"
            >
              <Link to="/products">
                <Button size="lg" className="gap-2 px-7">
                  {settings?.home.heroCtaLabel ?? 'تسوقي الآن'}
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              {whatsappLink ? (
                <a href={whatsappLink} target="_blank" rel="noreferrer">
                  <Button size="lg" variant="outline" className="gap-2 px-6">
                    <MessageCircle className="h-4 w-4" />
                    اطلبي على واتساب
                  </Button>
                </a>
              ) : null}
            </motion.div>

            <motion.dl
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.32}
              className="mt-6 grid max-w-lg grid-cols-3 gap-2.5 sm:mt-8 sm:gap-3"
            >
              {[
                { label: 'قسم', value: categories.length },
                { label: 'منتج طبيعي', value: all.length },
                { label: 'تقييم العملاء', value: ratingAverage },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-line bg-surface/70 px-3 py-3 text-center">
                  <dd className="num font-display text-xl font-extrabold text-fg">
                    <Counter value={stat.value} decimals={Number.isInteger(stat.value) ? 0 : 1} />
                  </dd>
                  <dt className="mt-0.5 text-[0.66rem] text-fg-muted">{stat.label}</dt>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* composed visual: real client photos on a calm stage */}
          <motion.div
            style={reducedMotion ? undefined : { y: heroParallax }}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-lg lg:max-w-none"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2 shadow-soft">
                <Star className="h-4 w-4 fill-gold-500 text-gold-500" />
                <div className="leading-tight">
                  <p className="num text-xs font-extrabold text-fg">{ratingAverage} / 5</p>
                  <p className="num text-[0.6rem] text-fg-muted">{reviewTotal}+ تقييم</p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2 shadow-soft">
                <BadgeCheck className="h-4 w-4 text-green-600" />
                <p className="text-[0.66rem] font-semibold text-fg">منتجات أصلية من أركان</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[heroProduct, secondProduct].filter(Boolean).map((product, index) => (
                <div
                  key={product!.id}
                  className={cn(
                    'group overflow-hidden rounded-[1.6rem] border border-line bg-surface p-2 shadow-soft transition-transform hover:-translate-y-1',
                    index === 1 ? 'mt-5' : '',
                  )}
                >
                  <div className="relative overflow-hidden rounded-[1.2rem] bg-cream dark:bg-surface-2">
                    <img
                      src={product!.images[0]}
                      alt={product!.name}
                      className="h-36 w-full object-contain object-center sm:h-44 lg:h-48"
                    />
                    {index === 0 ? (
                      <span className="absolute right-2 top-2 rounded-full bg-charcoal/90 px-2.5 py-1 text-[0.6rem] font-bold text-cream">
                        الأكثر مبيعًا
                      </span>
                    ) : null}
                  </div>
                  <div className="px-2 pb-1 pt-2.5">
                    <p className="line-clamp-1 text-[0.74rem] font-bold text-fg">{product!.name}</p>
                    <p className="num mt-0.5 text-[0.7rem] text-fg-muted">من {formatPrice(bestPrice(product!))}</p>
                  </div>
                </div>
              ))}
            </div>

          </motion.div>
        </div>
      </section>

      {/* --------------------------- delivery strip --------------------------- */}
      <section aria-label="مزايا المتجر" className="mt-6 border-y border-line bg-surface py-4 sm:mt-8 sm:py-5">
        <div className="container-page grid grid-cols-2 gap-x-4 gap-y-4 sm:gap-x-6 lg:grid-cols-4">
          {[
            { icon: Truck, title: 'توصيل لكل المحافظات', body: 'رسوم ثابتة ٧٥ جنيهًا على كل الطلبات.' },
            { icon: PackageCheck, title: 'مجاني فوق ٦٠٠ جنيه', body: 'التوصيل بيبقى مجاني لما الطلب يوصل ٦٠٠ جنيه.' },
            { icon: MessageCircle, title: 'التأكيد على واتساب', body: 'طلبك يوصل لفريق أركان برسالة منظمة.' },
            { icon: ShieldCheck, title: 'منتجات أصلية', body: 'من اختيار أركان ومصادرها الموثقة.' },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">
                <item.icon className="h-[1.15rem] w-[1.15rem]" />
              </span>
              <div className="min-w-0">
                <p className="text-[0.8rem] font-bold text-fg">{item.title}</p>
                <p className="mt-0.5 text-[0.68rem] leading-5 text-fg-muted">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------ categories ------------------------------ */}
      {visible?.categories !== false ? (
        <Reveal as="section" className="container-page mt-10 md:mt-16">
          <SectionHeading
            eyebrow="الأقسام"
            title="ابدئي من اللي محتاجاه"
            description="بشرة، شعر، جسم، وحمام مغربي — كل قسم فيه اختياراته وأحجامه."
            action={
              <Link to="/products" className="text-sm font-semibold text-green-700 hover:underline dark:text-green-400">
                كل المنتجات ←
              </Link>
            }
          />
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories
              .filter((category) => category.isVisible)
              .map((category, index) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  index={index}
                  count={all.filter((product) => product.categoryId === category.id).length}
                  image={category.images?.[0] ?? categoryImage(category.id)}
                />
              ))}
          </div>
        </Reveal>
      ) : null}

      {/* ----------------------------- best sellers ----------------------------- */}
      {visible?.bestSellers !== false && bestSellers.length > 0 ? (
        <Reveal as="section" className="container-page mt-10 md:mt-16">
          <SectionHeading
            eyebrow="الأكثر مبيعًا"
            title="اللي الكل بيطلبه"
            description="المنتجات اللي بتتكرر في الطلبات عند أركان."
            action={
              <Link to="/products?sort=featured" className="text-sm font-semibold text-green-700 hover:underline dark:text-green-400">
                شوفي الكل ←
              </Link>
            }
          />
          <div className="mt-5">
            <BestSellersCarousel products={bestSellers} categoryName={(id) => categoryOf(id)?.name} />
          </div>
        </Reveal>
      ) : null}

      {/* ------------------------------- featured ------------------------------- */}
      {visible?.featured !== false ? (
        <Reveal as="section" className="container-page mt-10 md:mt-16">
          <SectionHeading eyebrow="مختارة لك" title="منتجات مميزة" description="ترشيحات فريق أركان للبداية." />
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {loadingFeatured
              ? Array.from({ length: 4 }).map((_, index) => <ProductCardSkeleton key={index} />)
              : featured.slice(0, 8).map((product) => (
                  <ProductCard key={product.id} product={product} categoryName={categoryOf(product.categoryId)?.name} />
                ))}
          </div>
        </Reveal>
      ) : null}

      {/* -------------------------------- bundles -------------------------------- */}
      {visible?.bundles !== false && bundles.length > 0 ? (
        <section className="mt-10 border-y border-line bg-cream py-10 dark:bg-[#141B21] md:mt-16 md:py-14">
          <div className="container-page">
            <SectionHeading
              eyebrow="باقات موفرة"
              title="باقات أركان"
              description="أكثر من منتج في باقة واحدة بسعر أقل."
              action={
                <Link to="/bundles" className="text-sm font-semibold text-green-700 hover:underline dark:text-green-400">
                  كل الباقات ←
                </Link>
              }
            />
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {bundles.slice(0, 4).map((bundle) => (
                <BundleCard key={bundle.id} bundle={bundle} products={all} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* -------------------------------- offers -------------------------------- */}
      {visible?.offers !== false && offers.length > 0 ? (
        <Reveal as="section" className="container-page mt-10 md:mt-16">
          <div className="relative overflow-hidden rounded-[2rem] bg-charcoal text-cream">
            <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_15%_20%,#5BAA8B_0,transparent_45%),radial-gradient(circle_at_85%_80%,#B6803B_0,transparent_45%)]" />
            <div className="relative grid gap-6 p-7 md:grid-cols-[1.15fr_1fr] md:items-center md:p-10">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[0.68rem] text-gold-300">
                  <Sparkles className="h-3.5 w-3.5" /> عروض سارية
                </span>
                <h2 className="font-display text-2xl font-extrabold text-cream">عروض أركان الحالية</h2>
                <p className="max-w-lg text-[0.82rem] leading-7 text-cream/75">
                  {offers.slice(0, 2).map((offer) => offer.name).join(' — ')}
                </p>
                <Link to="/offers">
                  <Button variant="gold" className="mt-1">شوفي كل العروض</Button>
                </Link>
              </div>
              <ul className="space-y-2">
                {offers.slice(0, 3).map((offer) => (
                  <li
                    key={offer.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[0.74rem] text-cream/85"
                  >
                    <span className="line-clamp-1">{offer.name}</span>
                    <span className="num shrink-0 rounded-full bg-gold-500/20 px-2 py-1 text-[0.62rem] text-gold-300">
                      {offer.discountType === 'percent' ? `${offer.discountValue}%` : formatPrice(offer.discountValue)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      ) : null}

      {/* ------------------------------ reviews ------------------------------ */}
      {visible?.testimonials !== false ? (
        <Reveal as="section" className="container-page mt-10 md:mt-16">
          <SectionHeading
            eyebrow="آراء العملاء"
            title="تقييمات العميلات"
            description="تقييمات توضيحية للمرحلة التجريبية — تُستبدل بتقييمات حقيقية عند ربط الباك إند."
          />
          <div className="mt-6 grid gap-4 lg:grid-cols-[0.8fr_1.6fr]">
            <div className="flex flex-col justify-center gap-2 rounded-[1.6rem] border border-line bg-surface p-6 text-center">
              <p className="num font-display text-4xl font-extrabold text-fg"><Counter value={ratingAverage} decimals={1} /></p>
              <div className="flex justify-center">
                <Rating value={ratingAverage} showValue={false} size="md" />
              </div>
              <p className="num text-[0.72rem] text-fg-muted">من <Counter value={reviewTotal} />+ تقييم</p>
              <div className="mt-3 space-y-1.5">
                {[5, 4, 3].map((stars, index) => (
                  <div key={stars} className="flex items-center gap-2">
                    <span className="num w-3 text-[0.65rem] text-fg-soft">{stars}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-gold-500" style={{ width: `${[78, 16, 6][index]}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="min-w-0">
              <ReviewsMarquee
                reviews={reviews.map((review) => ({
                  id: review.id,
                  rating: review.rating,
                  body: review.body,
                  author: review.author,
                  verified: review.verified,
                  productName: review.product.name,
                }))}
              />
            </div>
          </div>
        </Reveal>
      ) : null}

      {/* -------------------------------- about -------------------------------- */}
      {visible?.about !== false ? (
        <Reveal as="section" className="container-page mt-10 md:mt-16">
          <div className="grid items-center gap-8 rounded-[2rem] border border-line bg-surface p-5 md:grid-cols-2 md:p-8">
            <div className="space-y-4">
              <SectionHeading eyebrow="حكايتنا" title={settings?.home.aboutTitle ?? 'عن أركان'} />
              <p className="text-[0.86rem] leading-8 text-fg-muted">{settings?.home.aboutBody}</p>
              <div className="flex flex-wrap gap-2">
                {['زيوت طبيعية', 'خلطات', 'عناية بالشعر', 'عناية بالبشرة', 'الحمام المغربي'].map((tag) => (
                  <span key={tag} className="rounded-full bg-cream px-3 py-1.5 text-[0.68rem] font-medium text-fg-muted dark:bg-surface-2">
                    {tag}
                  </span>
                ))}
              </div>
              <Link to="/about" className="inline-block">
                <Button variant="outline" size="sm">اعرفي أكتر</Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <img src="/products/instagram/DhSZhwtPxtn.jpg" alt="فرع أركان" className="h-44 w-full rounded-[1.3rem] object-cover" loading="lazy" />
              <img src="/products/instagram/DhfcdzehxWZ.jpg" alt="فرع أركان" className="mt-5 h-44 w-full rounded-[1.3rem] object-cover" loading="lazy" />
            </div>
          </div>
        </Reveal>
      ) : null}

      {/* ------------------------------- contact ------------------------------- */}
      {visible?.contact !== false ? (
        <Reveal as="section" className="container-page mt-10 md:mt-16">
          <div className="overflow-hidden rounded-[2rem] border border-green-700/20 bg-green-700 dark:border-green-500/20 dark:bg-[#1B3A2F]">
            <div className="grid items-center gap-6 p-7 md:grid-cols-[1.4fr_1fr] md:p-10">
              <div>
                <h2 className="font-display text-xl font-extrabold text-white sm:text-2xl">عندك سؤال؟ كلمينا على واتساب</h2>
                <p className="mt-2 max-w-xl text-[0.82rem] leading-7 text-white/85">
                  فريق أركان بيرد على استفساراتك عن المنتجات والمكونات وأوقات التوصيل.
                </p>
                <p className="mt-3 text-[0.72rem] text-white/70">{settings?.deliveryNote}</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row md:justify-end">
                {whatsappLink ? (
                  <a href={whatsappLink} target="_blank" rel="noreferrer" className="inline-flex">
                    <Button variant="gold" size="lg" className="w-full gap-2">
                      <MessageCircle className="h-4 w-4" /> افتحي واتساب
                    </Button>
                  </a>
                ) : (
                  <p className="rounded-2xl bg-white/10 px-4 py-3 text-[0.72rem] text-white">
                    رقم واتساب المتجر غير مضبوط في الإعدادات.
                  </p>
                )}
                <Link to="/contact" className="inline-flex">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    بيانات التواصل
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      ) : null}
    </div>
  )
}
