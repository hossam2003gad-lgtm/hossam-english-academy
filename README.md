# استوديو الاستعداد لمقابلة الإنجليزية | English Interview Coach

منصة تفاعلية باللغة العربية (RTL) للتحضير المكثف لمقابلات اللغة الإنجليزية، تضم جدولة ذكية مع إعادة جدولة تلقائية عند التأخير، ومشغل يوتيوب مدمج بتقسيم الحلقات والمقاطع الزمنية، وبنك اختبارات تفاعلي، مع دعم الحفظ المحلي والمزامنة السحابية عبر Supabase.

An Arabic-first (RTL) intensive English interview preparation studio featuring adaptive scheduling & delay rescheduling, an embedded YouTube player with episode/timestamp slices, interactive quizzes, local persistence, and optional Supabase cloud sync.

---

## 1. التشغيل المحلي | Local Development

```bash
npm install
npm run dev
```

فحص الأنواع، الاختبارات، وبناء الإنتاج:

```bash
npm run typecheck
npm test
npm run build
```

---

## 2. إعداد Supabase | Supabase Setup

1. أنشئ مشروعاً جديداً على [Supabase](https://supabase.com/).
2. من لوحة **SQL Editor** (أو عبر Supabase CLI باستخدام `supabase db push`)، شغّل ملف الهجرة:
   - [`supabase/migrations/20261127000000_interview_coach.sql`](supabase/migrations/20261127000000_interview_coach.sql)
   - ينشئ الجدول `public.interview_coach_states` مع تفعيل **Row Level Security (RLS)** بحيث يقرأ كل مستخدم ويعدل بياناته فقط (`auth.uid() = user_id`).
3. فعّل **Email / Password** في **Authentication → Providers → Email**.
4. انسخ `.env.example` إلى `.env.local` وأضف القيم من **Project Settings → API**:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

> **ملاحظة / Note:** يمكنك أيضاً ربط مشروع Supabase مباشرةً من داخل التطبيق عبر تبويب **المزامنة (Supabase)** في نافذة الإعدادات بإدخال رابط المشروع والمفتاح العام (`URL + Anon Key`) حتى بدون متغيرات بيئة مسبقة.

---

## 3. النشر على GitHub و Vercel | GitHub & Vercel Deployment

1. ارفع المشروع إلى مستودع GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial English Interview Coach with Supabase sync"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/<REPO>.git
   git push -u origin main
   ```
2. استورد المستودع في [Vercel](https://vercel.com/new):
   - **Framework Preset:** `Vite` (مضبوط تلقائياً مع [`vercel.json`](vercel.json) لإعادة توجيه مسارات SPA).
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. أضف متغيرات البيئة في **Vercel → Project → Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. اضغط **Deploy** — سيتم نشر التطبيق وتفعيل المزامنة السحابية فوراً.
