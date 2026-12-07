# أكاديمية حسام لتعلم الإنجليزية | Husam's English Learning Academy

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-0E5A50?style=flat-square&logo=vercel&logoColor=white)](https://hossam-english-academy.vercel.app)

منصة تعليمية تفاعلية مخصصة لـ **حسام** لتعلّم اللغة الإنجليزية وبناء الطلاقة من `A2` إلى `B1/B2` باللغة العربية (`RTL`)، تضم خطة يومية تكيفية، ومشغل يوتيوب مقسّم بالحلقات والمقاطع الزمنية، واختبارات تفاعلية، و**معلم ذكي AI** يتحدث معك ويتابع تقدمك باستخدام نماذج مجانية ومصادر GitHub المفتوحة، مع حفظ محلي ومزامنة سحابية عبر Supabase.

An Arabic-first (`RTL`) interactive English learning academy tailored for **Husam** (`A2 → B1/B2`), featuring an adaptive study scheduler with automatic delay rebalancing, an embedded YouTube player with episode/timestamp limits, interactive quizzes, a built-in **AI English Tutor** powered by free GitHub LLM API directories, local persistence, and optional Supabase cloud sync.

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

## 2. المعلم الذكي ومشاريع GitHub للـ API المجانية | AI Tutor & Free GitHub LLM APIs

يأتي التطبيق مع مسار متدرج يضمن عدم توقف المحادثة أبداً:
1. **مزودون مجانيون بدون مفتاح API (الافتراضي):**
   - **OVHcloud AI Endpoints** (`Meta-Llama-3_3-70B-Instruct`, `Mistral-Small-3.2-24B-Instruct`)
   - **Kilo Code** (`kilo-auto/free`) عبر وسيط `/api/chat`
   - **LLM7.io** (`gpt-oss:20b`) عبر وسيط `/api/chat`
2. **مفاتيح API مجانية (بدون بطاقة ائتمان) موثّقة في أدلة GitHub:**
   - [mnfst/awesome-free-llm-apis](https://github.com/mnfst/awesome-free-llm-apis)
   - [open-free-llm-api/awesome-freellm-apis](https://github.com/open-free-llm-api/awesome-freellm-apis)
   - **Runcrate** (`Qwen/Qwen3.8-Flash` — تسجيل مجاني بحساب GitHub)
   - **Groq** (`openai/gpt-oss-120b`)
   - **Google Gemini AI Studio** (`gemini-2.5-flash`)
   - **OpenRouter** (`google/gemma-4-26b-a4b-it:free`)
3. **معلم محلي مدمج (Offline Fallback):** يرد على حسام ويصحح الأخطاء الشائعة ويتابع مهامه حتى عند انقطاع الشبكة.

> يعمل الوسيط [`api/chat.ts`](api/chat.ts) كدالة خادمية على Vercel (`Vercel Serverless Function`) بدون تخزين أي مفاتيح سرية في الكود؛ يمكنك لصق مفتاحك المجاني مباشرة من داخل واجهة **المعلم الذكي AI** أو ضبطه اختيارياً في متغيرات بيئة Vercel (`GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `RUNCRATE_API_KEY`).

---

## 3. إعداد Supabase | Supabase Setup

1. أنشئ مشروعاً جديداً على [Supabase](https://supabase.com/).
2. من لوحة **SQL Editor** (أو عبر `supabase db push`)، شغّل ملف الهجرة:
   - [`supabase/migrations/20261127000000_interview_coach.sql`](supabase/migrations/20261127000000_interview_coach.sql)
   - ينشئ الجدول `public.interview_coach_states` مع تفعيل **Row Level Security (RLS)** بحيث يقرأ كل مستخدم ويعدل بياناته فقط (`auth.uid() = user_id`).
3. فعّل **Email / Password** في **Authentication → Providers → Email**.
4. انسخ `.env.example` إلى `.env.local` وأضف:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

> **ملاحظة:** يمكنك أيضاً ربط مشروع Supabase مباشرةً من داخل التطبيق عبر تبويب **المزامنة (Supabase)** في نافذة الإعدادات.

---

## 4. النشر على GitHub و Vercel | GitHub & Vercel Deployment

1. ارفع المشروع إلى مستودع GitHub:
   ```bash
   git init
   git add .
   git commit -m "Husam English Learning Academy with AI Tutor and Supabase sync"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/<REPO>.git
   git push -u origin main
   ```
2. استورد المستودع في [Vercel](https://vercel.com/new):
   - **Framework Preset:** `Vite` (مضبوط في [`vercel.json`](vercel.json) بحيث لا يتعارض SPA fallback مع مسارات `/api/*`).
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. (اختياري) أضف متغيرات البيئة في **Vercel → Project → Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - (اختياري لوسيط AI): `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `RUNCRATE_API_KEY`
4. اضغط **Deploy** — سيتم نشر الواجهة ووظيفة `/api/chat` معاً تلقائياً.
