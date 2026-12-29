# ARKAN — أركان | متجر منتجات طبيعية (Frontend)

واجهة متجر عربية RTL بالكامل لعلامة **أركان**، مع لوحة تحكم عربية، تعمل بالكامل على بيانات تجريبية
(Mock Data) وجاهزة للربط بباك إند لاحقًا دون إعادة بناء.

## التشغيل
```bash
npm install
npm run dev      # التطوير
npm run build    # بناء الإنتاج
npm run preview  # معاينة بناء الإنتاج
```

## المتجر
- `/` الرئيسية · `/products` الكتالوج · `/products/:slug` تفاصيل المنتج
- `/bundles` و`/bundles/:slug` الباقات · `/offers` العروض
- `/cart` السلة · `/checkout` إتمام الطلب · `/checkout/complete` تأكيد إرسال الرسالة
- `/about` · `/contact`

## لوحة التحكم
`/dashboard` — الدخول التجريبي:

| البريد | كلمة المرور |
| --- | --- |
| `admin@arkan.store` | `arkan1234` |

هذه ليست مصادقة حقيقية: الحماية تجربة واجهة فقط كما طلب البريف.

## البيانات
- كل البيانات في `src/mocks/data/` (منتجات، أقسام، باقات، عروض، طلبات، إعدادات).
- المتجر الوهمي في `src/mocks/db.ts` يحفظ التعديلات في `localStorage` (مفتاح `arkan-mock-db-v1`).
- للانتقال إلى API حقيقي: `VITE_DATA_SOURCE=api` و`VITE_API_URL=https://api.example.com`.
  الخدمات في `src/services/` تبدّل المصدر داخليًا، والمكونات لا تتغير.

## أين توجد بيانات العميل الحقيقية
- `dataSource: 'instagram'`: اسم وسعر من منشور العميل (مع `sourceUrl` و`sourceDate`).
- `dataSource: 'placeholder'`: بيانات تجريبية مؤقتة، موسومة كذلك في لوحة التحكم.

تفاصيل البحث والقرارات في `docs/phase-1-analysis.md`.
