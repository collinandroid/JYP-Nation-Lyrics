import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Copy,
  ListMusic,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import {
  getFeaturedArtistsForSong,
  getMembersForSong,
  makeDynamicFeaturedId,
  resolveArtistInfo,
} from '../lib/constants';
import {
  getLanguageFullLabel,
  getLanguageStorageKey,
  getLanguageTabLabel,
} from '../lib/languages';
import {
  extractMembersFromLine,
  geniusTextToSections,
  getExtraLanguagesFromSections,
  getLineTextForTab,
  hasInlineMemberTags,
  sectionsToGeniusText,
  setLineTextForTab,
} from '../lib/lyricParser';
import { syncSectionsWithGemini } from '../services/translationService';
import type { ArtistId, LyricLine, LyricSection, LyricTab, MemberId, Song } from '../types';
import { InlineLyricText } from './InlineLyricText';
import { SearchableLanguagePicker } from './SearchableLanguagePicker';

interface LyricEditorProps {
  sections: LyricSection[];
  onChange: (next: LyricSection[]) => void;
  defaultTab?: LyricTab;
  songTitle?: string;
  artistId?: ArtistId;
  song?: Pick<Song, 'albumId' | 'albumIds' | 'titleEn' | 'year'>;
  use3RachaPersonas?: boolean;
}

const SECTION_TEMPLATES = [
  '[Intro]',
  '[Verse 1]',
  '[Pre-Chorus]',
  '[Chorus]',
  '[Post-Chorus]',
  '[Verse 2]',
  '[Bridge]',
  '[Outro]',
];

export function LyricEditor({
  sections,
  onChange,
  defaultTab = 'hangul',
  songTitle = 'Song',
  artistId = 'stray-kids',
  song,
  use3RachaPersonas = false,
}: LyricEditorProps) {
  const [mode, setMode] = useState<'text' | 'lines'>('text');
  const [textTab, setTextTab] = useState<LyricTab>(defaultTab);
  const [addedLangs, setAddedLangs] = useState<string[]>([]);
  const [showAddLang, setShowAddLang] = useState(false);
  const [customArtistInput, setCustomArtistInput] = useState('');
  const [customArtistIds, setCustomArtistIds] = useState<MemberId[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [syncErr, setSyncErr] = useState<string | null>(null);

  const [rawText, setRawText] = useState<string>(() =>
    sectionsToGeniusText(sections, defaultTab, use3RachaPersonas)
  );
  const [, startTransition] = useTransition();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const skipSyncRef = useRef(false);

  const artistMembers = useMemo(
    () =>
      getMembersForSong(artistId, song).map((m) =>
        use3RachaPersonas && m.stageName ? { ...m, name: m.stageName, label: m.stageName } : m
      ),
    [artistId, song, use3RachaPersonas]
  );

  const featuredArtists = useMemo(() => {
    const detected = getFeaturedArtistsForSong({ titleEn: songTitle, sections, artistId });
    const map = new Map(detected.map((a) => [a.id, a]));
    for (const cid of customArtistIds) {
      const info = resolveArtistInfo(cid, use3RachaPersonas);
      if (!map.has(info.id)) map.set(info.id, info);
    }
    return Array.from(map.values());
  }, [songTitle, sections, artistId, customArtistIds, use3RachaPersonas]);

  const allEditableArtists = useMemo(
    () => [...artistMembers, ...featuredArtists],
    [artistMembers, featuredArtists]
  );

  const handleAddCustomFeaturedArtist = (insertInText: boolean) => {
    const trimmed = customArtistInput.trim();
    if (!trimmed) return;
    const id = makeDynamicFeaturedId(trimmed);
    const info = resolveArtistInfo(id);
    if (!customArtistIds.includes(info.id)) {
      setCustomArtistIds((prev) => [...prev, info.id]);
    }
    if (insertInText && mode === 'text') {
      insertAtCursor(`[${info.name}]`, false);
    }
    setCustomArtistInput('');
  };

  const extraLanguages = useMemo(() => {
    const discovered = getExtraLanguagesFromSections(sections);
    return Array.from(new Set([...discovered, ...addedLangs]));
  }, [sections, addedLangs]);

  const allTabs = useMemo(
    () => [
      { id: 'hangul', label: 'Hangul / Original' },
      { id: 'romanization', label: 'Romanization' },
      { id: 'english', label: 'English' },
      ...extraLanguages.map((lang) => ({ id: lang, label: getLanguageTabLabel(lang) })),
    ],
    [extraLanguages]
  );

  // Sync rawText when switching mode, tab, or 3RACHA stage persona
  useEffect(() => {
    if (skipSyncRef.current) {
      skipSyncRef.current = false;
      return;
    }
    setRawText(sectionsToGeniusText(sections, textTab, use3RachaPersonas));
  }, [textTab, mode, use3RachaPersonas]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleRawTextChange = (nextRaw: string) => {
    setRawText(nextRaw);
    skipSyncRef.current = true;
    startTransition(() => {
      const parsed = geniusTextToSections(nextRaw, textTab, sections);
      onChange(parsed);
    });
  };

  const handleAddLanguageTab = (langName: string) => {
    const clean = getLanguageStorageKey(langName).trim().slice(0, 60);
    if (!clean) return;
    if (!extraLanguages.includes(clean)) {
      setAddedLangs((prev) => [...prev, clean]);
    }
    setTextTab(clean);
    setShowAddLang(false);
  };

  const handleAutoSyncWithGemini = async (target: 'sync' | string) => {
    setSyncing(true);
    setSyncMsg(null);
    setSyncErr(null);
    try {
      const targetKey = target === 'sync' ? 'sync' : getLanguageStorageKey(target);
      const targetLabel = target === 'sync' ? 'sync' : getLanguageFullLabel(targetKey);
      const updated = await syncSectionsWithGemini({
        sections,
        targetLanguage: targetKey,
        languageLabel: target === 'sync' ? undefined : targetLabel,
        songTitle,
      });
      onChange(updated);
      if (target !== 'sync' && !extraLanguages.includes(targetKey)) {
        setAddedLangs((prev) => [...prev, targetKey]);
      }
      const nextActiveTab = target === 'sync' ? textTab : targetKey;
      setRawText(sectionsToGeniusText(updated, nextActiveTab));
      skipSyncRef.current = false;
      setSyncMsg(
        target === 'sync'
          ? 'Synced Hangul, Romanization, and English line-by-line!'
          : `Synced ${targetLabel} translation across all lines!`
      );
    } catch (err) {
      setSyncErr(err instanceof Error ? err.message : 'Auto-sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const insertAtCursor = (snippet: string, addNewlines = false) => {
    const el = textareaRef.current;
    if (!el) {
      handleRawTextChange(rawText + (addNewlines ? '\n\n' : '') + snippet);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const prevScrollTop = el.scrollTop;
    const before = rawText.slice(0, start);
    const after = rawText.slice(end);
    const prefix =
      addNewlines && before.length > 0 && !before.endsWith('\n\n')
        ? before.endsWith('\n')
          ? '\n'
          : '\n\n'
        : '';
    const suffix = addNewlines ? '\n' : ' ';
    const updated = `${before}${prefix}${snippet}${suffix}${after}`;
    handleRawTextChange(updated);
    const cursorPos = before.length + prefix.length + snippet.length + suffix.length;
    requestAnimationFrame(() => {
      el.focus({ preventScroll: true });
      el.setSelectionRange(cursorPos, cursorPos);
      el.scrollTop = prevScrollTop;
    });
  };

  const applyMemberToSection = (sIdx: number, memberId: MemberId) => {
    onChange(
      sections.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        return {
          ...sec,
          lines: sec.lines.map((ln) => ({
            ...ln,
            members: [memberId] as MemberId[],
          })),
        };
      })
    );
  };

  const updateSectionLabel = (sIdx: number, nextLabel: string) => {
    onChange(
      sections.map((sec, idx) => (idx === sIdx ? { ...sec, label: nextLabel } : sec))
    );
  };

  const normalizeSectionLabel = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return '[Section]';
    const clean = trimmed.replace(/^\[|\]$/g, '').trim();
    return `[${clean || 'Section'}]`;
  };

  const addSection = () => {
    const stamp = Date.now();
    const newSection: LyricSection = {
      id: `sec-${stamp}-${Math.random().toString(36).slice(2, 6)}`,
      label: `[Verse ${sections.length + 1}]`,
      lines: [
        {
          id: `line-${stamp}-${Math.random().toString(36).slice(2, 6)}`,
          hangul: '',
          romanization: '',
          english: '',
          members: ['all'] as MemberId[],
        },
      ],
    };
    onChange([...sections, newSection]);
  };

  const duplicateSection = (sIdx: number) => {
    const target = sections[sIdx];
    if (!target) return;
    const stamp = Date.now();
    const clone: LyricSection = {
      id: `sec-${stamp}-${Math.random().toString(36).slice(2, 6)}`,
      label: target.label,
      lines: target.lines.map((ln, lIdx) => ({
        ...ln,
        id: `line-${stamp}-${lIdx}-${Math.random().toString(36).slice(2, 6)}`,
        ...(ln.translations ? { translations: { ...ln.translations } } : {}),
        members: [...ln.members] as MemberId[],
      })),
    };
    const next = [...sections];
    next.splice(sIdx + 1, 0, clone);
    onChange(next);
  };

  const moveSection = (sIdx: number, direction: -1 | 1) => {
    const targetIdx = sIdx + direction;
    if (targetIdx < 0 || targetIdx >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(sIdx, 1);
    next.splice(targetIdx, 0, moved);
    onChange(next);
  };

  const removeSection = (sIdx: number) => {
    if (sections.length <= 1) return;
    onChange(sections.filter((_, idx) => idx !== sIdx));
  };

  const addLine = (sIdx: number) => {
    onChange(
      sections.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        const prevMembers = sec.lines[sec.lines.length - 1]?.members || ['chan'];
        const newLine: LyricLine = {
          id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          hangul: '',
          romanization: '',
          english: '',
          members: [...prevMembers] as MemberId[],
        };
        return { ...sec, lines: [...sec.lines, newLine] };
      })
    );
  };

  const duplicateLine = (sIdx: number, lIdx: number) => {
    onChange(
      sections.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        const target = sec.lines[lIdx];
        if (!target) return sec;
        const clone: LyricLine = {
          ...target,
          id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          ...(target.translations ? { translations: { ...target.translations } } : {}),
          members: [...target.members] as MemberId[],
        };
        const nextLines = [...sec.lines];
        nextLines.splice(lIdx + 1, 0, clone);
        return { ...sec, lines: nextLines };
      })
    );
  };

  const moveLine = (sIdx: number, lIdx: number, direction: -1 | 1) => {
    onChange(
      sections.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        const targetIdx = lIdx + direction;
        if (targetIdx < 0 || targetIdx >= sec.lines.length) return sec;
        const nextLines = [...sec.lines];
        const [moved] = nextLines.splice(lIdx, 1);
        nextLines.splice(targetIdx, 0, moved);
        return { ...sec, lines: nextLines };
      })
    );
  };

  const removeLine = (sIdx: number, lIdx: number) => {
    onChange(
      sections.map((sec, idx) =>
        idx === sIdx ? { ...sec, lines: sec.lines.filter((_, j) => j !== lIdx) } : sec
      )
    );
  };

  const updateLineTabField = (sIdx: number, lIdx: number, tab: LyricTab, value: string) => {
    onChange(
      sections.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        return {
          ...sec,
          lines: sec.lines.map((ln, j) => (j === lIdx ? setLineTextForTab(ln, tab, value) : ln)),
        };
      })
    );
  };

  const toggleLineMember = (sIdx: number, lIdx: number, memberId: MemberId) => {
    onChange(
      sections.map((sec, idx) => {
        if (idx !== sIdx) return sec;
        return {
          ...sec,
          lines: sec.lines.map((ln, j) => {
            if (j !== lIdx) return ln;
            if (memberId === 'all') {
              return { ...ln, members: ['all'] as MemberId[] };
            }
            const filtered = ln.members.filter((m) => m !== 'all');
            const exists = filtered.includes(memberId);
            const updated = exists
              ? filtered.filter((m) => m !== memberId)
              : [...filtered, memberId].slice(-3);
            return { ...ln, members: (updated.length ? updated : ['all']) as MemberId[] };
          }),
        };
      })
    );
  };

  const totalLines = sections.reduce((sum, sec) => sum + sec.lines.length, 0);
  const isExtraTabActive =
    textTab !== 'hangul' && textTab !== 'romanization' && textTab !== 'english';

  return (
    <div className="space-y-4">
      {/* Mode Switcher & Gemini Auto-Sync Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="inline-flex rounded-md border border-white/15 bg-black/40 p-0.5">
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'text' ? 'bg-white text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <AlignLeft className="h-3.5 w-3.5" />
            Quick Paste (Member Tag Format)
          </button>
          <button
            type="button"
            onClick={() => setMode('lines')}
            className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'lines' ? 'bg-white text-[#0B0B0D]' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ListMusic className="h-3.5 w-3.5" />
            Line-by-Line Sync
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={syncing}
            onClick={() => handleAutoSyncWithGemini(isExtraTabActive ? textTab : 'sync')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#38BDF8] hover:bg-[#5ecbff] px-3 py-1.5 text-xs font-bold text-[#052333] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {syncing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {isExtraTabActive ? `Auto-Translate ${textTab}` : 'Auto-Sync All (Gemini)'}
          </button>
          <span className="font-mono-tabular text-[11px] text-zinc-500">
            {sections.length}s · {totalLines}L synced
          </span>
        </div>
      </div>

      {syncMsg && (
        <div className="rounded-md border border-[#4ADE80]/30 bg-[#4ADE80]/10 px-3 py-2 text-xs text-[#4ADE80]">
          {syncMsg}
        </div>
      )}
      {syncErr && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {syncErr}
        </div>
      )}

      {mode === 'text' ? (
        <div className="space-y-3">
          {/* Dynamic Language Tabs + Add Extra Language */}
          <div className="flex flex-wrap items-center gap-1.5">
            {allTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTextTab(tab.id)}
                className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  textTab === tab.id
                    ? 'bg-[#FF7A00] text-[#0B0B0D]'
                    : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}

            {!showAddLang ? (
              <button
                type="button"
                onClick={() => setShowAddLang(true)}
                className="inline-flex items-center gap-1 rounded border border-dashed border-white/25 px-2.5 py-1 text-xs text-zinc-300 hover:border-[#38BDF8] hover:text-[#38BDF8] cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Add Language
              </button>
            ) : (
              <div className="flex items-center gap-1.5 min-w-[230px]">
                <div className="flex-1">
                  <SearchableLanguagePicker
                    compact
                    value=""
                    placeholder="Search 160+ languages (zh-CN, zh-TW, yue)..."
                    onSelect={(code) => handleAddLanguageTab(code)}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddLang(false)}
                  className="text-xs text-zinc-500 hover:text-white px-1 cursor-pointer"
                  aria-label="Cancel add language"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          {/* One-click insert toolbar */}
          <div className="space-y-2 rounded-lg border border-white/10 bg-black/30 p-2.5">
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Insert:
              </span>
              {SECTION_TEMPLATES.map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => insertAtCursor(tpl, true)}
                  className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-zinc-300 hover:border-white/30 hover:text-white cursor-pointer"
                >
                  {tpl}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Member:
              </span>
              {artistMembers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => insertAtCursor(`[${m.name}]`, false)}
                  className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-zinc-200 hover:border-white/35 hover:text-white cursor-pointer"
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={
                      m.id === 'twice-all'
                        ? { backgroundImage: 'linear-gradient(135deg, #FF5FA2 0%, #FB923C 100%)' }
                        : { backgroundColor: m.color }
                    }
                  />
                  {m.name}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-white/[0.06]">
              <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                Ad-lib / Mid-line:
              </span>
              <button
                type="button"
                onClick={() => insertAtCursor('[Changbin](adlib)', false)}
                className="rounded border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-2 py-0.5 text-[11px] font-mono-tabular text-[#38BDF8] hover:bg-[#38BDF8]/20 cursor-pointer"
              >
                [Member](adlib)
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('[Changbin (sings adlib)](adlib)', false)}
                className="rounded border border-white/15 bg-white/[0.04] px-2 py-0.5 text-[11px] font-mono-tabular text-zinc-300 hover:border-white/35 hover:text-white cursor-pointer"
              >
                [Member (note)](adlib)
              </button>
              <span className="ml-1 text-[10px] text-zinc-500">
                e.g. [Seungmin] Yeah, we [Changbin (adlib)](이것저것 다)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-white/[0.06]">
              <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-[#FACC15]">
                Featured:
              </span>
              {featuredArtists.map((artist) => (
                <button
                  key={artist.id}
                  type="button"
                  onClick={() => insertAtCursor(`[${artist.name}]`, false)}
                  className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/[0.04] px-2 py-0.5 text-[11px] text-zinc-100 hover:border-white/35 cursor-pointer"
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: artist.color }}
                  />
                  {artist.name}
                </button>
              ))}
              <div className="inline-flex items-center gap-1 ml-1">
                <input
                  type="text"
                  value={customArtistInput}
                  onChange={(e) => setCustomArtistInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomFeaturedArtist(true);
                    }
                  }}
                  placeholder="+ Featured artist..."
                  className="w-32 rounded border border-white/15 bg-black/50 px-2 py-0.5 text-[11px] text-white placeholder:text-zinc-500 focus:border-[#FACC15] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddCustomFeaturedArtist(true)}
                  className="rounded border border-[#FACC15]/40 bg-[#FACC15]/10 px-2 py-0.5 text-[11px] font-semibold text-[#FACC15] hover:bg-[#FACC15]/20 cursor-pointer"
                >
                  Insert
                </button>
              </div>
            </div>
          </div>

          {/* Note: editable song structure headers */}
          <p className="text-[11px] text-zinc-400">
            Edit, rename, add, or reorder structure headers like{' '}
            <span className="font-mono-tabular text-zinc-200">[Intro]</span>,{' '}
            <span className="font-mono-tabular text-zinc-200">[Verse 1]</span>,{' '}
            <span className="font-mono-tabular text-zinc-200">[Pre-Chorus]</span>, and{' '}
            <span className="font-mono-tabular text-zinc-200">[Chorus]</span> directly on their own line.
          </p>

          {/* Scrollable lyric editor — stays steady so you can scroll up and down freely */}
          <textarea
            ref={textareaRef}
            value={rawText}
            onChange={(e) => handleRawTextChange(e.target.value)}
            spellCheck={false}
            placeholder={`[Verse 1]\nPaste or type lyrics here...\n[Han] Prefix a line with a member name to switch color\n[Changbin, Felix] Two members create a dual-color line`}
            className="w-full h-[58vh] min-h-[380px] max-h-[680px] overflow-y-auto resize-y rounded-lg border border-white/25 bg-[#0D0D11] p-5 text-[16px] leading-[1.75] text-zinc-100 placeholder:text-zinc-600 focus:border-[#22C55E] focus:outline-none font-sans"
          />
        </div>
      ) : (
        <div className="space-y-4 max-h-[62vh] overflow-y-auto pr-1.5">
          {sections.map((section, sIdx) => (
            <div
              key={section.id}
              className="rounded-lg border border-white/10 bg-[#0F0F13] p-4 space-y-3.5"
            >
              {/* Editable song structure header */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/15 bg-black/50 px-3 py-2">
                <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[200px]">
                  <input
                    type="text"
                    value={section.label}
                    onChange={(e) => updateSectionLabel(sIdx, e.target.value)}
                    onBlur={(e) => updateSectionLabel(sIdx, normalizeSectionLabel(e.target.value))}
                    aria-label="Section header"
                    placeholder="[Verse 1]"
                    className="font-mono-tabular text-sm font-bold text-white tracking-wide bg-transparent border border-white/15 rounded px-2 py-1 min-w-[140px] max-w-[240px] focus:border-[#22C55E] focus:outline-none"
                  />
                  <select
                    aria-label="Choose section preset"
                    value={
                      SECTION_TEMPLATES.includes(normalizeSectionLabel(section.label))
                        ? normalizeSectionLabel(section.label)
                        : ''
                    }
                    onChange={(e) => {
                      if (e.target.value) updateSectionLabel(sIdx, e.target.value);
                    }}
                    className="rounded border border-white/15 bg-[#0F0F13] px-2 py-1 text-[11px] font-medium text-zinc-300 focus:border-[#22C55E] focus:outline-none cursor-pointer"
                  >
                    <option value="">Presets…</option>
                    {SECTION_TEMPLATES.map((tpl) => (
                      <option key={tpl} value={tpl}>
                        {tpl}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveSection(sIdx, -1)}
                    disabled={sIdx === 0}
                    aria-label="Move section up"
                    title="Move section up"
                    className="rounded p-1 text-zinc-400 hover:text-white disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(sIdx, 1)}
                    disabled={sIdx === sections.length - 1}
                    aria-label="Move section down"
                    title="Move section down"
                    className="rounded p-1 text-zinc-400 hover:text-white disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateSection(sIdx)}
                    aria-label="Duplicate section"
                    title="Duplicate section"
                    className="rounded p-1 text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  {sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSection(sIdx)}
                      aria-label="Delete section"
                      title="Delete section"
                      className="rounded p-1 text-zinc-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1 text-[10px]">
                <span className="mr-1 uppercase tracking-wider text-zinc-500 font-semibold">
                  Set whole section:
                </span>
                {allEditableArtists.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => applyMemberToSection(sIdx, m.id)}
                    className="inline-flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 text-zinc-400 hover:border-white/30 hover:text-white cursor-pointer"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: m.color }}
                    />
                    {m.name}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {section.lines.map((ln, lIdx) => (
                  <div
                    key={ln.id}
                    className="rounded-md border border-white/[0.08] bg-white/[0.02] p-3 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1">
                        {allEditableArtists.map((m) => {
                          const active = ln.members.includes(m.id);
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => toggleLineMember(sIdx, lIdx, m.id)}
                              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                                active
                                  ? 'border-white/60 bg-white/15 text-white'
                                  : 'border-white/10 bg-transparent text-zinc-500 hover:text-white'
                              }`}
                            >
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: m.color }}
                              />
                              {m.name}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveLine(sIdx, lIdx, -1)}
                          disabled={lIdx === 0}
                          aria-label="Move line up"
                          className="rounded p-1 text-zinc-500 hover:text-white disabled:opacity-25 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveLine(sIdx, lIdx, 1)}
                          disabled={lIdx === section.lines.length - 1}
                          aria-label="Move line down"
                          className="rounded p-1 text-zinc-500 hover:text-white disabled:opacity-25 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateLine(sIdx, lIdx)}
                          aria-label="Duplicate line"
                          className="rounded p-1 text-zinc-500 hover:text-white cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        {section.lines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeLine(sIdx, lIdx)}
                            aria-label="Remove line"
                            className="rounded p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-[11px] text-zinc-500">
                      Assigned:{' '}
                      <span className="text-zinc-300 font-medium">
                        {ln.members.map((id) => resolveArtistInfo(id, use3RachaPersonas).name).join(' + ')}
                      </span>
                      {ln.members.length >= 2 && !ln.members.includes('all') && !ln.members.includes('twice-all') && (
                        <span className="ml-2 text-[#FACC15]">(dual-color line)</span>
                      )}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={ln.hangul}
                        onChange={(e) => updateLineTabField(sIdx, lIdx, 'hangul', e.target.value)}
                        placeholder="Hangul / Japanese"
                        className="rounded-md border border-white/10 bg-black/40 px-2.5 py-1.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#22C55E] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={ln.romanization}
                        onChange={(e) =>
                          updateLineTabField(sIdx, lIdx, 'romanization', e.target.value)
                        }
                        placeholder="Romanization"
                        className="rounded-md border border-white/10 bg-black/40 px-2.5 py-1.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#22C55E] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={ln.english}
                        onChange={(e) => updateLineTabField(sIdx, lIdx, 'english', e.target.value)}
                        placeholder="English Translation"
                        className="rounded-md border border-white/10 bg-black/40 px-2.5 py-1.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#22C55E] focus:outline-none"
                      />
                    </div>

                    {extraLanguages.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                        {extraLanguages.map((lang) => (
                          <input
                            key={lang}
                            type="text"
                            value={getLineTextForTab(ln, lang)}
                            onChange={(e) => updateLineTabField(sIdx, lIdx, lang, e.target.value)}
                            placeholder={`${getLanguageTabLabel(lang)} Translation`}
                            className="rounded-md border border-[#38BDF8]/25 bg-black/40 px-2.5 py-1.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#38BDF8] focus:outline-none"
                          />
                        ))}
                      </div>
                    )}

                    {/* Live inline color preview whenever a line uses mid-line or bracketed ad-lib tags */}
                    {hasInlineMemberTags(ln.hangul || ln.english || ln.romanization) && (
                      <div className="color-coding-on rounded border border-white/10 bg-black/30 px-2.5 py-1.5 flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                          Inline preview:
                        </span>
                        <span className="text-sm font-medium">
                          <InlineLyricText
                            text={ln.hangul || ln.english || ln.romanization}
                            fallbackMembers={ln.members}
                            colorCodingEnabled
                            use3RachaPersonas={use3RachaPersonas}
                          />
                        </span>
                        <span className="ml-auto text-[10px] text-zinc-500 font-mono-tabular">
                          {extractMembersFromLine(
                            ln.hangul || ln.english || ln.romanization,
                            ln.members
                          )
                            .map((id) => resolveArtistInfo(id, use3RachaPersonas).name)
                            .join(' + ')}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => addLine(sIdx)}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Line
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addSection}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/20 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:border-[#22C55E]/60 hover:bg-[#22C55E]/10 hover:text-white transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Section
          </button>
        </div>
      )}
    </div>
  );
}
