import {
  findPresetFeaturedArtist,
  makeDynamicFeaturedId,
  resolveArtistInfo,
} from './constants';
import {
  ALL_LOCALIZED_SECTION_HEADERS,
  GLOBAL_LANGUAGES,
  translateSectionHeader,
} from './languages';
import type { LyricLine, LyricSection, LyricTab, MemberId } from '../types';

export const PRESET_EXTRA_LANGUAGES: string[] = GLOBAL_LANGUAGES.filter(
  (l) => l.code !== 'en'
).map((l) => l.code);

export function getLineTextForTab(line: LyricLine, tab: LyricTab): string {
  if (tab === 'hangul') return line.hangul || '';
  if (tab === 'romanization') return line.romanization || '';
  if (tab === 'english') return line.english || '';
  return line.translations?.[tab] || '';
}

export function setLineTextForTab(line: LyricLine, tab: LyricTab, value: string): LyricLine {
  if (tab === 'hangul') return { ...line, hangul: value };
  if (tab === 'romanization') return { ...line, romanization: value };
  if (tab === 'english') return { ...line, english: value };
  return {
    ...line,
    translations: {
      ...(line.translations || {}),
      [tab]: value,
    },
  };
}

export function getExtraLanguagesFromSections(sections: LyricSection[]): string[] {
  const langs = new Set<string>();
  for (const sec of sections) {
    for (const ln of sec.lines) {
      if (ln.translations) {
        Object.keys(ln.translations).forEach((k) => {
          if (k.trim() && ln.translations?.[k]?.trim()) langs.add(k);
        });
      }
    }
  }
  return Array.from(langs);
}

const MEMBER_ALIASES: Array<{ id: MemberId; patterns: string[] }> = [
  // Stray Kids & 3RACHA (incl. stage personas)
  { id: 'chan', patterns: ['bang chan', 'bangchan', 'christopher', 'chan', 'cb97', '방찬'] },
  { id: 'leeknow', patterns: ['lee know', 'leeknow', 'minho', 'lee minho', '리노'] },
  { id: 'changbin', patterns: ['changbin', 'seo changbin', 'binnie', 'spearb', '창빈'] },
  { id: 'hyunjin', patterns: ['hyunjin', 'hwang hyunjin', '현진'] },
  { id: 'han', patterns: ['han jisung', 'jisung', 'han', 'j.one', 'jone', '한'] },
  { id: 'felix', patterns: ['felix', 'yongbok', 'lee felix', '필릭스'] },
  { id: 'seungmin', patterns: ['seungmin', 'kim seungmin', '승민'] },
  { id: 'in', patterns: ['i.n', 'in', 'jeongin', 'yang jeongin', '아이엔'] },
  { id: 'woojin', patterns: ['woojin', 'kim woojin', '우진'] },
  // TWICE Members
  { id: 'nayeon', patterns: ['nayeon', 'im nayeon', '나연'] },
  { id: 'jeongyeon', patterns: ['jeongyeon', 'yoo jeongyeon', '정연'] },
  { id: 'momo', patterns: ['momo', 'hirai momo', '모모'] },
  { id: 'sana', patterns: ['sana', 'minatozaki sana', '사나'] },
  { id: 'jihyo', patterns: ['jihyo', 'park jihyo', '지효'] },
  { id: 'mina', patterns: ['mina', 'myoui mina', '미나'] },
  { id: 'dahyun', patterns: ['dahyun', 'kim dahyun', '다현'] },
  { id: 'chaeyoung', patterns: ['chaeyoung', 'son chaeyoung', '채영'] },
  { id: 'tzuyu', patterns: ['tzuyu', 'chou tzuyu', '쯔위'] },
  // ITZY Members
  { id: 'yeji', patterns: ['yeji', 'hwang yeji', '예지'] },
  { id: 'lia', patterns: ['lia', 'choi jisu', '리아'] },
  { id: 'ryujin', patterns: ['ryujin', 'shin ryujin', '류진'] },
  { id: 'chaeryeong', patterns: ['chaeryeong', 'lee chaeryeong', '채령'] },
  { id: 'yuna', patterns: ['yuna', 'shin yuna', '유나'] },
  // NMIXX Members
  { id: 'lily', patterns: ['lily', 'lily morrow', '릴리'] },
  { id: 'haewon', patterns: ['haewon', 'oh haewon', '해원'] },
  { id: 'sullyoon', patterns: ['sullyoon', 'seol yoona', '설윤'] },
  { id: 'jinni', patterns: ['jinni', 'jini', 'choi yunjin', '지니'] },
  { id: 'bae', patterns: ['bae', 'bae jinsol', '배이'] },
  { id: 'jiwoo', patterns: ['jiwoo', 'kim jiwoo', '지우'] },
  { id: 'kyujin', patterns: ['kyujin', 'jang kyujin', '규진'] },
  // Group tags
  { id: 'twice-all', patterns: ['ot9', 'twice', '트와이스', 'twice all'] },
  { id: 'itzy-all', patterns: ['ot5', 'itzy', '있지', 'itzy all'] },
  { id: 'nmixx-all', patterns: ['ot6', 'ot7', 'nmixx', '엔믹스', 'nmixx all'] },
  { id: 'all', patterns: ['all', 'everyone', 'stray kids', 'skz', '3racha', '쓰리라차', 'group', '단체'] },
];

const SECTION_HEADER_REGEX =
  /^(intro|outro|verse|pre-?chorus|post-?chorus|chorus|bridge|refrain|hook|interlude|instrumental|break|dance break|spoken|skit|ad-?lib|adlibs|part|drop|rap|vocal|section|coda|ending|opening|chant|whisper|narration)\b/i;

function isSectionHeaderKeyword(inner: string): boolean {
  const cleaned = inner.trim();
  if (!cleaned || cleaned === '?') return false;
  if (cleaned.includes(':')) return true;
  if (SECTION_HEADER_REGEX.test(cleaned)) return true;
  const strippedNum = cleaned.replace(/\s*\d+$/, '').trim().toLowerCase();
  if (ALL_LOCALIZED_SECTION_HEADERS.has(strippedNum)) return true;
  if (/^\d+\s*절$/.test(cleaned)) return true;
  return false;
}

function matchMemberToken(rawToken: string): MemberId | null {
  const cleaned = rawToken.trim().toLowerCase().replace(/[.]+$/, '').replace(/\s+/g, ' ');
  if (!cleaned || cleaned === '?') return null;
  const rawLower = rawToken.trim().toLowerCase();
  if (rawLower === 'i.n' || rawLower === 'i.n.' || rawLower === 'i n') return 'in';

  for (const entry of MEMBER_ALIASES) {
    if (entry.patterns.includes(cleaned) || entry.patterns.includes(rawLower)) {
      return entry.id;
    }
  }

  const featured = findPresetFeaturedArtist(rawToken);
  if (featured) return featured.id;

  return null;
}

function matchOrCreateFeaturedToken(rawToken: string): MemberId | null {
  const exact = matchMemberToken(rawToken);
  if (exact) return exact;

  const trimmed = rawToken.trim().replace(/\s+/g, ' ');
  if (!trimmed || trimmed === '?' || trimmed.length > 40) return null;
  if (isSectionHeaderKeyword(trimmed)) return null;
  // Reject punctuation-only / numeric tags (e.g. "[?]", "[1]", "[x2]")
  if (!/[a-zA-Z\uAC00-\uD7A3\u3040-\u30FF\u4E00-\u9FFF]/.test(trimmed)) return null;
  if (/^x\d+$/i.test(trimmed)) return null;

  return makeDynamicFeaturedId(trimmed);
}

function matchSubunitExpansion(rawToken: string): MemberId[] | null {
  const cleaned = rawToken.trim().toLowerCase();
  if (cleaned === 'misamo' || cleaned === '미사모') {
    return ['mina', 'sana', 'momo'];
  }
  return null;
}

export function parseMemberNames(raw: string, allowDynamic = false): MemberId[] {
  const parts = raw
    .split(/[,/&+]| and /i)
    .map((p) => p.trim())
    .filter(Boolean);
  const found: MemberId[] = [];
  for (const part of parts) {
    const subunit = matchSubunitExpansion(part);
    if (subunit) {
      for (const id of subunit) {
        if (!found.includes(id)) found.push(id);
      }
      continue;
    }
    const m = allowDynamic ? matchOrCreateFeaturedToken(part) : matchMemberToken(part);
    if (m && !found.includes(m)) {
      found.push(m);
    }
  }
  if (found.includes('all')) return ['all'];
  if (found.includes('twice-all')) return ['twice-all'];
  if (found.includes('itzy-all')) return ['itzy-all'];
  if (found.includes('nmixx-all')) return ['nmixx-all'];
  return found.slice(0, 3);
}

export function formatMembersForHeader(members: MemberId[], use3RachaPersonas = false): string {
  if (!members || members.length === 0) return 'All';
  return members.map((id) => resolveArtistInfo(id, use3RachaPersonas).name).join(', ');
}

export function getSectionMembers(section: LyricSection): MemberId[] {
  const unique: MemberId[] = [];
  for (const line of section.lines) {
    for (const m of line.members) {
      if (!unique.includes(m)) unique.push(m);
    }
  }
  return unique.length > 0 ? unique : ['all'];
}

/**
 * Normalizes any section label to a clean standalone bracketed header,
 * e.g. "[Pre-Chorus: All]" -> "[Pre-Chorus]", "[Verse 1: Felix, I.N]" -> "[Verse 1]".
 */
export function formatGeniusSectionHeader(section: LyricSection): string {
  const raw = section.label.trim();
  const stripped = raw.replace(/^\[/, '').replace(/\]$/, '').trim();
  if (!stripped) return '[Section]';
  const cleanName = stripped.split(':')[0].split('—')[0].trim();
  return `[${cleanName || 'Section'}]`;
}

function isGeniusTitleBanner(headerInner: string): boolean {
  const lower = headerInner.toLowerCase();
  return (
    lower.includes('가사') ||
    lower.includes(' lyrics') ||
    lower.includes('歌词') ||
    lower.includes('歌詞')
  );
}

export interface LyricSegment {
  text: string;
  members: MemberId[];
  isAdlib?: boolean;
  note?: string;
}

/**
 * Parses a bracket tag like "Changbin", "Changbin, Felix", or
 * "Changbin (Changbin sings the adlib)" into member IDs + optional note.
 */
function parseInlineTag(
  rawTagInner: string
): { members: MemberId[]; note?: string } | null {
  const trimmed = rawTagInner.trim();
  if (!trimmed || trimmed === '?' || trimmed.includes(':')) return null;

  // Extract optional parenthetical note inside the bracket tag: e.g. Changbin (sings adlib)
  const noteMatch = trimmed.match(/^([^(]+?)\s*(?:\(([^)]*)\))?$/);
  const basePart = (noteMatch?.[1] ?? trimmed).trim();
  const note = noteMatch?.[2]?.trim() || undefined;
  if (!basePart || basePart === '?' || isSectionHeaderKeyword(basePart)) return null;

  const parts = basePart
    .split(/[,/&+]| and /i)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0 || parts.length > 3) return null;

  // 1. All parts are known SKZ / 3RACHA / TWICE members, MISAMO subunit, or preset featured artists
  if (parts.every((tok) => matchSubunitExpansion(tok) !== null || matchMemberToken(tok) !== null)) {
    const members = parseMemberNames(basePart, false);
    if (members.length > 0) return { members, note };
  }

  // 2. Allow concise dynamic featured artist names (e.g. [DPR IAN](oh yeah))
  const looksLikeArtistName = parts.every((tok) => {
    if (tok.length > 28) return false;
    if (isSectionHeaderKeyword(tok)) return false;
    const words = tok.split(/\s+/);
    if (words.length > 3) return false;
    if (/^x\d+$/i.test(tok) || /^\d+$/.test(tok)) return false;
    return /[a-zA-Z\uAC00-\uD7A3\u3040-\u30FF\u4E00-\u9FFF]/.test(tok);
  });

  // If a note was explicitly included (e.g. [Guest (adlib)]) or it's capitalized/short, allow dynamic
  const isExplicitlyArtist = Boolean(note) || parts.every((tok) => /^[A-Z\uAC00-\uD7A3]/.test(tok));
  if (looksLikeArtistName && isExplicitlyArtist) {
    const members = parseMemberNames(basePart, true);
    if (members.length === parts.length) return { members, note };
  }

  return null;
}

/**
 * Splits a single lyric line into color-coded word/ad-lib segments.
 * Supports:
 *   - Mid-line switches: "[Seungmin] Yeah we [Felix] run it"
 *   - Scoped ad-libs:    "[Seungmin] Yeah, we [Changbin (Changbin sings the adlib)](이것저것 다) go"
 *   - Dual ad-libs:      "[Han] Keep up [Changbin, Felix](hey!)"
 */
export function parseInlineLyricSegments(
  rawText: string,
  fallbackMembers: MemberId[] = ['all']
): LyricSegment[] {
  const safeFallback: MemberId[] =
    fallbackMembers && fallbackMembers.length > 0 ? fallbackMembers : ['all'];
  if (!rawText) return [];
  if (!rawText.includes('[')) {
    return [{ text: rawText, members: safeFallback }];
  }

  const segments: LyricSegment[] = [];
  let activeMembers: MemberId[] = safeFallback;
  let cursor = 0;
  let foundAnyTag = false;

  const tagRegex = /\[([^\]]+)\]/g;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(rawText)) !== null) {
    const tagStart = match.index;
    const tagEnd = tagStart + match[0].length;
    const parsed = parseInlineTag(match[1]);

    if (!parsed) {
      // Leave literal brackets like [?] intact
      continue;
    }

    foundAnyTag = true;
    if (tagStart > cursor) {
      const before = rawText.slice(cursor, tagStart);
      if (before.length > 0) {
        segments.push({ text: before, members: activeMembers });
      }
    }

    // Check if this tag scopes an immediately following "(adlib)" vocal
    const rest = rawText.slice(tagEnd);
    const adlibMatch = rest.match(/^(\s*)(\([^)]+\))/);
    if (adlibMatch) {
      const leadingSpace = adlibMatch[1];
      const adlibText = adlibMatch[2];
      if (leadingSpace) {
        segments.push({ text: leadingSpace, members: activeMembers });
      }
      segments.push({
        text: adlibText,
        members: parsed.members,
        isAdlib: true,
        ...(parsed.note ? { note: parsed.note } : {}),
      });
      cursor = tagEnd + adlibMatch[0].length;
      tagRegex.lastIndex = cursor;
      // Keep activeMembers unchanged so any lyric after the ad-lib resumes the previous singer!
    } else {
      activeMembers = parsed.members;
      cursor = tagEnd;
      // Skip a single space immediately after a switching tag at the very start of the line
      if (tagStart === 0 && rawText[cursor] === ' ') {
        cursor += 1;
      }
      tagRegex.lastIndex = cursor;
    }
  }

  if (!foundAnyTag) {
    return [{ text: rawText, members: safeFallback }];
  }

  if (cursor < rawText.length) {
    segments.push({ text: rawText.slice(cursor), members: activeMembers });
  }

  return segments.filter((seg) => seg.text.length > 0);
}

export function hasInlineMemberTags(text: string): boolean {
  if (!text || !text.includes('[')) return false;
  const tagRegex = /\[([^\]]+)\]/g;
  let match: RegExpExecArray | null;
  let count = 0;
  while ((match = tagRegex.exec(text)) !== null) {
    if (parseInlineTag(match[1])) count++;
  }
  return count > 0;
}

/**
 * Returns every unique member/artist singing on a line (including inline ad-lib tags).
 */
export function extractMembersFromLine(
  text: string,
  fallbackMembers: MemberId[] = ['all']
): MemberId[] {
  const segments = parseInlineLyricSegments(text, fallbackMembers);
  const unique: MemberId[] = [];
  for (const seg of segments) {
    if (!seg.text.trim()) continue;
    for (const m of seg.members) {
      if (!unique.includes(m)) unique.push(m);
    }
  }
  if (unique.length === 0) return fallbackMembers.length > 0 ? fallbackMembers : ['all'];
  if (unique.length > 1) return unique.filter((m) => m !== 'all');
  return unique;
}

/**
 * Converts LyricSection[] to editable Genius-style plain text for ANY tab
 * (hangul, romanization, english, or any extra language).
 */
export function sectionsToGeniusText(
  sections: LyricSection[],
  tab: LyricTab,
  use3RachaPersonas = false
): string {
  const blocks: string[] = [];

  for (const sec of sections) {
    const headerLabel = translateSectionHeader(formatGeniusSectionHeader(sec), tab);
    const linesOut: string[] = [headerLabel];

    for (const ln of sec.lines) {
      const text = getLineTextForTab(ln, tab);
      // Do not prepend a duplicate line prefix if the text already uses inline [Member] tags
      if (hasInlineMemberTags(text)) {
        linesOut.push(text);
      } else {
        const isAll =
          !ln.members ||
          ln.members.length === 0 ||
          ln.members.includes('all') ||
          ln.members.includes('twice-all') ||
          ln.members.includes('itzy-all') ||
          ln.members.includes('nmixx-all');
        const prefix = isAll ? '' : `[${formatMembersForHeader(ln.members, use3RachaPersonas)}] `;
        linesOut.push(`${prefix}${text}`);
      }
    }

    blocks.push(linesOut.join('\n'));
  }

  return blocks.join('\n\n');
}

/**
 * Parses Genius-style plain text into LyricSection[] for the active tab,
 * automatically syncing & preserving ALL other languages (including extra translations) by line index.
 */
export function geniusTextToSections(
  rawText: string,
  activeTab: LyricTab,
  existingSections: LyricSection[]
): LyricSection[] {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const rawLines = normalized.split('\n');

  interface DraftLine {
    text: string;
    members: MemberId[];
  }
  interface DraftSection {
    label: string;
    defaultMembers: MemberId[];
    lines: DraftLine[];
  }

  const drafts: DraftSection[] = [];
  let current: DraftSection | null = null;
  let currentLineMembers: MemberId[] | null = null;

  const ensureSection = () => {
    if (!current) {
      current = {
        label: '[Verse 1]',
        defaultMembers: ['all'],
        lines: [],
      };
      drafts.push(current);
    }
    return current;
  };

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const fullBracket = trimmed.match(/^\[([^\]]+)\]$/);
    if (fullBracket) {
      const inner = fullBracket[1].trim();
      if (isGeniusTitleBanner(inner)) continue;

      const soloMembers = parseMemberNames(inner);
      const isPureMemberTag =
        soloMembers.length > 0 &&
        !inner.includes(':') &&
        inner
          .split(/[,/&+]| and /i)
          .every((tok) => matchSubunitExpansion(tok) !== null || matchMemberToken(tok) !== null);

      if (isPureMemberTag) {
        currentLineMembers = soloMembers;
        continue;
      }

      const colonIdx = inner.indexOf(':');
      const cleanName = colonIdx >= 0 ? inner.slice(0, colonIdx).trim() : inner;
      const headerMembers = colonIdx >= 0 ? parseMemberNames(inner.slice(colonIdx + 1)) : [];
      current = {
        label: `[${cleanName || 'Section'}]`,
        defaultMembers: headerMembers.length > 0 ? headerMembers : ['all'],
        lines: [],
      };
      currentLineMembers = null;
      drafts.push(current);
      continue;
    }

    let lineMembers: MemberId[] | null = null;
    let text = trimmed;

    // Count valid inline [Member...] tags anywhere on this line
    const tagRegex = /\[([^\]]+)\]/g;
    const inlineTags: Array<{ index: number; parsed: { members: MemberId[]; note?: string } }> = [];
    let m: RegExpExecArray | null;
    while ((m = tagRegex.exec(trimmed)) !== null) {
      const parsed = parseInlineTag(m[1]);
      if (parsed) inlineTags.push({ index: m.index, parsed });
    }

    const hasMidLineOrAdlibTag =
      inlineTags.length > 1 ||
      (inlineTags.length === 1 &&
        (inlineTags[0].index > 0 ||
          Boolean(inlineTags[0].parsed.note) ||
          /^\s*\([^)]+\)/.test(trimmed.slice(trimmed.indexOf(']') + 1))));

    if (hasMidLineOrAdlibTag) {
      // Preserve inline tags right inside the line text so every word/ad-lib keeps its color!
      const unique: MemberId[] = [];
      for (const item of inlineTags) {
        for (const memberId of item.parsed.members) {
          if (!unique.includes(memberId)) unique.push(memberId);
        }
      }
      lineMembers = unique.length > 0 ? unique : null;
      text = trimmed;
    } else if (inlineTags.length === 1 && inlineTags[0].index === 0) {
      const leadingTag = trimmed.match(/^\[([^\]]+)\]\s*(.+)$/);
      if (leadingTag) {
        lineMembers = inlineTags[0].parsed.members;
        text = leadingTag[2].trim();
      }
    }

    const sec = ensureSection();
    sec.lines.push({
      text,
      members: lineMembers ?? currentLineMembers ?? sec.defaultMembers,
    });
  }

  if (drafts.length === 0) {
    return [
      {
        id: `sec-${Date.now()}`,
        label: '[Verse 1]',
        lines: [
          {
            id: `line-${Date.now()}`,
            hangul: '',
            romanization: '',
            english: '',
            members: ['all'],
          },
        ],
      },
    ];
  }

  const stamp = Date.now();
  return drafts.map((sec, sIdx) => {
    const prevSec = existingSections[sIdx];
    const lines: LyricLine[] =
      sec.lines.length > 0
        ? sec.lines.map((dl, lIdx) => {
            const prevLine = prevSec?.lines[lIdx];
            const base: LyricLine = {
              id: prevLine?.id || `line-${stamp}-${sIdx}-${lIdx}`,
              hangul: prevLine?.hangul || '',
              romanization: prevLine?.romanization || '',
              english: prevLine?.english || '',
              ...(prevLine?.translations ? { translations: { ...prevLine.translations } } : {}),
              members: dl.members.length > 0 ? dl.members : prevLine?.members || ['all'],
            };
            return setLineTextForTab(base, activeTab, dl.text);
          })
        : [
            {
              id: `line-${stamp}-${sIdx}-0`,
              hangul: '',
              romanization: '',
              english: '',
              members: sec.defaultMembers,
            },
          ];

    return {
      id: prevSec?.id || `sec-${stamp}-${sIdx}`,
      label: sec.label,
      lines,
    };
  });
}

export function computeLineDistribution(
  sections: LyricSection[]
): Array<{ memberId: MemberId; count: number; pct: number }> {
  const counts = new Map<MemberId, number>();
  let totalWeight = 0;

  for (const sec of sections) {
    for (const ln of sec.lines) {
      const sampleText = ln.hangul.trim() || ln.romanization.trim() || ln.english.trim();
      if (!sampleText) continue;

      if (hasInlineMemberTags(sampleText)) {
        const segs = parseInlineLyricSegments(sampleText, ln.members);
        const totalChars = segs.reduce((sum, s) => sum + s.text.trim().length, 0);
        if (totalChars > 0) {
          for (const seg of segs) {
            const len = seg.text.trim().length;
            if (!len) continue;
            const segWeight = len / totalChars;
            const ms = seg.members.length > 0 ? seg.members : (['all'] as MemberId[]);
            const perMember = segWeight / ms.length;
            for (const mId of ms) {
              counts.set(mId, (counts.get(mId) || 0) + perMember);
            }
          }
          totalWeight += 1;
          continue;
        }
      }

      const ms = ln.members && ln.members.length > 0 ? ln.members : (['all'] as MemberId[]);
      if (
        ms.includes('all') ||
        ms.includes('twice-all') ||
        ms.includes('itzy-all') ||
        ms.includes('nmixx-all')
      ) {
        const key: MemberId = ms.includes('twice-all')
          ? 'twice-all'
          : ms.includes('itzy-all')
          ? 'itzy-all'
          : ms.includes('nmixx-all')
          ? 'nmixx-all'
          : 'all';
        counts.set(key, (counts.get(key) || 0) + 1);
        totalWeight += 1;
      } else {
        const weight = 1 / ms.length;
        for (const m of ms) {
          counts.set(m, (counts.get(m) || 0) + weight);
        }
        totalWeight += 1;
      }
    }
  }

  if (totalWeight <= 0) return [];

  return Array.from(counts.entries())
    .map(([memberId, rawCount]) => ({
      memberId,
      count: Math.round(rawCount * 10) / 10,
      pct: Math.round((rawCount / totalWeight) * 100),
    }))
    .sort((a, b) => b.count - a.count);
}
