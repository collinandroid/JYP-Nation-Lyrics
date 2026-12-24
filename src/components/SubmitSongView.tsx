import { Music2 } from 'lucide-react';
import { useState } from 'react';
import { ALBUMS, getAlbumById } from '../data/discography';
import { slugifyId } from '../lib/constants';
import type { ArtistId, LyricSection, SongCredits, UserProfile } from '../types';
import { LyricEditor } from './LyricEditor';

interface SubmitSongViewProps {
  userProfile: UserProfile | null;
  onSignIn: () => void;
  onSubmitNewSong: (params: {
    songId: string;
    titleEn: string;
    titleKr: string;
    albumId: string;
    albumIds: string[];
    albumTitle: string;
    releaseDate: string;
    unit: string;
    summary: string;
    proposedSections: LyricSection[];
    proposedCredits: SongCredits;
  }) => Promise<void>;
}

const CUSTOM_ALBUM_IDS = [
  'custom',
  'custom-3racha',
  'custom-twice',
  'custom-misamo',
  'custom-itzy',
  'custom-nmixx',
];

export function SubmitSongView({
  userProfile,
  onSignIn,
  onSubmitNewSong,
}: SubmitSongViewProps) {
  const defaultAlbumId = ALBUMS[ALBUMS.length - 1]?.id || 'custom';
  const [titleEn, setTitleEn] = useState('');
  const [titleKr, setTitleKr] = useState('');
  const [albumId, setAlbumId] = useState(defaultAlbumId);
  const [extraAlbumIds, setExtraAlbumIds] = useState<string[]>([]);
  const [albumSearch, setAlbumSearch] = useState('');
  const [customAlbum, setCustomAlbum] = useState('');
  const [releaseDate, setReleaseDate] = useState('2026');
  const [unit, setUnit] = useState('');
  const [summary, setSummary] = useState('');
  const [sections, setSections] = useState<LyricSection[]>([
    {
      id: 'new-sec-1',
      label: '[Verse 1]',
      lines: [
        {
          id: 'new-line-1',
          hangul: '',
          romanization: '',
          english: '',
          members: ['all'],
        },
      ],
    },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedArtistId: ArtistId =
    albumId === 'custom-twice' || albumId === 'custom-misamo'
      ? 'twice'
      : albumId === 'custom-itzy'
      ? 'itzy'
      : albumId === 'custom-nmixx'
      ? 'nmixx'
      : albumId === 'custom-3racha'
      ? '3racha'
      : getAlbumById(albumId)?.artistId || 'stray-kids';

  if (!userProfile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Music2 className="mx-auto h-10 w-10 text-[#FF7A00]" />
        <h1 className="mt-4 font-display text-4xl font-extrabold uppercase text-white">
          Submit a New Song
        </h1>
        <p className="mt-3 text-sm text-zinc-400">
          Sign in with Google or email to submit Stray Kids, 3RACHA, TWICE, MISAMO, ITZY, or NMIXX tracks, transcripts, and color-coded line distributions. Approved submissions earn +250 XP.
        </p>
        <button
          onClick={onSignIn}
          className="mt-6 rounded-md bg-[#FF7A00] px-6 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#ff8c1a] cursor-pointer"
        >
          Sign In to Submit
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);

    if (!titleEn.trim()) {
      setErrorMsg('Please enter the song title.');
      return;
    }

    const albumObj = ALBUMS.find((a) => a.id === albumId);
    const resolvedAlbumTitle = CUSTOM_ALBUM_IDS.includes(albumId)
      ? customAlbum.trim() ||
        (albumId === 'custom-twice'
          ? 'TWICE Single / Cover'
          : albumId === 'custom-misamo'
          ? 'MISAMO Release'
          : albumId === 'custom-itzy'
          ? 'ITZY Release'
          : albumId === 'custom-nmixx'
          ? 'NMIXX Release'
          : albumId === 'custom-3racha'
          ? '3RACHA SoundCloud Release'
          : 'Community Submission')
      : albumObj?.title || 'Single';

    const albumIds = Array.from(new Set([albumId, ...extraAlbumIds])).slice(0, 15);

    setSubmitting(true);
    try {
      await onSubmitNewSong({
        songId: slugifyId(titleEn),
        titleEn: titleEn.trim(),
        titleKr: titleKr.trim(),
        albumId,
        albumIds,
        albumTitle: resolvedAlbumTitle,
        releaseDate: releaseDate.trim() || albumObj?.releaseDate || '2026',
        unit: unit.trim(),
        summary: summary.trim() || `Submitted new song ${titleEn.trim()}`,
        proposedSections: sections,
        proposedCredits: {
          writers: [],
          producers: [],
        },
      });
      setTitleEn('');
      setTitleKr('');
      setSummary('');
      setExtraAlbumIds([]);
      setAlbumSearch('');
      setFeedback('Song submitted to the moderation queue! You will earn +250 XP upon approval.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleExtraAlbum = (id: string) => {
    setExtraAlbumIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(0, 14)
    );
  };

  const searchableAlbums = ALBUMS.slice()
    .reverse()
    .filter((a) => {
      if (a.id === albumId) return false;
      const q = albumSearch.trim().toLowerCase();
      if (!q) return true;
      return a.title.toLowerCase().includes(q) || String(a.year).includes(q);
    });

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="pb-6 border-b border-white/10">
        <p className="text-xs font-medium uppercase tracking-widest text-[#FF7A00]">
          Community Transcription · +250 XP
        </p>
        <h1 className="mt-1 font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
          Submit a New Song
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Add an unreleased SKZ-RECORD, TWICE Melody Project, ITZY/NMIXX cover, concert unit, or OST with official Hangul/Japanese title, albums, and color-coded lines.
        </p>
      </div>

      {feedback && (
        <div className="mt-6 rounded-lg border border-[#4ADE80]/30 bg-[#4ADE80]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-white/10 bg-[#121216] p-5">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              English / Main Title *
            </label>
            <input
              type="text"
              required
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="e.g., Streetlight"
              className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Official Hangul / Japanese Title
            </label>
            <input
              type="text"
              value={titleKr}
              onChange={(e) => setTitleKr(e.target.value)}
              placeholder="e.g., 가로등"
              className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Album / Release
            </label>
            <select
              value={albumId}
              onChange={(e) => setAlbumId(e.target.value)}
              className="w-full rounded-md border border-white/15 bg-[#0F0F13] px-3 py-2 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            >
              <option value="custom">Custom / SKZ-RECORD / Unreleased</option>
              <option value="custom-3racha">Custom / 3RACHA Release</option>
              <option value="custom-twice">Custom / TWICE Melody Project / Cover</option>
              <option value="custom-misamo">Custom / MISAMO Release</option>
              <option value="custom-itzy">Custom / ITZY Release</option>
              <option value="custom-nmixx">Custom / NMIXX Release</option>
              {ALBUMS.slice()
                .reverse()
                .map((album) => {
                  const tag =
                    album.artistId === 'twice'
                      ? 'TWICE'
                      : album.artistId === '3racha'
                      ? '3RACHA'
                      : album.artistId === 'itzy'
                      ? 'ITZY'
                      : album.artistId === 'nmixx'
                      ? 'NMIXX'
                      : 'SKZ';
                  return (
                    <option key={album.id} value={album.id}>
                      [{tag}] {album.title} ({album.year})
                    </option>
                  );
                })}
            </select>
          </div>
          {CUSTOM_ALBUM_IDS.includes(albumId) ? (
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Custom Release Name
              </label>
              <input
                type="text"
                value={customAlbum}
                onChange={(e) => setCustomAlbum(e.target.value)}
                placeholder="e.g., SKZ-RECORD / Melody Project"
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Release Date
              </label>
              <input
                type="text"
                value={releaseDate}
                onChange={(e) => setReleaseDate(e.target.value)}
                placeholder="e.g., August 7, 2026"
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Unit / Solo Member (optional)
            </label>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g., Bang Chan, Hyunjin"
              className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Submission Note
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Source or notes for moderators"
              className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#FF7A00] focus:outline-none"
            />
          </div>
        </div>

        {/* Multi-Album Association */}
        <div className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">Also Appears On (Optional)</h2>
              <p className="text-xs text-zinc-400">
                Choose extra albums if this exact recording appears on more than one release (e.g., single + mini album).
              </p>
            </div>
            <input
              type="search"
              value={albumSearch}
              onChange={(e) => setAlbumSearch(e.target.value)}
              placeholder="Filter albums..."
              className="rounded-md border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#FF7A00] focus:outline-none"
            />
          </div>
          {extraAlbumIds.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {extraAlbumIds.map((id) => {
                const al = ALBUMS.find((a) => a.id === id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleExtraAlbum(id)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#FF7A00]/50 bg-[#FF7A00]/15 px-2.5 py-1 text-xs font-medium text-[#FFD0A0] cursor-pointer"
                  >
                    {al ? `${al.title} (${al.year})` : id} ×
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pt-1">
            {searchableAlbums.map((album) => {
              const checked = extraAlbumIds.includes(album.id);
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => toggleExtraAlbum(album.id)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    checked
                      ? 'border-[#FF7A00] bg-[#FF7A00]/20 text-white'
                      : 'border-white/10 bg-black/30 text-zinc-300 hover:border-white/30'
                  }`}
                >
                  {album.title} ({album.year})
                </button>
              );
            })}
          </div>
        </div>

        {/* Color-coded Lyric Builder */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-white">Lyrics &amp; Line Distribution</h2>
          <LyricEditor
            sections={sections}
            onChange={setSections}
            artistId={selectedArtistId}
            song={{
              albumId,
              titleEn: titleEn || 'New Song',
              year: getAlbumById(albumId)?.year || Number(releaseDate) || 2026,
            }}
            songTitle={titleEn || 'New Song'}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-[#FF7A00] px-6 py-3 text-sm font-semibold text-[#0B0B0D] hover:bg-[#ff8c1a] disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Submitting...' : 'Submit Song to Moderation Queue'}
        </button>
      </form>
    </div>
  );
}
