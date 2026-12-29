import { Link } from 'react-router-dom'
import { ArrowLeft, BadgeCheck, Leaf, MessageCircle, Sparkles, Truck } from 'lucide-react'
import { useBundles, useCategories, useOffers, useProducts, useSettings } from '@/hooks/queries'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { Button } from '@/components/ui/Button'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ProductCard } from '@/features/products/ProductCard'
import { BundleCard } from '@/features/bundles/BundleCard'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { formatPrice } from '@/lib/format'
import { buildWhatsappLink } from '@/lib/whatsapp'

const featureIcons = [Leaf, Truck, MessageCircle, Sparkles]

export function HomePage() {
  const { data: settings } = useSettings()
  const { data: categories = [] } = useCategories()
  const { data: featured = [], isLoading: loadingFeatured } = useProducts({ featuredOnly: true })
  const { data: newest = [], isLoading: loadingNewest } = useProducts({ sort: 'newest' })
  const { data: bundles = [] } = useBundles()
  const { data: offers = [] } = useOffers()
  useDocumentTitle(
    'أركان | منتجات طبيعية وعضوية للعناية بالشعر والبشرة والجسم',
    'متجر أركان للمنتجات الطبيعية والعضوية: زيوت، خلطات، وعناية بالشعر والبشرة والجسم. اطلب عبر واتساب.',
  )

  const visible = settings?.home.visibleSections
  const categoryName = (id: string) => categories.find((category) => category.id === id)?.name
  const whatsappLink = settings
    ? buildWhatsappLink(settings.whatsappNumber, 'مرحبًا أركان، عايزة أستفسر عن المنتجات.')
    : null

  return (
    <div className="pb-6">
      <section className="relative overflow-hidden bg-cream">
        <div className="organic-glow absolute inset-0" />
        <div className="container-page relative grid gap-10 py-12 md:grid-cols-2 md:items-center md:py-20">
          <div className="w-full space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-white/70 px-4 py-1.5 text-xs font-semibold text-gold-700">
              <Leaf className="h-3.5 w-3.5" />
              {settings?.tagline ?? 'Natural, Organic, Pure'}
            </span>
            <h1 className="text-balance text-3xl font-extrabold leading-tight text-ink-800 sm:text-4xl lg:text-5xl">
              {settings?.home.heroTitle ?? 'طبيعي، عضوي، نقي'}
            </h1>
            <p className="max-w-lg text-sm leading-8 text-charcoal-500 sm:text-base">{settings?.home.heroSubtitle}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/products">
                <Button size="lg" className="gap-2">
                  {settings?.home.heroCtaLabel ?? 'تسوقي الآن'}
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              {whatsappLink ? (
                <a href={whatsappLink} target="_blank" rel="noreferrer">
                  <Button size="lg" variant="outline" className="gap-2">
                    <MessageCircle className="h-4 w-4" />
                    اسألي على واتساب
                  </Button>
                </a>
              ) : null}
            </div>
            <dl className="grid max-w-md grid-cols-3 gap-3 pt-4">
              {[
                { label: 'منتجات طبيعية', value: '١٠٠٪' },
                { label: 'توصيل لكل المحافظات', value: '٧٥ ج' },
                { label: 'طلب عبر واتساب', value: 'مباشر' },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-white/70 p-3 text-center">
                  <dt className="text-[0.65rem] text-charcoal-400">{item.label}</dt>
                  <dd className="font-display text-sm font-bold text-green-700">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[3rem] border border-white/70 bg-white shadow-lift">
              <img
                src={settings?.home.heroImage ?? '/products/instagram/DhaPqM2vDDk.jpg'}
                alt="منتجات أركان"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 right-2 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-soft sm:right-6">
              <BadgeCheck className="h-5 w-5 text-green-600" />
              <div className="text-[0.7rem] leading-4">
                <p className="font-semibold text-ink-800">مكونات طبيعية</p>
                <p className="text-charcoal-400">من اختيار أركان</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page -mt-6 md:-mt-8">
        <div className="grid gap-3 rounded-[1.75rem] border border-cream-200 bg-white p-4 shadow-soft sm:grid-cols-2 lg:grid-cols-4">
          {(settings?.home.featureItems ?? []).map((feature, index) => {
            const Icon = featureIcons[index % featureIcons.length]
            return (
              <div key={feature.id} className="flex items-start gap-3 rounded-2xl p-3">
                <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-800">{feature.title}</p>
                  <p className="text-xs leading-6 text-charcoal-400">{feature.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {visible?.categories !== false ? (
        <section className="container-page mt-14">
          <SectionHeading
            eyebrow="الأقسام"
            title="ابدئي من القسم اللي يناسبك"
            description="زيوت، خلطات، عناية بالشعر والبشرة والجسم، ومستلزمات الحمام المغربي."
            action={
              <Link to="/products" className="text-sm font-semibold text-green-700 hover:text-green-800">
                كل المنتجات ←
              </Link>
            }
          />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {categories
              .filter((category) => category.isVisible)
              .map((category) => (
                <Link
                  key={category.id}
                  to={`/products?category=${category.slug}`}
                  className="group flex flex-col items-center gap-2 rounded-[1.5rem] border border-cream-200 bg-white p-4 text-center transition-all hover:-translate-y-1 hover:border-green-200 hover:shadow-soft"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-cream text-green-700 transition-colors group-hover:bg-green-100">
                    <Leaf className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold text-ink-800">{category.name}</span>
                </Link>
              ))}
          </div>
        </section>
      ) : null}

      {visible?.featured !== false ? (
        <section className="container-page mt-16">
          <SectionHeading eyebrow="مختارة لك" title="منتجات مميزة" description="أكثر المنتجات اللي بنرشحها للبداية." />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {loadingFeatured
              ? Array.from({ length: 4 }).map((_, index) => <ProductCardSkeleton key={index} />)
              : featured
                  .slice(0, 8)
                  .map((product) => (
                    <ProductCard key={product.id} product={product} categoryName={categoryName(product.categoryId)} />
                  ))}
          </div>
        </section>
      ) : null}

      {visible?.bundles !== false && bundles.length > 0 ? (
        <section className="mt-16 bg-cream py-14">
          <div className="container-page">
            <SectionHeading
              eyebrow="باقات موفرة"
              title="باقات أركان"
              description="أكثر من منتج في باقة واحدة بسعر أقل."
              action={
                <Link to="/bundles" className="text-sm font-semibold text-green-700 hover:text-green-800">
                  كل الباقات ←
                </Link>
              }
            />
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {bundles.slice(0, 4).map((bundle) => (
                <BundleCard key={bundle.id} bundle={bundle} products={newest} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {visible?.offers !== false && offers.length > 0 ? (
        <section className="container-page mt-16">
          <div className="overflow-hidden rounded-[2rem] bg-charcoal text-cream">
            <div className="grid gap-6 p-8 md:grid-cols-[1.2fr_1fr] md:items-center md:p-10">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-gold-300">
                  <Sparkles className="h-3.5 w-3.5" /> عروض سارية
                </span>
                <h2 className="text-2xl font-bold text-cream">عروض أركان الحالية</h2>
                <p className="max-w-lg text-sm leading-7 text-cream/70">
                  {offers
                    .slice(0, 2)
                    .map((offer) => offer.name)
                    .join(' — ')}
                </p>
                <Link to="/offers">
                  <Button variant="gold" className="mt-2">
                    شوفي كل العروض
                  </Button>
                </Link>
              </div>
              <ul className="space-y-2">
                {offers.slice(0, 3).map((offer) => (
                  <li
                    key={offer.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 px-4 py-3 text-xs text-cream/80"
                  >
                    <span>{offer.name}</span>
                    <span className="num shrink-0 rounded-full bg-gold-500/20 px-2 py-1 text-[0.65rem] text-gold-300">
                      {offer.discountType === 'percent' ? `${offer.discountValue}%` : formatPrice(offer.discountValue)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      {visible?.newest !== false ? (
        <section className="container-page mt-16">
          <SectionHeading eyebrow="وصل حديثًا" title="أحدث المنتجات" />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {loadingNewest
              ? Array.from({ length: 4 }).map((_, index) => <ProductCardSkeleton key={index} />)
              : newest
                  .slice(0, 4)
                  .map((product) => (
                    <ProductCard key={product.id} product={product} categoryName={categoryName(product.categoryId)} />
                  ))}
          </div>
        </section>
      ) : null}

      {visible?.about !== false ? (
        <section className="container-page mt-16">
          <div className="grid items-center gap-8 rounded-[2rem] border border-cream-200 bg-white p-6 md:grid-cols-2 md:p-10">
            <div className="space-y-4">
              <SectionHeading eyebrow="حكايتنا" title={settings?.home.aboutTitle ?? 'عن أركان'} />
              <p className="text-sm leading-8 text-charcoal-500">{settings?.home.aboutBody}</p>
              <div className="flex flex-wrap gap-2 text-xs text-charcoal-500">
                {['زيوت طبيعية', 'خلطات', 'عناية بالشعر', 'عناية بالبشرة', 'الحمام المغربي'].map((tag) => (
                  <span key={tag} className="rounded-full bg-cream px-3 py-1.5">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <img
                src="/products/instagram/DhSZhwtPxtn.jpg"
                alt="فرع أركان"
                className="h-48 w-full rounded-[1.5rem] object-cover"
                loading="lazy"
              />
              <img
                src="/products/instagram/DhfcdzehxWZ.jpg"
                alt="فرع أركان"
                className="mt-6 h-48 w-full rounded-[1.5rem] object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      ) : null}

      {visible?.testimonials !== false ? (
        <section className="container-page mt-16">
          <SectionHeading
            eyebrow="آراء العملاء"
            title="تجارب من عميلات أركان"
            description="مقتطفات من مراجعات نُشرت على حساب أركان."
          />
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {[
              { name: 'منى', text: 'المنتجات وصلت بسرعة والتغليف جميل جدًا.' },
              { name: 'سارة', text: 'البادي لوشن ريحته تحفة وترطيبه طويل.' },
              { name: 'هبة', text: 'التعامل على واتساب سهل جدًا والرد سريع.' },
            ].map((review) => (
              <figure key={review.name} className="rounded-[1.5rem] border border-cream-200 bg-white p-5">
                <blockquote className="text-sm leading-7 text-charcoal-500">«{review.text}»</blockquote>
                <figcaption className="mt-3 text-xs font-semibold text-ink-800">{review.name}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-3 text-[0.7rem] text-charcoal-400">آراء توضيحية للمرحلة التجريبية.</p>
        </section>
      ) : null}

      {visible?.contact !== false ? (
        <section className="container-page mt-16">
          <div className="rounded-[2rem] bg-green-700 p-8 text-center text-white md:p-12">
            <h2 className="text-2xl font-bold text-white">عندك سؤال؟ كلمينا على واتساب</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-white/80">
              فريق أركان بيرد على استفساراتك عن المنتجات والمكونات وأوقات التوصيل.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {whatsappLink ? (
                <a href={whatsappLink} target="_blank" rel="noreferrer">
                  <Button variant="gold" size="lg" className="gap-2">
                    <MessageCircle className="h-4 w-4" /> افتحي واتساب
                  </Button>
                </a>
              ) : (
                <p className="rounded-2xl bg-white/10 px-4 py-3 text-xs">رقم واتساب المتجر غير مضبوط في الإعدادات.</p>
              )}
              <Link to="/contact">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  بيانات التواصل
                </Button>
              </Link>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  )
}
