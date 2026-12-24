import { Fragment, type ReactNode } from 'react';
import {
  getMemberLineStyle,
  getMemberSpanClass,
  resolveArtistInfo,
} from '../lib/constants';
import { parseInlineLyricSegments } from '../lib/lyricParser';
import type { MemberId } from '../types';

/**
 * Safely renders Genius-style <i>italic</i> and <b>bold</b> inline formatting
 * as React nodes without raw HTML injection.
 */
function renderInlineFormatting(text: string): ReactNode {
  if (!text) return null;
  if (!text.includes('<i>') && !text.includes('<b>')) return text;

  const tokens = text.split(/(<i>[\s\S]*?<\/i>|<b>[\s\S]*?<\/b>)/gi);
  return tokens.map((tok, i) => {
    const lower = tok.toLowerCase();
    if (lower.startsWith('<i>') && lower.endsWith('</i>')) {
      return (
        <em key={i} className="italic">
          {tok.slice(3, -4)}
        </em>
      );
    }
    if (lower.startsWith('<b>') && lower.endsWith('</b>')) {
      return (
        <strong key={i} className="font-bold">
          {tok.slice(3, -4)}
        </strong>
      );
    }
    return <Fragment key={i}>{tok}</Fragment>;
  });
}

interface InlineLyricTextProps {
  text: string;
  fallbackMembers: MemberId[];
  colorCodingEnabled: boolean;
  highlightedMember?: MemberId | null;
  use3RachaPersonas?: boolean;
}

/**
 * Renders a lyric line with full support for inline mid-line member switches and bracketed ad-libs:
 *   e.g. "[Seungmin] Yeah, we [Changbin (Changbin sings the adlib)](이것저것 다)"
 * Keeps each singer's exact words and ad-libs distinctly color-coded with optional hover notes.
 */
export function InlineLyricText({
  text,
  fallbackMembers,
  colorCodingEnabled,
  highlightedMember = null,
  use3RachaPersonas = false,
}: InlineLyricTextProps) {
  if (!text) return <>—</>;

  const segments = parseInlineLyricSegments(text, fallbackMembers);
  if (segments.length <= 1) {
    const members = segments[0]?.members || fallbackMembers;
    const content = segments[0]?.text ?? text;
    const note = segments[0]?.note;
    const spanClass = getMemberSpanClass(members);
    const style = getMemberLineStyle(members, colorCodingEnabled);
    const singerLabel = members.map((id) => resolveArtistInfo(id, use3RachaPersonas).name).join(', ');
    return (
      <span
        className={spanClass}
        style={style}
        title={note ? `${singerLabel} — ${note}` : segments[0]?.isAdlib ? singerLabel : undefined}
      >
        {renderInlineFormatting(content)}
      </span>
    );
  }

  return (
    <>
      {segments.map((seg, idx) => {
        const spanClass = getMemberSpanClass(seg.members);
        const style = getMemberLineStyle(seg.members, colorCodingEnabled);
        const isWhitespace = !seg.text.trim();
        const isSegDimmed =
          !isWhitespace &&
          highlightedMember !== null &&
          !seg.members.includes(highlightedMember);
        const singerLabel = seg.members
          .map((id) => resolveArtistInfo(id, use3RachaPersonas).name)
          .join(', ');
        const tooltip = seg.note
          ? `${singerLabel} — ${seg.note}`
          : seg.isAdlib
          ? `${singerLabel} (ad-lib)`
          : singerLabel;

        return (
          <span
            key={idx}
            className={`${spanClass} ${seg.isAdlib ? 'underline decoration-dotted decoration-current/35 underline-offset-4' : ''} ${
              isSegDimmed ? 'opacity-25' : 'opacity-100'
            } transition-opacity duration-150`}
            style={style}
            title={isWhitespace ? undefined : tooltip}
          >
            {renderInlineFormatting(seg.text)}
          </span>
        );
      })}
    </>
  );
}
