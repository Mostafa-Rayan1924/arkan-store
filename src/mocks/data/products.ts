import type { Product, ProductOptionGroup, ProductVariant, SelectedOption } from '@/types'

const now = '2026-12-26T12:00:00.000Z'
let counter = 0
const uid = (prefix: string) => `${prefix}-${(++counter).toString().padStart(3, '0')}`
const ig = (code: string) => `/products/instagram/${code}.jpg`

interface GroupSpec {
  name: string
  values: string[]
}

function buildGroups(specs: GroupSpec[]): ProductOptionGroup[] {
  return specs.map((spec, groupIndex) => ({
    id: uid('grp'),
    name: spec.name,
    order: groupIndex,
    values: spec.values.map((label, valueIndex) => ({
      id: uid('val'),
      label,
      order: valueIndex,
      isAvailable: true,
    })),
  }))
}

interface VariantSpec {
  price: number
  compareAtPrice?: number
  available?: boolean
  stockQuantity?: number
}

function buildVariants(
  groups: ProductOptionGroup[],
  priceOf: (labels: string[]) => VariantSpec,
): ProductVariant[] {
  const labelOf = (selection: SelectedOption[]) =>
    selection.map((selected) => {
      const group = groups.find((item) => item.id === selected.groupId)
      return group?.values.find((value) => value.id === selected.valueId)?.label ?? ''
    })

  if (groups.length === 0) {
    const spec = priceOf([])
    return [
      {
        id: uid('var'),
        selectedOptions: [],
        price: spec.price,
        compareAtPrice: spec.compareAtPrice,
        isAvailable: spec.available ?? true,
        stockQuantity: spec.stockQuantity,
      },
    ]
  }

  let combinations: SelectedOption[][] = [[]]
  for (const group of groups) {
    const next: SelectedOption[][] = []
    for (const combination of combinations) {
      for (const value of group.values) {
        next.push([...combination, { groupId: group.id, valueId: value.id }])
      }
    }
    combinations = next
  }

  return combinations.map((selection) => {
    const spec = priceOf(labelOf(selection))
    return {
      id: uid('var'),
      selectedOptions: selection,
      price: spec.price,
      compareAtPrice: spec.compareAtPrice,
      isAvailable: spec.available ?? true,
      stockQuantity: spec.stockQuantity,
    }
  })
}

interface ProductInput {
  id: string
  name: string
  slug: string
  description: string
  shortDescription?: string
  images?: string[]
  categoryId: string
  groups?: GroupSpec[]
  priceOf: (labels: string[]) => VariantSpec
  tags?: string[]
  isFeatured?: boolean
  isActive?: boolean
  dataSource: Product['dataSource']
  sourceUrl?: string
  sourceDate?: string
  order?: number
}

function buildProduct(input: ProductInput): Product {
  const optionGroups = buildGroups(input.groups ?? [])
  return {
    id: input.id,
    name: input.name,
    slug: input.slug,
    description: input.description,
    shortDescription: input.shortDescription,
    images: input.images ?? [],
    categoryId: input.categoryId,
    isActive: input.isActive ?? true,
    isFeatured: input.isFeatured ?? false,
    tags: input.tags ?? [],
    optionGroups,
    variants: buildVariants(optionGroups, input.priceOf),
    createdAt: now,
    updatedAt: now,
    dataSource: input.dataSource,
    sourceUrl: input.sourceUrl,
    sourceDate: input.sourceDate,
    order: input.order ?? 0,
    needs: [],
    rating: 0,
    reviewCount: 0,
    reviews: [],
    isBestSeller: false,
  }
}

const IG = 'https://www.instagram.com/arkannature1/p'

/**
 * Provenance:
 *  - dataSource 'instagram': name and price read from the client's own post.
 *  - dataSource 'placeholder': temporary demo record, clearly marked, to be
 *    replaced with the real catalogue once the client's channel is reachable.
 */
export const seedProducts: Product[] = [
  buildProduct({
    id: 'prd-body-lotion',
    name: 'بادي لوشن كانز ٣٠٠ جم',
    slug: 'body-lotion-can',
    description:
      'بادي لوشن بقوام كريمي لترطيب الجسم وتنعيمه، متوفر بثلاث روائح. الاستخدام بعد الاستحمام على بشرة نظيفة وجافة.',
    shortDescription: 'ترطيب يومي بثلاث روائح — ٣٠٠ جم',
    images: [ig('DhaPqM2vDDk')],
    categoryId: 'cat-body',
    groups: [{ name: 'الرائحة', values: ['لافندر', 'فراولة', 'فانيلا'] }],
    priceOf: () => ({ price: 95, compareAtPrice: 125 }),
    tags: ['ترطيب', 'جسم'],
    isFeatured: true,
    dataSource: 'instagram',
    sourceUrl: `${IG}/DhaPqM2vDDk/`,
    sourceDate: '2026-12-26T00:00:00.000Z',
    order: 1,
  }),
  buildProduct({
    id: 'prd-labamp-mask',
    name: 'ماسك لابامب',
    slug: 'labamp-mask',
    description: 'ماسك للعناية بالبشرة من مجموعة لابامب. يُستخدم على بشرة نظيفة حسب التعليمات المدونة على العبوة.',
    shortDescription: 'ماسك عناية بالبشرة',
    images: [ig('DhaPninBpIF')],
    categoryId: 'cat-skin',
    priceOf: () => ({ price: 65 }),
    tags: ['ماسك', 'بشرة'],
    isFeatured: true,
    dataSource: 'instagram',
    sourceUrl: `${IG}/DhaPninBpIF/`,
    sourceDate: '2026-12-26T00:00:00.000Z',
    order: 2,
  }),
  buildProduct({
    id: 'prd-shaan-gel',
    name: 'جل شان المهدئ للبشرة الدهنية ١٢٠ جم',
    slug: 'shaan-soothing-gel',
    description:
      'جل مهدئ ومرطب للبشرة الدهنية والمختلطة، بخلاصة الألوفيرا وفيتامين E، سريع الامتصاص وخالٍ من العطر.',
    shortDescription: 'جل مرطب خفيف للبشرة الدهنية',
    images: [ig('DhVW_kohnoi')],
    categoryId: 'cat-skin',
    priceOf: () => ({ price: 175 }),
    tags: ['جل', 'بشرة دهنية'],
    isFeatured: true,
    dataSource: 'instagram',
    sourceUrl: `${IG}/DhVW_kohnoi/`,
    sourceDate: '2026-12-24T00:00:00.000Z',
    order: 3,
  }),
  buildProduct({
    id: 'prd-moroccan-set',
    name: 'مجموعة الحمام المغربي',
    slug: 'moroccan-bath-set',
    description: 'مجموعة الحمام المغربي كاملة. السعر لم يُعلن في منشور العميل، لذلك يظهر كغير متوفر حتى تأكيده.',
    shortDescription: 'المجموعة الكاملة — السعر عند التواصل',
    images: [ig('DhakTQ5tDuB')],
    categoryId: 'cat-bath',
    priceOf: () => ({ price: 0, available: false }),
    tags: ['حمام مغربي'],
    dataSource: 'instagram',
    sourceUrl: `${IG}/DhakTQ5tDuB/`,
    sourceDate: '2026-12-23T00:00:00.000Z',
    order: 4,
  }),
  buildProduct({
    id: 'prd-rose-oil',
    name: 'زيت ورد نقي',
    slug: 'pure-rose-oil',
    description: 'زيت ورد نقي ضمن عرض الأنوثة. الأحجام والأسعار التفصيلية لم تُعلن، والسعر المعروض تقديري للمرحلة التجريبية.',
    shortDescription: 'زيت ورد نقي',
    categoryId: 'cat-oils',
    groups: [{ name: 'الحجم', values: ['٥٠ مل', '١٠٠ مل'] }],
    priceOf: (labels) => ({ price: labels[0] === '٥٠ مل' ? 120 : 180 }),
    tags: ['ورد', 'زيوت'],
    dataSource: 'placeholder',
    sourceUrl: `${IG}/DhTC0MqhtZG/`,
    order: 5,
  }),
  buildProduct({
    id: 'prd-kenta-cream',
    name: 'كريم كينتا',
    slug: 'kenta-cream',
    description: 'كريم كينتا ضمن عرض الأنوثة. الحجم والسعر التفصيلي تقديريان في المرحلة التجريبية.',
    shortDescription: 'كريم عناية',
    categoryId: 'cat-skin',
    groups: [{ name: 'الحجم', values: ['٥٠ جم', '١٠٠ جم'] }],
    priceOf: (labels) => ({ price: labels[0] === '٥٠ جم' ? 95 : 150 }),
    tags: ['كريم'],
    dataSource: 'placeholder',
    sourceUrl: `${IG}/DhTC0MqhtZG/`,
    order: 6,
  }),
  buildProduct({
    id: 'prd-biosoft-soap',
    name: 'صابونة بايو سوفت',
    slug: 'biosoft-soap',
    description: 'صابونة بايو سوفت ضمن عرض الأنوثة. الوزن والسعر التفصيلي تقديريان في المرحلة التجريبية.',
    shortDescription: 'صابونة طبيعية',
    categoryId: 'cat-body',
    priceOf: () => ({ price: 60 }),
    tags: ['صابون'],
    dataSource: 'placeholder',
    sourceUrl: `${IG}/DhTC0MqhtZG/`,
    order: 7,
  }),
  buildProduct({
    id: 'prd-argan-oil',
    name: 'زيت أركان العضوي',
    slug: 'organic-argan-oil',
    description: 'زيت أركان نباتي للعناية بالشعر والبشرة، متوفر بأحجام ودرجات مختلفة.',
    shortDescription: 'زيت أركان بأحجام متعددة',
    categoryId: 'cat-oils',
    groups: [
      { name: 'الحجم', values: ['٥٠ مل', '١٠٠ مل', '٢٠٠ مل'] },
      { name: 'النوع', values: ['عادي', 'عضوي معصور على البارد'] },
    ],
    priceOf: (labels) => {
      const base = labels[0] === '٥٠ مل' ? 120 : labels[0] === '١٠٠ مل' ? 200 : 340
      const premium = labels[1] === 'عضوي معصور على البارد' ? 1.25 : 1
      return { price: Math.round(base * premium) }
    },
    tags: ['أركان', 'زيوت'],
    isFeatured: true,
    dataSource: 'placeholder',
    order: 8,
  }),
  buildProduct({
    id: 'prd-jojoba-oil',
    name: 'زيت جوجوبا',
    slug: 'jojoba-oil',
    description: 'زيت جوجوبا خفيف للعناية بالشعر وفروة الرأس.',
    categoryId: 'cat-oils',
    groups: [{ name: 'الحجم', values: ['١٠٠ مل', '٢٥٠ مل'] }],
    priceOf: (labels) => ({ price: labels[0] === '١٠٠ مل' ? 220 : 420 }),
    tags: ['جوجوبا'],
    dataSource: 'placeholder',
    order: 9,
  }),
  buildProduct({
    id: 'prd-castor-oil',
    name: 'زيت خروع',
    slug: 'castor-oil',
    description: 'زيت خروع طبيعي للعناية بالشعر والحواجب.',
    categoryId: 'cat-oils',
    priceOf: () => ({ price: 95 }),
    tags: ['خروع'],
    dataSource: 'placeholder',
    order: 10,
  }),
  buildProduct({
    id: 'prd-almond-oil',
    name: 'زيت لوز حلو',
    slug: 'sweet-almond-oil',
    description: 'زيت لوز حلو للعناية بالبشرة والجسم.',
    categoryId: 'cat-oils',
    groups: [{ name: 'الحجم', values: ['١٢٥ مل', '٢٥٠ مل'] }],
    priceOf: (labels) => ({ price: labels[0] === '١٢٥ مل' ? 110 : 190 }),
    tags: ['لوز'],
    dataSource: 'placeholder',
    order: 11,
  }),
  buildProduct({
    id: 'prd-hair-growth-blend',
    name: 'خلطة تطويل الشعر',
    slug: 'hair-growth-blend',
    description: 'خلطة زيوت وأعشاب للعناية بالشعر، تُستخدم على فروة الرأس حسب التعليمات.',
    categoryId: 'cat-blends',
    groups: [{ name: 'الحجم', values: ['١٠٠ مل', '٢٥٠ مل'] }],
    priceOf: (labels) => ({ price: labels[0] === '١٠٠ مل' ? 140 : 280 }),
    tags: ['خلطات', 'شعر'],
    isFeatured: true,
    dataSource: 'placeholder',
    order: 12,
  }),
  buildProduct({
    id: 'prd-brightening-blend',
    name: 'خلطة تفتيح المناطق الحساسة',
    slug: 'brightening-blend',
    description: 'خلطة عناية موضعية من زيوت طبيعية. تُستخدم بحذر وعلى منطقة صغيرة أولًا.',
    categoryId: 'cat-blends',
    priceOf: () => ({ price: 130 }),
    tags: ['خلطات'],
    dataSource: 'placeholder',
    order: 13,
  }),
  buildProduct({
    id: 'prd-hair-moisture-blend',
    name: 'خلطة ترطيب الشعر',
    slug: 'hair-moisture-blend',
    description: 'خلطة زيوت لترطيب الشعر الجاف وتسهيل تسريحه.',
    categoryId: 'cat-blends',
    priceOf: () => ({ price: 175 }),
    tags: ['خلطات', 'ترطيب'],
    dataSource: 'placeholder',
    order: 14,
  }),
  buildProduct({
    id: 'prd-argan-shampoo',
    name: 'شامبو أركان للشعر الجاف',
    slug: 'argan-shampoo',
    description: 'شامبو لطيف بزيت أركان، مناسب للاستخدام اليومي على الشعر الجاف.',
    categoryId: 'cat-hair',
    groups: [{ name: 'الحجم', values: ['٢٥٠ مل', '٥٠٠ مل'] }],
    priceOf: (labels) => ({ price: labels[0] === '٢٥٠ مل' ? 120 : 210 }),
    tags: ['شامبو'],
    isFeatured: true,
    dataSource: 'placeholder',
    order: 15,
  }),
  buildProduct({
    id: 'prd-argan-conditioner',
    name: 'بلسم أركان',
    slug: 'argan-conditioner',
    description: 'بلسم بعد الشامبو لتنعيم الشعر وتسهيل التسريح.',
    categoryId: 'cat-hair',
    priceOf: () => ({ price: 195 }),
    tags: ['بلسم'],
    dataSource: 'placeholder',
    order: 16,
  }),
  buildProduct({
    id: 'prd-argan-hair-mask',
    name: 'حمام كريم أركان',
    slug: 'argan-hair-mask',
    description: 'حمام كريم أسبوعي لتغذية الشعر. يُترك على الشعر ثم يُشطف.',
    categoryId: 'cat-hair',
    priceOf: () => ({ price: 165 }),
    tags: ['حمام كريم'],
    dataSource: 'placeholder',
    order: 17,
  }),
  buildProduct({
    id: 'prd-argan-serum',
    name: 'سيروم أركان للشعر',
    slug: 'argan-hair-serum',
    description: 'سيروم خفيف لمعالجة الأطراف والتقصف.',
    categoryId: 'cat-hair',
    priceOf: () => ({ price: 230 }),
    tags: ['سيروم'],
    dataSource: 'placeholder',
    order: 18,
  }),
  buildProduct({
    id: 'prd-face-moisturizer',
    name: 'كريم مرطب للبشرة الجافة',
    slug: 'dry-skin-moisturizer',
    description: 'كريم مرطب غني للبشرة الجافة، يُستخدم صباحًا ومساءً.',
    categoryId: 'cat-skin',
    groups: [{ name: 'الحجم', values: ['٥٠ جم', '١٠٠ جم'] }],
    priceOf: (labels) => ({ price: labels[0] === '٥٠ جم' ? 145 : 240 }),
    tags: ['مرطب'],
    dataSource: 'placeholder',
    order: 19,
  }),
  buildProduct({
    id: 'prd-rose-toner',
    name: 'تونر ماء الورد',
    slug: 'rose-water-toner',
    description: 'تونر ماء ورد منعش بعد تنظيف البشرة.',
    categoryId: 'cat-skin',
    priceOf: () => ({ price: 120 }),
    tags: ['تونر'],
    dataSource: 'placeholder',
    order: 20,
  }),
  buildProduct({
    id: 'prd-coffee-scrub',
    name: 'مقشر جسم بالقهوة',
    slug: 'coffee-body-scrub',
    description: 'مقشر جسم طبيعي بحبيبات القهوة، يُستخدم على جسم مبلل ثم يُشطف.',
    categoryId: 'cat-body',
    priceOf: () => ({ price: 165 }),
    tags: ['مقشر'],
    dataSource: 'placeholder',
    order: 21,
  }),
  buildProduct({
    id: 'prd-beldi-soap',
    name: 'صابون بلدي مغربي',
    slug: 'beldi-soap',
    description: 'صابون بلدي زيتوني للحمام المغربي.',
    categoryId: 'cat-bath',
    priceOf: () => ({ price: 85 }),
    tags: ['صابون', 'حمام مغربي'],
    dataSource: 'placeholder',
    order: 22,
  }),
  buildProduct({
    id: 'prd-bath-glove',
    name: 'كيس الحمام المغربي',
    slug: 'moroccan-bath-glove',
    description: 'كيس تقشير للحمام المغربي.',
    categoryId: 'cat-bath',
    priceOf: () => ({ price: 55 }),
    tags: ['حمام مغربي'],
    dataSource: 'placeholder',
    order: 23,
  }),
  buildProduct({
    id: 'prd-loofah',
    name: 'ليفة مغربية طبيعية',
    slug: 'natural-loofah',
    description: 'ليفة طبيعية للاستخدام اليومي.',
    categoryId: 'cat-bath',
    priceOf: () => ({ price: 45 }),
    tags: ['حمام مغربي'],
    dataSource: 'placeholder',
    order: 24,
  }),
]
