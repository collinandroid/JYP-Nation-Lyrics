import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = 'gemini-helium';
const FALLBACK_MODEL = 'gemini-3.5-flash-lite';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const maybeStatus = (err as { status?: unknown; statusCode?: unknown }).status ??
    (err as { statusCode?: unknown }).statusCode;
  if (maybeStatus === 429) return true;
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    lower.includes('rate limit') ||
    lower.includes('quota') ||
    lower.includes('too many requests')
  );
}

interface GeminiTextRequest {
  system_instruction: string;
  input: string;
  thinking_level?: 'minimal' | 'low';
  response_format?: {
    type: 'text';
    mime_type: 'application/json';
    schema: Record<string, unknown>;
  };
}

async function createInteractionWithFallback(ai: GoogleGenAI, req: GeminiTextRequest) {
  try {
    return await ai.interactions.create({
      model: PRIMARY_MODEL,
      system_instruction: req.system_instruction,
      input: req.input,
      generation_config: req.thinking_level ? { thinking_level: req.thinking_level } : undefined,
      store: false,
      ...(req.response_format ? { response_format: req.response_format } : {}),
    });
  } catch (err) {
    if (!isRateLimitError(err)) {
      throw err;
    }
    console.warn(`Rate limit hit on ${PRIMARY_MODEL}; switching to lower model ${FALLBACK_MODEL}.`);
    try {
      return await ai.interactions.create({
        model: FALLBACK_MODEL,
        system_instruction: req.system_instruction,
        input: req.input,
        store: false,
        ...(req.response_format ? { response_format: req.response_format } : {}),
      });
    } catch (fallbackErr) {
      if (!isRateLimitError(fallbackErr)) {
        throw fallbackErr;
      }
      await new Promise((resolve) => setTimeout(resolve, 1200));
      return await ai.interactions.create({
        model: FALLBACK_MODEL,
        system_instruction: req.system_instruction,
        input: req.input,
        store: false,
        ...(req.response_format ? { response_format: req.response_format } : {}),
      });
    }
  }
}

function getUpstreamErrorMessage(err: unknown): { status: number; message: string } {
  if (isRateLimitError(err)) {
    return {
      status: 429,
      message: 'Rate limit reached across primary and fallback Gemini models. Please wait a moment and try again.',
    };
  }
  if (err instanceof Error) {
    const msg = err.message || 'Translation service error.';
    if (msg.includes('GEMINI_API_KEY')) {
      return {
        status: 500,
        message: 'Gemini API key is missing. Please check Settings > Secrets.',
      };
    }
    if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
      return {
        status: 403,
        message: 'Please check your Gemini API key in Settings > Secrets.',
      };
    }
    return { status: 500, message: msg };
  }
  return { status: 500, message: 'Unexpected translation error.' };
}

interface SyncLineInput {
  id: string;
  hangul?: string;
  romanization?: string;
  english?: string;
}

const app = express();
app.use(express.json({ limit: '2mb' }));

/**
 * POST /api/translate-sync
 * Synchronizes line-by-line Romanization, English, and/or any target language using Gemini.
 */
app.post('/api/translate-sync', async (req, res) => {
  try {
    const { lines, targetLanguage, languageLabel, songTitle } = req.body as {
      lines?: SyncLineInput[];
      targetLanguage?: string;
      languageLabel?: string;
      songTitle?: string;
    };

    if (!Array.isArray(lines) || lines.length === 0) {
      return res.status(400).json({ error: 'Please provide at least one lyric line to sync.' });
    }
    if (lines.length > 200) {
      return res.status(400).json({ error: 'Too many lines in one request (max 200).' });
    }

    const cleanTarget = String(targetLanguage || 'sync').trim().slice(0, 80);
    const cleanLabel = String(languageLabel || cleanTarget).trim().slice(0, 100);
    const safeTitle = String(songTitle || 'Stray Kids Song').trim().slice(0, 120);
    const isAutoSyncCore = cleanTarget.toLowerCase() === 'sync';

    let variantHint = '';
    const codeLower = cleanTarget.toLowerCase();
    if (codeLower === 'zh-cn') {
      variantHint = 'Use natural Simplified Chinese (简体中文, Mandarin).';
    } else if (codeLower === 'zh-tw') {
      variantHint = 'Use natural Traditional Chinese (繁體中文, Mandarin — NOT Simplified).';
    } else if (codeLower === 'yue') {
      variantHint =
        'Translate into authentic Cantonese (粵語/廣東話) using Traditional Chinese characters and natural Cantonese phrasing/particles (e.g., 唔, 嘅, 係, 佢, 咗, 哋) — NOT Standard Mandarin.';
    }

    const compactLines = lines.map((ln, idx) => ({
      i: idx,
      id: String(ln.id || `line-${idx}`),
      hangul: String(ln.hangul || '').slice(0, 400),
      romanization: String(ln.romanization || '').slice(0, 400),
      english: String(ln.english || '').slice(0, 400),
    }));

    const ai = getGeminiClient();

    const systemInstruction = isAutoSyncCore
      ? [
          `You are an expert K-pop & J-pop lyric linguist specializing in Stray Kids songs.`,
          `Given song "${safeTitle}" lines as JSON, return a JSON array of the exact same length and same "id" values.`,
          `For each line:`,
          `- Keep "hangul" intact if present; if missing and only english/romanization exists, provide the natural original/source line or copy existing text.`,
          `- Provide accurate Revised Romanization of Korean (or Hepburn for Japanese; keep English lyrics as-is) in "romanization".`,
          `- Provide natural, accurate, poetic English meaning in "english" (keep English lines natural; preserve ad-libs like (Yeah), (Stray Kids), and any <i>...</i> or <b>...</b> tags).`,
          `- Leave "translation" as empty string "".`,
          `Never merge, split, skip, or reorder lines.`,
        ].join(' ')
      : [
          `You are an expert K-pop lyric translator specializing in Stray Kids songs.`,
          `Translate every line of "${safeTitle}" into ${cleanLabel} accurately and naturally.`,
          variantHint,
          `Return a JSON array of the exact same length and same "id" values.`,
          `Keep ad-libs like (Stray Kids), (Yeah), and any <i>...</i> or <b>...</b> tags intact.`,
          `Also keep/fill "romanization" and "english" if they are blank.`,
          `Never merge, split, skip, or reorder lines.`,
        ]
          .filter(Boolean)
          .join(' ');

    const interaction = await createInteractionWithFallback(ai, {
      system_instruction: systemInstruction,
      input: JSON.stringify(compactLines),
      thinking_level: 'low',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              hangul: { type: 'string' },
              romanization: { type: 'string' },
              english: { type: 'string' },
              translation: { type: 'string' },
            },
            required: ['id', 'romanization', 'english', 'translation'],
          },
        },
      },
    });

    const rawText = (interaction.output_text || '[]')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
    const parsed = JSON.parse(rawText) as Array<{
      id: string;
      hangul?: string;
      romanization: string;
      english: string;
      translation: string;
    }>;

    if (!Array.isArray(parsed)) {
      throw new Error('Translation service returned an unexpected format.');
    }

    return res.json({ lines: parsed, targetLanguage: cleanTarget });
  } catch (err) {
    console.error('Error in /api/translate-sync:', err);
    const info = getUpstreamErrorMessage(err);
    return res.status(info.status).json({ error: info.message });
  }
});

/**
 * POST /api/translate-chat
 * Interactive Gemini translation assistant for nuance, slang, wordplay & line translation help.
 */
app.post('/api/translate-chat', async (req, res) => {
  try {
    const { message, targetLanguage, songTitle, lyricContext, history } = req.body as {
      message?: string;
      targetLanguage?: string;
      songTitle?: string;
      lyricContext?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    };

    const cleanMsg = String(message || '').trim().slice(0, 2000);
    if (!cleanMsg) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    const cleanTarget = String(targetLanguage || 'English').trim().slice(0, 60);
    const safeTitle = String(songTitle || 'Stray Kids Song').trim().slice(0, 120);
    const safeContext = String(lyricContext || '').slice(0, 5000);

    const safeHistory = Array.isArray(history)
      ? history.slice(-8).map((h) => ({
          role: h.role === 'assistant' ? 'assistant' : 'user',
          text: String(h.text || '').slice(0, 1500),
        }))
      : [];

    const ai = getGeminiClient();

    const systemInstruction = [
      `You are the SKZ Archive Translation Bot, a friendly and knowledgeable K-pop lyric translator helping STAYs translate and sync Stray Kids lyrics ("${safeTitle}").`,
      `Your active target language is ${cleanTarget}.`,
      `Explain Korean/Japanese slang, 3RACHA wordplay, puns, and cultural nuances clearly and concisely.`,
      `When asked to translate lines, preserve exact line breaks and ad-libs so the user can copy-paste straight into the lyric editor.`,
      safeContext ? `\nCurrent song lyrics excerpt for context:\n${safeContext}` : '',
    ].join('\n');

    const transcript = safeHistory.length
      ? `${safeHistory.map((h) => `${h.role === 'user' ? 'User' : 'Bot'}: ${h.text}`).join('\n')}\nUser: ${cleanMsg}`
      : cleanMsg;

    const interaction = await createInteractionWithFallback(ai, {
      system_instruction: systemInstruction,
      input: transcript,
      thinking_level: 'minimal',
    });

    const reply = interaction.output_text?.trim() || 'Could not generate a response.';
    return res.json({ reply });
  } catch (err) {
    console.error('Error in /api/translate-chat:', err);
    const info = getUpstreamErrorMessage(err);
    return res.status(info.status).json({ error: info.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SKZ Archive server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
