# LiveKit Agents Worker — معلم حسام الصوتي فائق السرعة (Track 0 WebRTC)

## المعمارية (Vercel + Optional LiveKit Worker)
- **تطبيق الويب + `/api/livekit-token`**: يستضيفه **Vercel** مباشرة بدون أي خادم دائم. عند غياب متغيرات LiveKit، يرجع المسار `{ ok: false, configured: false }` في أقل من **100ms** وينتقل المتصفح تلقائياً إلى **Gemini 3.8 Live** أو **Silero VAD + Whisper/Speech + Neural TTS** مجاناً بدون أي أخطاء.
- **مجلد `livekit-agent/` (هذا المجلد)**: عامل صوتي مستمر (Persistent Worker) معزول تماماً عن حزمة Vite الأمامية. شغّله فقط عندما تريد تفعيل **Track 0 (`LiveKit WebRTC Ultra-Low Latency`)** عبر LiveKit Cloud أو خادمك (OVH VPS / Docker).

> **ملاحظة حزم npm:** في نظام LiveKit Agents v1.x للـ Node.js، يتوفر نموذج كشف نهاية الجملة (`turnDetector.MultilingualModel`) داخل حزمة `@livekit/agents-plugin-livekit` (وهو المكافئ لحزمة Python `livekit-plugins-turn-detector`).

---

## Quick Deploy (English & Arabic)

### 1. Local Development / تشغيل محلي
```bash
cd livekit-agent
cp .env.example .env
# Add LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET + GROQ_API_KEY (or GOOGLE_API_KEY / ZHIPU_API_KEY)
npm install
npm run download-files
npm run dev
```
ثم أضف نفس مفاتيح `LIVEKIT_URL` و `LIVEKIT_API_KEY` و `LIVEKIT_API_SECRET` في `.env.local` (للتطوير المحلي مع Vite) أو في **Vercel Project Settings -> Environment Variables**.

### 2. Docker / OVH VPS Deploy
```bash
cd livekit-agent
docker build -t hossam-livekit-agent .
docker run -d --restart unless-stopped --name hossam-voice-agent --env-file .env hossam-livekit-agent
```

### 3. LiveKit Cloud (`lk` CLI)
```bash
lk cloud auth
cd livekit-agent
lk agent create
```

---

## Features Built Into `agent.ts`
- Reads `learnerName`, `lessonId`, `dailyMood`, `mode`, and `roleplayScenarioTitleEn` directly from the participant's JWT metadata minted by `api/livekit-token.ts`.
- Runs **Silero VAD** + **LiveKit `MultilingualModel` TurnDetector** + **Preemptive Generation** so Hossam is never cut off mid-thought during `"and..."`, `"uh..."`, or `"I mean..."`.
- Supports **Groq Whisper + Llama 3.3 / Cerebras / Zhipu GLM-4.7-Flash / Google Gemini** or full-duplex **Gemini Live Realtime** (`USE_GEMINI_LIVE=true`), plus Edge-TTS compatible proxy (`EDGE_TTS_BASE_URL`).
