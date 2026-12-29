import type { Bundle } from '@/types'

/**
 * عرض الأنوثة is the client's own bundle (350 EGP, posted 2026-12-23).
 * Its contents are named in the post; the component prices are placeholder
 * estimates so the "original total" is computed honestly rather than typed in.
 */
export const seedBundles: Bundle[] = [
  {
    id: 'bnd-anootha',
    name: 'عرض الأنوثة',
    slug: 'anootha-bundle',
    description: 'زيت ورد نقي + كريم كينتا + صابونة بايو سوفت، بسعر العرض.',
    items: [
      { id: 'bit-1', productId: 'prd-rose-oil', variantId: '', quantity: 1 },
      { id: 'bit-2', productId: 'prd-kenta-cream', variantId: '', quantity: 1 },
      { id: 'bit-3', productId: 'prd-biosoft-soap', variantId: '', quantity: 1 },
    ],
    originalTotalPrice: 0,
    bundlePrice: 350,
    deliveryDiscount: { mode: 'none', value: 0 },
    startDate: '2026-12-23T00:00:00.000Z',
    endDate: '2027-03-31T23:59:59.000Z',
    isActive: true,
    createdAt: '2026-12-23T00:00:00.000Z',
    updatedAt: '2026-12-23T00:00:00.000Z',
  },
  {
    id: 'bnd-hair',
    name: 'باقة العناية بالشعر',
    slug: 'hair-care-bundle',
    description: 'شامبو + بلسم + حمام كريم أركان لروتين شعر كامل.',
    items: [
      { id: 'bit-4', productId: 'prd-argan-shampoo', variantId: '', quantity: 1 },
      { id: 'bit-5', productId: 'prd-argan-conditioner', variantId: '', quantity: 1 },
      { id: 'bit-6', productId: 'prd-argan-hair-mask', variantId: '', quantity: 1 },
    ],
    originalTotalPrice: 0,
    bundlePrice: 499,
    deliveryDiscount: { mode: 'free', value: 0 },
    startDate: '2026-12-01T00:00:00.000Z',
    endDate: '2027-06-30T23:59:59.000Z',
    isActive: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'bnd-bath',
    name: 'باقة الحمام المغربي',
    slug: 'moroccan-bath-bundle',
    description: 'صابون بلدي + كيس + ليفة: روتين الحمام المغربي كامل في باقة واحدة.',
    items: [
      { id: 'bit-7', productId: 'prd-beldi-soap', variantId: '', quantity: 1 },
      { id: 'bit-8', productId: 'prd-bath-glove', variantId: '', quantity: 1 },
      { id: 'bit-9', productId: 'prd-loofah', variantId: '', quantity: 1 },
    ],
    originalTotalPrice: 0,
    bundlePrice: 165,
    deliveryDiscount: { mode: 'none', value: 0 },
    startDate: '2026-12-01T00:00:00.000Z',
    endDate: '2027-06-30T23:59:59.000Z',
    isActive: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'bnd-body',
    name: 'باقة الترطيب اليومي',
    slug: 'daily-hydration-bundle',
    description: 'بادي لوشن + مقشر جسم بالقهوة، لروتين ترطيب كامل.',
    items: [
      { id: 'bit-10', productId: 'prd-body-lotion', variantId: '', quantity: 1 },
      { id: 'bit-11', productId: 'prd-coffee-scrub', variantId: '', quantity: 1 },
    ],
    originalTotalPrice: 0,
    bundlePrice: 229,
    deliveryDiscount: { mode: 'none', value: 0 },
    startDate: '2027-04-01T00:00:00.000Z',
    endDate: '2027-05-01T23:59:59.000Z',
    isActive: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
]
