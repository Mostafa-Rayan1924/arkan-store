import type { StoreSettings } from '@/types'

/**
 * Defaults for the demo build.
 * whatsappNumber is the number the client confirmed for orders (his own line,
 * written locally as 01156581025). The branch address comes from his Instagram posts.
 */
export const seedSettings: StoreSettings = {
  storeName: 'أركان',
  tagline: 'Natural, Organic, Pure',
  logoUrl: '/logo.jpg',
  description: 'منتجات طبيعية وعضوية للعناية بالشعر والبشرة والجسم.',
  whatsappNumber: '201156581025',
  instagramUrl: 'https://www.instagram.com/arkannature1',
  whatsappChannelUrl: 'https://whatsapp.com/channel/0029Vb8omZ6A2pLKvPll8L2d',
  contactPhone: '01156581025',
  contactEmail: '',
  address: '٥٠ شارع مستشفى الهرم، متفرع من شارع الهرم وفيصل، أمام نادي الكوم الأخضر',
  announcement: 'توصيل مجاني للطلبات فوق ٦٠٠ جنيه — اطلب الآن عبر واتساب',
  announcementEnabled: true,
  deliveryNote: 'توصيل لكل المحافظات — رسوم ثابتة ٧٥ جنيهًا، ومجانية للطلبات فوق ٦٠٠ جنيه.',
  theme: {
    charcoal: '#343E49',
    green: '#5BAA8B',
    gold: '#B6803B',
    cream: '#FBF7E9',
  },
  delivery: {
    fee: 75,
    freeDeliveryEnabled: true,
    freeDeliveryThreshold: 600,
    discountMode: 'none',
    discountValue: 0,
    minimumOrder: 0,
  },
  home: {
    heroTitle: 'طبيعي، عضوي، نقي',
    heroSubtitle: 'زيوت وخلطات ومنتجات عناية من أركان، مصنوعة من مكونات طبيعية للشعر والبشرة والجسم.',
    heroImage: '/products/instagram/DhaPqM2vDDk.jpg',
    heroCtaLabel: 'تسوقي الآن',
    aboutTitle: 'عن أركان',
    aboutBody:
      'أركان علامة مصرية للمنتجات الطبيعية والعضوية: زيوت نباتية، خلطات، ومنتجات عناية بالشعر والبشرة والجسم. نهتم بالمكونات وبالتجربة، ونوصل الطلبات لكل المحافظات.',
    featureItems: [
      { id: 'ft-1', title: 'مكونات طبيعية', description: 'زيوت وخلطات من مصادر طبيعية مختارة.' },
      { id: 'ft-2', title: 'توصيل لكل المحافظات', description: 'رسوم توصيل ثابتة ٧٥ جنيهًا، ومجانية فوق ٦٠٠ جنيه.' },
      { id: 'ft-3', title: 'طلب عبر واتساب', description: 'تأكيد الطلب يتم مع فريق أركان على واتساب مباشرة.' },
      { id: 'ft-4', title: 'عروض وباقات', description: 'باقات موفرة وعروض متجددة على المنتجات.' },
    ],
    visibleSections: {
      categories: true,
      featured: true,
      bestSellers: true,
      newest: true,
      bundles: true,
      offers: true,
      about: true,
      testimonials: true,
      contact: true,
    },
  },
  footerText: 'أركان — منتجات طبيعية وعضوية للعناية. جميع الأسعار بالجنيه المصري.',
  socialLinks: [
    { label: 'إنستجرام', url: 'https://www.instagram.com/arkannature1' },
    { label: 'قناة واتساب', url: 'https://whatsapp.com/channel/0029Vb8omZ6A2pLKvPll8L2d' },
  ],
}
