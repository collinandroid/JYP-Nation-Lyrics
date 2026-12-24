import type { LyricSection } from '../types';

export interface TranslatedLineResult {
  id: string;
  hangul?: string;
  romanization: string;
  english: string;
  translation: string;
}

/**
 * Calls server-side Gemini endpoint (/api/translate-sync) to auto-sync
 * Romanization, English, and/or any additional target language line-by-line.
 */
export async function syncSectionsWithGemini(params: {
  sections: LyricSection[];
  targetLanguage: string; // 'sync' or locale code like 'zh-CN', 'zh-TW', 'yue', 'es'
  languageLabel?: string; // Full descriptive label for Gemini accuracy
  songTitle?: string;
}): Promise<LyricSection[]> {
  const flatLines = params.sections.flatMap((sec) =>
    sec.lines.map((ln) => ({
      id: ln.id,
      hangul: ln.hangul || '',
      romanization: ln.romanization || '',
      english: ln.english || '',
    }))
  );

  if (flatLines.length === 0) {
    throw new Error('Add at least one lyric line before auto-syncing.');
  }

  const res = await fetch('/api/translate-sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lines: flatLines,
      targetLanguage: params.targetLanguage,
      languageLabel: params.languageLabel,
      songTitle: params.songTitle,
    }),
  });

  const data = (await res.json()) as {
    lines?: TranslatedLineResult[];
    error?: string;
  };

  if (!res.ok || !Array.isArray(data.lines)) {
    throw new Error(data.error || 'Gemini translation failed. Please try again.');
  }

  const byId = new Map<string, TranslatedLineResult>();
  data.lines.forEach((item, idx) => {
    byId.set(item.id, item);
    // Fallback positional key if needed
    byId.set(`__idx_${idx}`, item);
  });

  const isCoreSync = params.targetLanguage.toLowerCase() === 'sync';
  let cursor = 0;

  return params.sections.map((sec) => ({
    ...sec,
    lines: sec.lines.map((ln) => {
      const match = byId.get(ln.id) || byId.get(`__idx_${cursor}`);
      cursor++;
      if (!match) return ln;

      const nextTranslations = { ...(ln.translations || {}) };
      if (!isCoreSync && match.translation) {
        nextTranslations[params.targetLanguage] = match.translation;
      }

      return {
        ...ln,
        hangul: ln.hangul || match.hangul || '',
        romanization: match.romanization || ln.romanization || '',
        english: match.english || ln.english || '',
        ...(Object.keys(nextTranslations).length > 0 ? { translations: nextTranslations } : {}),
      };
    }),
  }));
}

export interface BotChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export async function askGeminiTranslatorBot(params: {
  message: string;
  targetLanguage: string;
  songTitle?: string;
  lyricContext?: string;
  history: BotChatMessage[];
}): Promise<string> {
  const res = await fetch('/api/translate-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = (await res.json()) as { reply?: string; error?: string };
  if (!res.ok || !data.reply) {
    throw new Error(data.error || 'Translator bot could not respond right now.');
  }
  return data.reply;
}
