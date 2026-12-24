import { getMembersForSong } from '../lib/constants';
import type { ArtistId, MemberId, MemberInfo, Song } from '../types';

interface MemberColorLegendProps {
  colorCodingEnabled: boolean;
  onToggleColorCoding: () => void;
  highlightedMember: MemberId | null;
  onSelectMember: (id: MemberId | null) => void;
  presentMembers?: Set<MemberId>;
  featuredArtists?: MemberInfo[];
  artistId?: ArtistId;
  song?: Pick<Song, 'albumId' | 'albumIds' | 'titleEn' | 'year'>;
  use3RachaPersonas?: boolean;
}

export function MemberColorLegend({
  colorCodingEnabled,
  onToggleColorCoding,
  highlightedMember,
  onSelectMember,
  presentMembers,
  featuredArtists = [],
  artistId = 'stray-kids',
  song,
  use3RachaPersonas = false,
}: MemberColorLegendProps) {
  const members = getMembersForSong(artistId, song);
  return (
    <div className="rounded-xl border border-white/10 bg-[#121216] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-white">Member Color-Coding</h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            Click any member below to spotlight their lines. Dual lines blend both colors in one row.
          </p>
        </div>

        {/* Accessible Toggle Switch */}
        <button
          role="switch"
          aria-checked={colorCodingEnabled}
          onClick={onToggleColorCoding}
          className="inline-flex items-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] rounded-md px-1 py-0.5 whitespace-nowrap shrink-0"
        >
          <span className="text-xs font-medium text-zinc-300">
            {colorCodingEnabled ? 'Colors On' : 'Colors Off'}
          </span>
          <span
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
              colorCodingEnabled ? 'bg-[#FF7A00]' : 'bg-zinc-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                colorCodingEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </span>
        </button>
      </div>

      {/* Member Badges + optional Featured Artists side by side */}
      <div className={`mt-4 flex flex-col gap-4 ${featuredArtists.length > 0 ? 'lg:flex-row lg:items-start lg:gap-6' : ''}`}>
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {members.map((member) => {
            const isSelected = highlightedMember === member.id;
            const isPresent = !presentMembers || presentMembers.has(member.id);
            const displayLabel =
              use3RachaPersonas && member.stageName ? member.stageName : member.label;
            return (
              <button
                key={member.id}
                onClick={() => onSelectMember(isSelected ? null : member.id)}
                title={`${displayLabel} (${member.koreanName}) — ${member.color}`}
                className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] ${
                  isSelected
                    ? 'border-white/70 bg-white/15 ring-1 ring-white/30'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.08]'
                } ${!isPresent && !isSelected ? 'opacity-45' : 'opacity-100'}`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0 border border-white/20"
                  style={
                    member.id === 'twice-all'
                      ? { backgroundImage: 'linear-gradient(135deg, #FF5FA2 0%, #FB923C 100%)' }
                      : member.id === 'nmixx-all'
                      ? { backgroundImage: 'linear-gradient(135deg, #06B6D4 0%, #8B5CF6 100%)' }
                      : { backgroundColor: member.color }
                  }
                  aria-hidden="true"
                />
                <span
                  className={`lyric-span-pill ${member.id} rounded px-1`}
                  style={colorCodingEnabled ? { color: member.color } : { color: '#E4E4E7' }}
                >
                  {displayLabel}
                </span>
              </button>
            );
          })}
        </div>

        {featuredArtists.length > 0 && (
          <div className="lg:border-l lg:border-white/10 lg:pl-6 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FACC15]">
              Featured Artists
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {featuredArtists.map((artist) => {
                const isSelected = highlightedMember === artist.id;
                const safeClass = String(artist.id).replace(/[^a-zA-Z0-9_-]/g, '-');
                return (
                  <button
                    key={artist.id}
                    onClick={() => onSelectMember(isSelected ? null : artist.id)}
                    title={`${artist.label} — ${artist.color}`}
                    className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'border-white/70 bg-white/15 ring-1 ring-white/30'
                        : 'border-white/15 bg-white/[0.04] hover:bg-white/[0.09]'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0 border border-white/20"
                      style={{ backgroundColor: artist.color }}
                      aria-hidden="true"
                    />
                    <span
                      className={`lyric-span-pill ${safeClass} rounded px-1`}
                      style={colorCodingEnabled ? { color: artist.color } : { color: '#E4E4E7' }}
                    >
                      {artist.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {highlightedMember && (
        <div className="mt-3">
          <button
            onClick={() => onSelectMember(null)}
            className="text-xs font-medium text-zinc-400 underline underline-offset-4 hover:text-white px-1 py-0.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            Clear filter
          </button>
        </div>
      )}
    </div>
  );
}
