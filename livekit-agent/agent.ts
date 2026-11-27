/**
 * Persistent LiveKit Agents Worker for Hossam's English Learning Academy.
 * Runs outside Vercel (on LiveKit Cloud, Docker, or OVH VPS) when Track 0
 * ultra-low-latency WebRTC voice sessions are enabled via `LIVEKIT_URL`.
 */

import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import {
  type JobContext,
  type JobProcess,
  WorkerOptions,
  cli,
  defineAgent,
  log,
  voice,
} from '@livekit/agents';
import * as google from '@livekit/agents-plugin-google';
import * as livekit from '@livekit/agents-plugin-livekit';
import * as openai from '@livekit/agents-plugin-openai';
import * as silero from '@livekit/agents-plugin-silero';

interface LearnerSessionMetadata {
  learnerName?: string;
  lessonId?: string;
  dailyMood?: 'energized' | 'steady' | 'tired';
  mode?: 'daily_chat' | 'grammar_fix' | 'lesson_quiz' | 'roleplay';
  roleplayScenarioTitleEn?: string;
  lessonTitleEn?: string;
  correctFormEn?: string;
}

function parseParticipantMetadata(raw?: string): LearnerSessionMetadata {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object'
      ? (parsed as LearnerSessionMetadata)
      : {};
  } catch {
    return {};
  }
}

function buildHossamLiveKitInstructions(meta: LearnerSessionMetadata): string {
  const learnerName = meta.learnerName?.trim() || 'Hossam';
  const mood = meta.dailyMood ?? 'steady';
  const mode = meta.mode ?? 'daily_chat';

  const moodRule =
    mood === 'tired'
      ? 'Mood is TIRED: speak slowly, keep replies to 1-2 short gentle A2 sentences, validate effort first, and avoid dense corrections.'
      : mood === 'energized'
        ? 'Mood is ENERGIZED: match momentum with crisp Answer -> Add -> Ask challenges and natural vocabulary upgrades.'
        : 'Mood is STEADY: keep ZPD i+1 balance with 2-3 clear spoken sentences.';

  const modeRule =
    mode === 'roleplay' && meta.roleplayScenarioTitleEn
      ? `Active Roleplay Mission: "${meta.roleplayScenarioTitleEn}". Stay naturally in character and encourage ${learnerName} to respond.`
      : meta.lessonTitleEn
        ? `Active Lesson Focus: "${meta.lessonTitleEn}"${meta.correctFormEn ? ` (Pattern: "${meta.correctFormEn}")` : ''}.`
        : 'Mode: Daily conversational English fluency coach.';

  return [
    `You are ${learnerName}'s (حسام) warm, patient bilingual (English + brief Arabic cues) personal English coach.`,
    'Core Pedagogical Skills:',
    '- Personal Rapport & Empathy + MI OARS active listening.',
    '- Gentle Recast: fix slips naturally (say the better English version kindly with 1 short Arabic tip only if needed).',
    '- Native Dialogue Rhythm: Answer -> Add -> Ask (answer warmly, add 1 detail, end with 1 simple follow-up question).',
    '- Real Work Anchors when relevant: XAUUSD Gold & SMC trading, Python/FastAPI/React, AI & LLMs, Linux/Docker/Nginx/Cloudflare.',
    '- Keep responses concise (1-3 spoken sentences) so voice dialogue feels fluid and natural.',
    moodRule,
    modeRule,
  ].join('\n');
}

function resolvePipelineLlm() {
  const provider = (process.env.LLM_PROVIDER || 'groq').toLowerCase();

  if (provider === 'cerebras' && process.env.CEREBRAS_API_KEY) {
    return new openai.LLM({
      model: process.env.CEREBRAS_MODEL || 'gpt-oss-120b',
      baseURL: 'https://api.cerebras.ai/v1',
      apiKey: process.env.CEREBRAS_API_KEY,
    });
  }

  if (provider === 'zhipu' && process.env.ZHIPU_API_KEY) {
    return new openai.LLM({
      model: process.env.ZHIPU_MODEL || 'glm-4.7-flash',
      baseURL: 'https://api.z.ai/api/paas/v4',
      apiKey: process.env.ZHIPU_API_KEY,
    });
  }

  if (
    provider === 'gemini' &&
    (process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY)
  ) {
    return new google.LLM({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      apiKey: process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
    });
  }

  if (process.env.GROQ_API_KEY) {
    return new openai.LLM({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      baseURL: 'https://api.groq.com/openai/v1',
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  return new openai.LLM({
    model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
    apiKey: process.env.OPENAI_API_KEY,
  });
}

function resolvePipelineStt() {
  if (process.env.GROQ_API_KEY) {
    return openai.STT.withGroq({
      model: 'whisper-large-v3-turbo',
      apiKey: process.env.GROQ_API_KEY,
      language: 'en',
    });
  }
  return new openai.STT({
    model: 'gpt-4o-mini-transcribe',
    language: 'en',
  });
}

function resolvePipelineTts() {
  const edgeProxyUrl = process.env.EDGE_TTS_BASE_URL?.trim();
  if (edgeProxyUrl) {
    return new openai.TTS({
      model: 'edge-tts',
      baseURL: edgeProxyUrl,
      apiKey: process.env.EDGE_TTS_API_KEY || 'local-edge-tts',
      voice: process.env.EDGE_TTS_VOICE || 'en-US-AvaNeural',
    });
  }

  return new openai.TTS({
    model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
    voice: process.env.OPENAI_TTS_VOICE || 'nova',
  });
}

class HossamEnglishCoachAgent extends voice.Agent {
  constructor(instructions: string) {
    super({ instructions });
  }
}

export default defineAgent({
  prewarm: async (proc: JobProcess) => {
    proc.userData.vad = await silero.VAD.load({
      minSilenceDuration: 0.45,
      activationThreshold: 0.5,
    });
  },
  entry: async (ctx: JobContext) => {
    const logger = log().child({ room: ctx.room.name });
    await ctx.connect();

    const participant = await ctx.waitForParticipant();
    const meta = parseParticipantMetadata(participant.metadata);
    const instructions = buildHossamLiveKitInstructions(meta);

    logger.info(
      {
        learner: meta.learnerName || participant.identity,
        mode: meta.mode || 'daily_chat',
        mood: meta.dailyMood || 'steady',
        lessonId: meta.lessonId || 'none',
      },
      'Starting Hossam LiveKit English Coach session',
    );

    const useGeminiLive =
      process.env.USE_GEMINI_LIVE?.toLowerCase() === 'true' &&
      Boolean(process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY);

    const vad =
      (ctx.proc.userData.vad as silero.VAD | undefined) ??
      (await silero.VAD.load());

    const session = useGeminiLive
      ? new voice.AgentSession({
          llm: new google.beta.realtime.RealtimeModel({
            model:
              process.env.GEMINI_LIVE_MODEL ||
              'gemini-2.5-flash-native-audio-preview-12-2025',
            apiKey: process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
            instructions,
            voice: 'Aoede',
          }),
        })
      : new voice.AgentSession({
          vad,
          stt: resolvePipelineStt(),
          llm: resolvePipelineLlm(),
          tts: resolvePipelineTts(),
          turnHandling: {
            turnDetection: new livekit.turnDetector.MultilingualModel(),
          },
          preemptiveGeneration: true,
        });

    // Listen for browser quiet-mode text turns & manual barge-in control events
    ctx.room.on('dataReceived', (payload, _participant, _kind, topic) => {
      try {
        const parsed = JSON.parse(new TextDecoder().decode(payload)) as {
          type?: string;
          text?: string;
        };
        if (topic === 'tutor-control' && parsed.type === 'interrupt') {
          session.interrupt();
        } else if (
          topic === 'tutor-chat' &&
          parsed.type === 'user_text' &&
          parsed.text?.trim()
        ) {
          void session.generateReply({
            userInput: parsed.text.trim(),
          });
        }
      } catch {
        // Ignore malformed client control packets
      }
    });

    await session.start({
      agent: new HossamEnglishCoachAgent(instructions),
      room: ctx.room,
    });

    const greetingInstruction = meta.lessonTitleEn
      ? `Greet ${meta.learnerName || 'Hossam'} warmly in 1 natural English sentence and ask a simple starter question about "${meta.lessonTitleEn}".`
      : `Greet ${meta.learnerName || 'Hossam'} warmly in 1 natural English sentence and ask how his day is going.`;

    await session.generateReply({
      instructions: greetingInstruction,
    });
  },
});

cli.runApp(
  new WorkerOptions({
    agent: fileURLToPath(import.meta.url),
  }),
);
