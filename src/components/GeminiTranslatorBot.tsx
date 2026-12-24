import { Languages, Loader2, Send, Sparkles, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
  getLanguageFullLabel,
  getLanguageInfo,
  getLanguageStorageKey,
} from '../lib/languages';
import {
  askGeminiTranslatorBot,
  type BotChatMessage,
  syncSectionsWithGemini,
} from '../services/translationService';
import type { LyricSection } from '../types';
import { SearchableLanguagePicker } from './SearchableLanguagePicker';

interface GeminiTranslatorBotProps {
  songTitle: string;
  sections: LyricSection[];
  onApplySyncedSections: (nextSections: LyricSection[], addedLanguage?: string) => void;
  canDirectSave?: boolean;
  onSaveTranslationLive?: (nextSections: LyricSection[], addedLanguage?: string) => Promise<void>;
  onClose?: () => void;
  defaultLanguage?: string;
}

export function GeminiTranslatorBot({
  songTitle,
  sections,
  onApplySyncedSections,
  canDirectSave = false,
  onSaveTranslationLive,
  onClose,
  defaultLanguage = 'zh-CN',
}: GeminiTranslatorBotProps) {
  const [targetLanguage, setTargetLanguage] = useState(defaultLanguage);
  const [messages, setMessages] = useState<BotChatMessage[]>([
    {
      role: 'assistant',
      text: `Hi! I can translate "${songTitle}" into 160+ languages (including Simplified Chinese zh-CN, Traditional Chinese zh-TW, and Cantonese yue), explain Korean/Japanese wordplay, and sync lines with original & Romanization.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const selectedLangInfo = useMemo(() => getLanguageInfo(targetLanguage), [targetLanguage]);
  const effectiveLangKey = getLanguageStorageKey(targetLanguage || 'es');
  const effectiveLangLabel = selectedLangInfo
    ? getLanguageFullLabel(selectedLangInfo.code)
    : targetLanguage || 'Spanish';

  const lyricContext = useMemo(() => {
    const lines: string[] = [];
    for (const sec of sections) {
      lines.push(sec.label);
      for (const ln of sec.lines.slice(0, 20)) {
        const text = ln.hangul || ln.english || ln.romanization;
        if (text) lines.push(text);
      }
      if (lines.length > 60) break;
    }
    return lines.join('\n');
  }, [sections]);

  const handleAutoSyncCore = async () => {
    setSyncLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const updated = await syncSectionsWithGemini({
        sections,
        targetLanguage: 'sync',
        songTitle,
      });
      onApplySyncedSections(updated);
      if (canDirectSave && onSaveTranslationLive) {
        await onSaveTranslationLive(updated);
        setSuccessMsg('Auto-synced & saved Hangul, Romanization, and English live!');
      } else {
        setSuccessMsg('Auto-synced Romanization and English into your lyric editor.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Auto-sync failed.');
    } finally {
      setSyncLoading(false);
    }
  };

  const handleTranslateLanguage = async () => {
    if (!effectiveLangKey) return;
    setSyncLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const updated = await syncSectionsWithGemini({
        sections,
        targetLanguage: effectiveLangKey,
        languageLabel: effectiveLangLabel,
        songTitle,
      });
      onApplySyncedSections(updated, effectiveLangKey);
      if (canDirectSave && onSaveTranslationLive) {
        await onSaveTranslationLive(updated, effectiveLangKey);
        setSuccessMsg(`Added & saved synced ${effectiveLangLabel} tab live!`);
      } else {
        setSuccessMsg(
          `Added synced ${effectiveLangLabel} tab into your editor! Save or propose your edit to publish.`
        );
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Done! I translated all ${sections.reduce((n, s) => n + s.lines.length, 0)} lines into ${effectiveLangLabel} and synced them line-by-line. Ask me if you'd like to refine any specific lyric!`,
        },
      ]);
      requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Translation failed.');
    } finally {
      setSyncLoading(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || chatLoading) return;

    const nextHistory: BotChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setChatLoading(true);
    setErrorMsg(null);
    requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }));

    try {
      const reply = await askGeminiTranslatorBot({
        message: trimmed,
        targetLanguage: effectiveLangLabel,
        songTitle,
        lyricContext,
        history: messages,
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
      requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Bot failed to reply.');
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#38BDF8]/35 bg-[#101218] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-[#151821]">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#38BDF8]" />
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            Translation Bot
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close translator bot"
            className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Language Picker & One-Click Auto-Sync Actions */}
      <div className="p-3.5 border-b border-white/10 space-y-2.5 bg-black/25">
        <SearchableLanguagePicker
          value={targetLanguage}
          onSelect={(codeOrName) => setTargetLanguage(codeOrName)}
          placeholder="Search 160+ languages (e.g. zh-CN, zh-TW, yue, es)..."
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={syncLoading}
            onClick={handleAutoSyncCore}
            className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 rounded-md border border-white/20 bg-white/5 hover:bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white disabled:opacity-50 cursor-pointer"
          >
            {syncLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-[#FACC15]" />
            )}
            Sync Rom + English
          </button>
          <button
            type="button"
            disabled={syncLoading}
            onClick={handleTranslateLanguage}
            className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-1.5 rounded-md bg-[#38BDF8] hover:bg-[#5ecbff] px-3 py-1.5 text-[11px] font-bold text-[#052333] disabled:opacity-50 cursor-pointer"
          >
            {syncLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Languages className="h-3.5 w-3.5" />
            )}
            <span className="truncate">
              Translate ({selectedLangInfo?.code || effectiveLangKey})
            </span>
          </button>
        </div>

        {errorMsg && (
          <p className="rounded border border-red-500/35 bg-red-500/10 px-2.5 py-1.5 text-[11px] text-red-300">
            {errorMsg}
          </p>
        )}
        {successMsg && (
          <p className="rounded border border-[#4ADE80]/35 bg-[#4ADE80]/10 px-2.5 py-1.5 text-[11px] text-[#4ADE80]">
            {successMsg}
          </p>
        )}
      </div>

      {/* Chat Messages */}
      <div className="p-3.5 space-y-2.5 max-h-60 overflow-y-auto text-xs">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-lg px-3 py-2 leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'ml-6 bg-[#38BDF8]/15 text-[#E0F2FE] border border-[#38BDF8]/25'
                : 'mr-4 bg-white/[0.04] text-zinc-200 border border-white/10'
            }`}
          >
            {m.text}
          </div>
        ))}
        {chatLoading && (
          <div className="mr-4 flex items-center gap-2 rounded-lg bg-white/[0.04] border border-white/10 px-3 py-2 text-zinc-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Translating...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Chat Input */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 p-2.5 border-t border-white/10 bg-[#151821]"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask about ${selectedLangInfo?.name || effectiveLangKey} lyrics or wordplay...`}
          className="flex-1 rounded-md border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#38BDF8] focus:outline-none"
        />
        <button
          type="submit"
          disabled={chatLoading || !input.trim()}
          aria-label="Send message"
          className="inline-flex items-center justify-center rounded-md bg-[#38BDF8] p-1.5 text-[#052333] hover:bg-[#5ecbff] disabled:opacity-40 cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
