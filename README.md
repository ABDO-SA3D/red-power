# Red Power / ريد باور

## GitHub Pages storefront

This repository folder contains a bilingual static storefront and a client-side order inquiry wizard intended for GitHub Pages. It has no build step or npm dependencies.

The interface includes synchronized dark/light themes, Arabic RTL and English LTR, a fixed-left brand header, and a four-stage edition-to-checkout stepper. Design tokens and responsive glass surfaces are defined in `styles.css`; component styles include hover, selected, format-valid, and error states, with reduced-motion support. The current catalog is PUBG MOBILE UC, so the PC/Laptop choice uses the same sample UC list until a PC-specific catalog is supplied.

The wizard calculates the catalog total and hands the inquiry to WhatsApp. It does not create or track a real order, upload the payment screenshot, or store customer contact/payment details. The customer attaches the screenshot manually in WhatsApp. GitHub Pages cannot run Next.js server routes, Prisma/SQLite, admin sessions, protected uploads, Telegram notifications, player lookup, live order tracking, payment verification or WhatsApp worker queues. Add a separately hosted, secured backend before accepting real orders.

### Publish manually

1. Push these files to a GitHub repository.
2. In GitHub, open **Settings → Pages** and select **Deploy from a branch**.
3. Select the `main` branch and `/ (root)`, then save.
4. The site URL for this repository is `https://abdo-sa3d.github.io/red-power/`.

### Local preview

Serve this folder with any static file server (for example, `python3 -m http.server 8000` from this directory) and open `http://localhost:8000/`. Fetching local JSON translations requires HTTP rather than opening the file directly. No npm dependencies are required for this Pages edition.

### Configure

- Update public contact values in `static-config.json`.
- Review all text in `locales/ar.json` and `locales/en.json`.
- Replace the editable legal-policy placeholders before launch.
- Replace the generated favicon with the supplied licensed brand logo when available.

## النسخة العربية

هذا المجلد يحتوي على واجهة ثابتة ثنائية اللغة مهيأة لـGitHub Pages، ولا تحتاج إلى خطوة build أو حزم npm.

تتضمن الواجهة الوضعين الداكن والفاتح، والعربية RTL والإنجليزية LTR، وشريط علامة تجارية ثابتاً إلى اليسار، ومؤشر شراء من أربع خطوات. توجد متغيرات التصميم والواجهة الزجاجية المتجاوبة في `styles.css`، مع حالات التحويم والاختيار وصلاحية تنسيق الرقم والخطأ، ودعم تقليل الحركة. الكتالوج الحالي خاص بـUC لعبة PUBG MOBILE، لذلك يستخدم اختيار الكمبيوتر/اللابتوب قائمة UC التجريبية نفسها إلى أن تُضاف قائمة خاصة به.

النسخة تحتوي على معالج استفسار ثابت يحسب الإجمالي ثم يفتح واتساب. لا ينشئ طلباً حقيقياً ولا يتتبعه ولا يرفع صورة التحويل أو يخزن بيانات العميل؛ يرفق العميل الصورة يدوياً في واتساب. لا يستطيع GitHub Pages تشغيل Next.js API أو Prisma/SQLite أو لوحة الإدارة أو رفع الصور المحمي أو إشعارات Telegram أو البحث عن اللاعب أو تتبع الطلبات أو التحقق من التحويلات أو مهام WhatsApp. يلزم backend منفصل وآمن قبل استقبال طلبات حقيقية.

### النشر اليدوي

1. ارفع الملفات إلى مستودع GitHub.
2. افتح **Settings → Pages** واختر **Deploy from a branch**.
3. اختر فرع `main` والمجلد `/ (root)` ثم احفظ.
4. رابط هذا المستودع هو `https://abdo-sa3d.github.io/red-power/`.

### المعاينة والتجهيز

- شغّل static file server كما هو موضح أعلاه؛ لا تفتح ملف HTML مباشرة لأن الترجمة تُحمّل عبر `fetch`.
- عدّل معلومات التواصل العامة في `static-config.json`.
- راجع النصوص في `locales/ar.json` و`locales/en.json`.
- استبدل نصوص الصفحات القانونية الافتراضية قبل الإطلاق.
- استبدل الأيقونة المؤقتة بالشعار المرخص عند توفره.
