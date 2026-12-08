# دليل مشروع ZOSER Pharma

للمعاينة بعد فك الضغط، شغّل `npm start` من فولدر المشروع باستخدام Node.js 24، وافتح [الموقع المحلي](http://127.0.0.1:3000/). النسخة الجاهزة في `dist` وتشمل ملفات الحركة المجمعة والصور والخطوط.

## الصفحة الرئيسية من أولها لآخرها

ترتيب الأقسام موجود في `apps/web/src/app/page.tsx` وإطار الصفحات العام في `apps/web/src/app/layout.tsx`. المسارات في الجدول تبدأ من `apps/web/src/components/` وملفات التصميم من `packages/ui/styles/`.

| الجزء | فولدر المكونات | التصميم |
|---|---|---|
| 01 الهيدر والبحث والقائمة | layout/01-header | layout/header.css وlayout/products-menu.css |
| 02 المنتجات ثلاثية الأبعاد | home/02-hero | home/hero.css وhome/drag.css وhome/poster.css |
| 03 مجموعة المنتجات | home/03-collection وstore/catalog | store/cards.css وstore/quick-add.css |
| 04 أقسام الكبار والأطفال | home/04-ranges | home/ranges.css |
| 05 نبذة عن الشركة | home/05-company | home/company.css |
| 06 الفوتر والسوشيال | layout/06-footer | layout/footer.css وlayout/social.css |
| 07 شريط التنقل السفلي | layout/07-bottom-bar | layout/bottom-bar.css |

## المنتجات والصور

داخل `apps/web/public/assets/products/` فولدر لكل منتج. مجلد gallery لصور المتجر، وbox لأوجه العلبة المتاحة، وfeatures للصور الدعائية المتاحة. صور Selenium متاحة للمتجر فقط. صور التصوير الخام موجودة في `originals/products/` خارج الموقع، وأسماء ملفات واتساب الأصلية مسجلة في `originals/photo-index.json`.

- السعر والوصف وترتيب صور كل منتج في `apps/web/src/lib/content/products/<product>/listings.json`. ترتيب الـ10 إدراجات للـ7 منتجات في `index.json`. احتفظ بالـslug عشان الروابط والسلة.
- ترتيب منتجات الهيرو في `home/02-hero/items.ts`، والمقاسات والحركة في `HeroScroll.tsx`، وربط أسماء العبوات بالصور في `apps/web/src/lib/product-assets.ts`.
- اللوجوهات وصور الشركة في `apps/web/public/assets/brand/`. خطوط Montserrat وPoppins وتراخيصها في `apps/web/public/assets/fonts/` وتعريفاتها في `packages/ui/styles/base/fonts.css`.
- السلة والحقيبة في `store/cart`، والدفع في `store/checkout`، والحساب والطلبات في `account`. باقي الصفحات في `apps/web/src/app/`.

## المكتبات والتعديل

ملفات الربط في `apps/web/src/motion/gsap` و`apps/web/src/motion/three`. يستخدم الموقع GSAP وScrollTrigger وThree.js. مكتبة Motion المستقلة غير مستخدمة. تعريف الاعتماديات في `apps/web/package.json` والإصدارات في `pnpm-lock.yaml`. للتطوير استخدم pnpm 10.32.1 من الجذر.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
```

عدّل المصدر ثم أعد البناء لتحديث dist. ملفات node_modules و.next وout قابلة لإعادة الإنشاء. بيانات الحساب والطلبات محلية في المتصفح، ومجلدا admin وapi محجوزان للتطوير المستقبلي.
