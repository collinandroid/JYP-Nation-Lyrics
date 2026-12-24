import { Check, ChevronDown, Globe, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getLanguageInfo,
  GLOBAL_LANGUAGES,
  type LanguageDefinition,
  searchLanguages,
} from '../lib/languages';

interface SearchableLanguagePickerProps {
  value: string;
  onSelect: (codeOrName: string, info: LanguageDefinition | null) => void;
  placeholder?: string;
  compact?: boolean;
  allowCustom?: boolean;
}

const CHINESE_CODES = new Set(['zh-CN', 'zh-TW', 'yue']);

export function SearchableLanguagePicker({
  value,
  onSelect,
  placeholder = 'Search 160+ languages...',
  compact = false,
  allowCustom = true,
}: SearchableLanguagePickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selectedInfo = useMemo(() => getLanguageInfo(value), [value]);

  const filtered = useMemo(() => searchLanguages(query), [query]);
  const chineseGroup = useMemo(
    () => (query.trim() ? [] : filtered.filter((l) => CHINESE_CODES.has(l.code))),
    [filtered, query]
  );
  const otherResults = useMemo(
    () => (query.trim() ? filtered : filtered.filter((l) => !CHINESE_CODES.has(l.code))),
    [filtered, query]
  );

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleChoose = (lang: LanguageDefinition) => {
    onSelect(lang.code, lang);
    setQuery('');
    setOpen(false);
  };

  const handleUseCustom = () => {
    const clean = query.trim().slice(0, 60);
    if (!clean) return;
    const match = getLanguageInfo(clean);
    if (match) {
      handleChoose(match);
      return;
    }
    onSelect(clean, null);
    setQuery('');
    setOpen(false);
  };

  const displayLabel = selectedInfo
    ? selectedInfo.name === selectedInfo.nativeName
      ? `${selectedInfo.name} (${selectedInfo.code})`
      : `${selectedInfo.name} · ${selectedInfo.nativeName}`
    : value || `Select language (${GLOBAL_LANGUAGES.length}+)`;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full inline-flex items-center justify-between gap-2 rounded-md border border-white/15 bg-[#0D0F14] text-left text-white hover:border-[#38BDF8]/60 focus:border-[#38BDF8] focus:outline-none transition-colors cursor-pointer ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Globe className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
          <span className="truncate font-medium">{displayLabel}</span>
          {selectedInfo && (
            <span className="font-mono-tabular text-[10px] text-zinc-500 shrink-0">
              {selectedInfo.code}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 min-w-[260px] rounded-lg border border-white/20 bg-[#12141B] shadow-2xl shadow-black/70 overflow-hidden">
          <div className="flex items-center gap-2 border-b border-white/10 px-2.5 py-2 bg-black/30">
            <Search className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (filtered.length > 0) handleChoose(filtered[0]);
                  else if (allowCustom) handleUseCustom();
                }
              }}
              placeholder={placeholder}
              className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-zinc-500 hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto p-1.5 space-y-1">
            {chineseGroup.length > 0 && (
              <div className="pb-1.5 mb-1 border-b border-white/10 space-y-0.5">
                <p className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FACC15]">
                  Chinese Variants
                </p>
                {chineseGroup.map((lang) => {
                  const active = selectedInfo?.code === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleChoose(lang)}
                      className={`w-full flex items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#38BDF8]/20 text-white'
                          : 'text-zinc-200 hover:bg-white/10'
                      }`}
                    >
                      <span className="truncate">
                        <span className="font-medium">{lang.name}</span>
                        <span className="ml-1.5 text-zinc-400">{lang.nativeName}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        <span className="font-mono-tabular text-[10px] text-[#38BDF8]">
                          {lang.code}
                        </span>
                        {active && <Check className="h-3.5 w-3.5 text-[#38BDF8]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {otherResults.length > 0 ? (
              otherResults.map((lang) => {
                const active = selectedInfo?.code === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleChoose(lang)}
                    className={`w-full flex items-center justify-between gap-2 rounded px-2 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#38BDF8]/20 text-white'
                        : 'text-zinc-200 hover:bg-white/10'
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-medium">{lang.name}</span>
                      {lang.nativeName !== lang.name && (
                        <span className="ml-1.5 text-zinc-400">{lang.nativeName}</span>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1.5 shrink-0">
                      <span className="font-mono-tabular text-[10px] text-zinc-500">
                        {lang.code}
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-[#38BDF8]" />}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="px-2 py-3 text-center text-xs text-zinc-500">
                No preset language matches &ldquo;{query}&rdquo;.
              </p>
            )}

            {allowCustom && query.trim() && (
              <button
                type="button"
                onClick={handleUseCustom}
                className="w-full mt-1 rounded border border-dashed border-[#38BDF8]/50 bg-[#38BDF8]/10 px-2 py-1.5 text-left text-xs font-medium text-[#38BDF8] hover:bg-[#38BDF8]/20 cursor-pointer"
              >
                Use custom language: &ldquo;{query.trim()}&rdquo;
              </button>
            )}
          </div>

          <div className="border-t border-white/10 bg-black/30 px-2.5 py-1.5 flex items-center justify-between text-[10px] text-zinc-500">
            <span>{GLOBAL_LANGUAGES.length} languages available</span>
            <span>Search name, native script, or code</span>
          </div>
        </div>
      )}
    </div>
  );
}
