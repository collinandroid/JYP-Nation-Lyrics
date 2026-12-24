import { X } from 'lucide-react';
import { useState } from 'react';
import { ALBUMS } from '../data/discography';
import { slugifyId } from '../lib/constants';
import type { LyricSection, Song, SongCredits } from '../types';

export interface AdminSongSavePayload {
  songId: string;
  titleEn: string;
  titleKr?: string;
  albumId: string;
  albumIds: string[];
  albumTitle: string;
  trackNumber?: number;
  releaseDate?: string;
  year?: number;
  unit?: string;
  coverUrl?: string;
  spotifyUrl?: string;
  isCustom?: boolean;
  hidden?: boolean;
  locked: boolean;
  completed: boolean;
  viewCount: number;
  credits: SongCredits;
  sections?: LyricSection[];
}

interface AdminSongModalProps {
  song: Song | null; // null = create brand-new song directly live
  onClose: () => void;
  onSave: (payload: AdminSongSavePayload) => Promise<void>;
}

export function AdminSongModal({ song, onClose, onSave }: AdminSongModalProps) {
  const isNew = !song;
  const defaultAlbumId = song?.albumId || ALBUMS[ALBUMS.length - 1]?.id || 'custom';
  const [titleEn, setTitleEn] = useState(song?.titleEn || '');
  const [titleKr, setTitleKr] = useState(song?.titleKr || '');
  const [albumId, setAlbumId] = useState(defaultAlbumId);
  const [extraAlbumIds, setExtraAlbumIds] = useState<string[]>(() =>
    (song?.albumIds || []).filter((id) => id !== defaultAlbumId)
  );
  const [albumSearch, setAlbumSearch] = useState('');
  const [albumTitle, setAlbumTitle] = useState(
    song?.albumTitle || ALBUMS[ALBUMS.length - 1]?.title || 'Custom Release'
  );
  const [trackNumber, setTrackNumber] = useState(
    typeof song?.trackNumber === 'number' ? String(song.trackNumber) : ''
  );
  const [releaseDate, setReleaseDate] = useState(song?.releaseDate || '');
  const [year, setYear] = useState(String(song?.year || new Date().getFullYear()));
  const [unit, setUnit] = useState(song?.unit || '');
  const [coverUrl, setCoverUrl] = useState(song?.coverImage || '');
  const [spotifyUrl, setSpotifyUrl] = useState(song?.spotifyUrl || '');
  const [viewCount, setViewCount] = useState(String(song ? song.viewCount || 0 : 0));
  const [locked, setLocked] = useState(Boolean(song?.locked));
  const [completed, setCompleted] = useState(Boolean(song?.completed));
  const [hidden, setHidden] = useState(Boolean(song?.hidden));

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAlbumChange = (nextAlbumId: string) => {
    setAlbumId(nextAlbumId);
    setExtraAlbumIds((prev) => prev.filter((id) => id !== nextAlbumId));
    const found = ALBUMS.find((a) => a.id === nextAlbumId);
    if (found) {
      setAlbumTitle(found.title);
      if (!releaseDate) setReleaseDate(found.releaseDate);
      setYear(String(found.year));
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim()) {
      setErrorMsg('English title is required.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      const targetId = isNew ? slugifyId(`${titleEn}-${Date.now().toString(36)}`) : song.id;
      const primaryId = albumId.trim() || 'custom';
      const mergedAlbumIds = Array.from(new Set([primaryId, ...extraAlbumIds])).slice(0, 15);
      await onSave({
        songId: targetId,
        titleEn: titleEn.trim(),
        titleKr: titleKr.trim(),
        albumId: primaryId,
        albumIds: mergedAlbumIds,
        albumTitle: albumTitle.trim() || 'Custom Release',
        trackNumber: trackNumber.trim() ? Number(trackNumber) : undefined,
        releaseDate: releaseDate.trim(),
        year: year.trim() ? Number(year) : undefined,
        unit: unit.trim(),
        coverUrl: coverUrl.trim(),
        spotifyUrl: spotifyUrl.trim(),
        isCustom: isNew ? true : Boolean(song.isCustom),
        hidden,
        locked,
        completed,
        viewCount: Number(viewCount) || 0,
        credits: song?.credits || { writers: [], producers: [] },
        sections: isNew
          ? [
              {
                id: `sec-${Date.now()}`,
                label: '[Verse 1]',
                lines: [
                  {
                    id: `line-${Date.now()}`,
                    hangul: 'Add lyrics using Edit Lyrics (Control + L).',
                    romanization: 'Add romanization using Edit Lyrics (Control + L).',
                    english: 'Add English translation using Edit Lyrics (Control + L).',
                    members: ['all'],
                  },
                ],
              },
            ]
          : song.sections,
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save song.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-white/15 bg-[#121216] p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FACC15]">
              Admin Direct Edit
            </p>
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              {isNew ? 'Create New Song Live' : `Edit Song: ${song.titleEn}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-2 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {errorMsg && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs text-zinc-400">
              <span>English Title *</span>
              <input
                type="text"
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-xs text-zinc-400">
              <span>Hangul / Japanese Title</span>
              <input
                type="text"
                value={titleKr}
                onChange={(e) => setTitleKr(e.target.value)}
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs text-zinc-400">
              <span>Select Album</span>
              <select
                value={albumId}
                onChange={(e) => handleAlbumChange(e.target.value)}
                className="w-full rounded-md border border-white/15 bg-black/60 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
              >
                {ALBUMS.map((a) => (
                  <option key={a.id} value={a.id}>
                    [
                    {a.artistId === 'twice'
                      ? 'TWICE'
                      : a.artistId === 'itzy'
                      ? 'ITZY'
                      : a.artistId === 'nmixx'
                      ? 'NMIXX'
                      : a.artistId === '3racha'
                      ? '3RACHA'
                      : 'SKZ'}
                    ] {a.title} ({a.year})
                  </option>
                ))}
                <option value="custom">Custom / Stray Kids Single</option>
                <option value="custom-3racha">Custom / 3RACHA Single</option>
                <option value="custom-twice">Custom / TWICE Single</option>
                <option value="custom-misamo">Custom / MISAMO Single</option>
                <option value="custom-itzy">Custom / ITZY Single</option>
                <option value="custom-nmixx">Custom / NMIXX Single</option>
              </select>
            </label>
            <label className="space-y-1 text-xs text-zinc-400">
              <span>Album Title (Displayed)</span>
              <input
                type="text"
                value={albumTitle}
                onChange={(e) => setAlbumTitle(e.target.value)}
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="space-y-1 text-xs text-zinc-400">
              <span>Track #</span>
              <input
                type="number"
                value={trackNumber}
                onChange={(e) => setTrackNumber(e.target.value)}
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white font-mono-tabular focus:border-[#22C55E] focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-xs text-zinc-400">
              <span>Year</span>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white font-mono-tabular focus:border-[#22C55E] focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-xs text-zinc-400 col-span-2">
              <span>Release Date</span>
              <input
                type="text"
                value={releaseDate}
                onChange={(e) => setReleaseDate(e.target.value)}
                placeholder="July 19, 2024"
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs text-zinc-400">
              <span>Unit / Performers (optional)</span>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="e.g., Bang Chan, Hyunjin"
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-xs text-zinc-400">
              <span>Real Page Views (Admin Adjust)</span>
              <input
                type="number"
                value={viewCount}
                onChange={(e) => setViewCount(e.target.value)}
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white font-mono-tabular focus:border-[#22C55E] focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs text-zinc-400">
              <span>Album Art / Cover URL (optional)</span>
              <input
                type="text"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://... or leave blank for default"
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
              />
            </label>
            <label className="block space-y-1 text-xs text-zinc-400">
              <span>Spotify Track URL (optional)</span>
              <input
                type="text"
                value={spotifyUrl}
                onChange={(e) => setSpotifyUrl(e.target.value)}
                placeholder="https://open.spotify.com/track/..."
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#1DB954] focus:outline-none"
              />
            </label>
          </div>

          {/* Multi-Album Selector */}
          <div className="pt-3 border-t border-white/10 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Also Appears On (Multiple Albums)
              </p>
              <input
                type="search"
                value={albumSearch}
                onChange={(e) => setAlbumSearch(e.target.value)}
                placeholder="Filter albums..."
                className="rounded-md border border-white/15 bg-black/40 px-2.5 py-1 text-xs text-white placeholder:text-zinc-500 focus:border-[#22C55E] focus:outline-none"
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
                      className="rounded-md border border-[#22C55E]/50 bg-[#22C55E]/15 px-2 py-0.5 text-[11px] font-medium text-[#4ADE80] cursor-pointer"
                    >
                      {al ? `${al.title} (${al.year})` : id} ×
                    </button>
                  );
                })}
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {searchableAlbums.map((a) => {
                const selected = extraAlbumIds.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleExtraAlbum(a.id)}
                    className={`rounded-md border px-2 py-1 text-[11px] transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#22C55E] bg-[#22C55E]/20 text-white'
                        : 'border-white/10 bg-black/30 text-zinc-400 hover:border-white/30 hover:text-zinc-200'
                    }`}
                  >
                    {a.title} ({a.year})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-5 pt-3 border-t border-white/10 text-xs text-zinc-200">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={locked}
                onChange={(e) => setLocked(e.target.checked)}
                className="accent-[#FACC15]"
              />
              Lock song editing
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={completed}
                onChange={(e) => setCompleted(e.target.checked)}
                className="accent-[#4ADE80]"
              />
              Mark complete
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hidden}
                onChange={(e) => setHidden(e.target.checked)}
                className="accent-[#FF2E93]"
              />
              Hide from public catalog
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/10 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#22C55E] px-5 py-2 text-xs font-bold text-[#052E16] hover:bg-[#16A34A] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : isNew ? 'Publish Song Live' : 'Save All Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
