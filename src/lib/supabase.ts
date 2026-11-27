import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { StorageLike } from '@/utils/storage';

export const SUPABASE_CONFIG_STORAGE_KEY =
  'english_interview_coach_supabase_config_v1';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  source: 'env' | 'custom' | 'none';
  isConfigured: boolean;
}

export type SaveSupabaseConfigResult =
  | { ok: true; config: SupabaseConfig }
  | { ok: false; errorAr: string };

interface StoredSupabaseConfig {
  url?: unknown;
  anonKey?: unknown;
}

let cachedClient: SupabaseClient | null = null;
let cachedSignature = '';

function getSafeStorage(override?: StorageLike): StorageLike | null {
  if (override) return override;
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isValidHttpUrl(candidate: string): boolean {
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function readEnvConfig(): { url: string; anonKey: string } {
  try {
    const env = import.meta.env as Record<string, string | undefined>;
    const url = (env?.VITE_SUPABASE_URL ?? '').trim();
    const anonKey = (
      env?.VITE_SUPABASE_ANON_KEY ??
      env?.VITE_SUPABASE_PUBLISHABLE_KEY ??
      ''
    ).trim();
    return { url, anonKey };
  } catch {
    return { url: '', anonKey: '' };
  }
}

function readCustomStorageConfig(
  storage?: StorageLike,
): { url: string; anonKey: string } | null {
  const store = getSafeStorage(storage);
  if (!store) return null;
  try {
    const raw = store.getItem(SUPABASE_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSupabaseConfig;
    const url = typeof parsed?.url === 'string' ? parsed.url.trim() : '';
    const anonKey =
      typeof parsed?.anonKey === 'string' ? parsed.anonKey.trim() : '';
    if (!url || !anonKey || !isValidHttpUrl(url)) {
      return null;
    }
    return { url, anonKey };
  } catch {
    return null;
  }
}

export function getSupabaseConfig(storage?: StorageLike): SupabaseConfig {
  const custom = readCustomStorageConfig(storage);
  if (custom) {
    return {
      url: custom.url,
      anonKey: custom.anonKey,
      source: 'custom',
      isConfigured: true,
    };
  }

  const env = readEnvConfig();
  if (env.url && env.anonKey && isValidHttpUrl(env.url)) {
    return {
      url: env.url,
      anonKey: env.anonKey,
      source: 'env',
      isConfigured: true,
    };
  }

  return {
    url: '',
    anonKey: '',
    source: 'none',
    isConfigured: false,
  };
}

export function saveCustomSupabaseConfig(
  url: string,
  anonKey: string,
  storage?: StorageLike,
): SaveSupabaseConfigResult {
  const cleanUrl = url.trim().replace(/\/+$/, '');
  const cleanKey = anonKey.trim();

  if (!cleanUrl || !isValidHttpUrl(cleanUrl)) {
    return {
      ok: false,
      errorAr:
        'رابط مشروع Supabase غير صالح. يجب أن يبدأ بـ https:// (مثال: https://xyz.supabase.co).',
    };
  }
  if (!cleanKey || cleanKey.length < 16) {
    return {
      ok: false,
      errorAr:
        'مفتاح Supabase (Anon / Publishable Key) غير صالح أو قصير جداً.',
    };
  }

  const store = getSafeStorage(storage);
  if (!store) {
    return {
      ok: false,
      errorAr: 'التخزين المحلي غير متاح في هذا المتصفح لحفظ الإعدادات.',
    };
  }

  try {
    store.setItem(
      SUPABASE_CONFIG_STORAGE_KEY,
      JSON.stringify({ url: cleanUrl, anonKey: cleanKey }),
    );
    cachedClient = null;
    cachedSignature = '';
    return {
      ok: true,
      config: {
        url: cleanUrl,
        anonKey: cleanKey,
        source: 'custom',
        isConfigured: true,
      },
    };
  } catch {
    return {
      ok: false,
      errorAr: 'تعذر حفظ إعدادات Supabase في التخزين المحلي.',
    };
  }
}

export function clearCustomSupabaseConfig(storage?: StorageLike): void {
  const store = getSafeStorage(storage);
  if (store) {
    try {
      store.removeItem(SUPABASE_CONFIG_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }
  cachedClient = null;
  cachedSignature = '';
}

export function isSupabaseConfigured(storage?: StorageLike): boolean {
  return getSupabaseConfig(storage).isConfigured;
}

export function getSupabaseClient(storage?: StorageLike): SupabaseClient | null {
  const config = getSupabaseConfig(storage);
  if (!config.isConfigured) {
    cachedClient = null;
    cachedSignature = '';
    return null;
  }

  const signature = `${config.url}::${config.anonKey}`;
  if (cachedClient && cachedSignature === signature) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    cachedSignature = signature;
    return cachedClient;
  } catch {
    cachedClient = null;
    cachedSignature = '';
    return null;
  }
}
