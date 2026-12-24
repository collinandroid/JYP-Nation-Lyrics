import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Eye,
  Lock,
  Music,
  Pencil,
  Shield,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getAlbumById, resolveSongArtistId } from '../data/discography';
import {
  extractSpotifyEmbedUrl,
  formatViews,
  getFeaturedArtistsForSong,
  getMembersForSong,
  isNmixxOt7Song,
  resolveArtistInfo,
} from '../lib/constants';
import {
  getFeaturedHeaderSuffix,
  getLanguageInfo,
  getLanguageTabLabel,
  getLocalizedTopHeader,
  isJapaneseSong,
  translateSectionHeader,
} from '../lib/languages';
import {
  computeLineDistribution,
  extractMembersFromLine,
  getExtraLanguagesFromSections,
  getLineTextForTab,
} from '../lib/lyricParser';
import type {
  LyricSection,
  LyricTab,
  MemberId,
  Song,
  SongCredits,
  UserProfile,
} from '../types';
import { AlbumCover } from './AlbumCover';
import { AdminSongModal, type AdminSongSavePayload } from './AdminSongModal';
import { GeminiTranslatorBot } from './GeminiTranslatorBot';
import { InlineLyricText } from './InlineLyricText';
import { LyricEditor } from './LyricEditor';

interface SongPageViewProps {
  song: Song;
  onBack: () => void;
  onSelectAlbum?: (albumId: string) => void;
  userProfile: UserProfile | null;
  onSignIn: () => void;
  onProposeEdit: (params: {
    song: Song;
    summary: string;
    proposedSections: LyricSection[];
    proposedCredits: SongCredits;
  }) => Promise<void>;
  onToggleLock: (song: Song) => Promise<void>;
  onToggleComplete: (song: Song) => Promise<void>;
  onDirectSave: (song: Song, sections: LyricSection[], credits: SongCredits) => Promise<void>;
  onAdminSaveSongFull?: (payload: AdminSongSavePayload) => Promise<void>;
  onUpdateSpotifyUrl?: (song: Song, spotifyUrl: string) => Promise<void>;
}

export function SongPageView({
  song,
  onBack,
  onSelectAlbum,
  userProfile,
  onSignIn,
  onProposeEdit,
  onToggleLock,
  onToggleComplete,
  onDirectSave,
  onAdminSaveSongFull,
  onUpdateSpotifyUrl,
}: SongPageViewProps) {
  const [activeTab, setActiveTab] = useState<LyricTab>('hangul');
  const [showBot, setShowBot] = useState(false);
  const [showSpotify, setShowSpotify] = useState(false);
  const [spotifyDraft, setSpotifyDraft] = useState(song.spotifyUrl || '');
  const [previewSpotifyUrl, setPreviewSpotifyUrl] = useState(song.spotifyUrl || '');
  const [spotifySaving, setSpotifySaving] = useState(false);
  const [colorCodingEnabled, setColorCodingEnabled] = useState(true);
  const [highlightedMember, setHighlightedMember] = useState<MemberId | null>(null);
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editSummary, setEditSummary] = useState('');
  const [draftSections, setDraftSections] = useState<LyricSection[]>(song.sections);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const songArtistId = resolveSongArtistId(song);
  const [use3RachaPersonas, setUse3RachaPersonas] = useState(songArtistId === '3racha');

  const isAdmin = userProfile?.role === 'admin';
  const isStaff = isAdmin || userProfile?.role === 'moderator';
  const canEdit = !song.locked || isStaff;

  const artistMembers = useMemo(
    () => getMembersForSong(songArtistId, song),
    [songArtistId, song]
  );
  const isNmixxOt7 = useMemo(
    () => songArtistId === 'nmixx' && isNmixxOt7Song(song),
    [songArtistId, song]
  );

  const extraLanguages = useMemo(
    () => getExtraLanguagesFromSections(showEditPanel ? draftSections : song.sections),
    [showEditPanel, draftSections, song.sections]
  );

  // Only reset full editor UI when navigating to a different song (prevents Lock/Complete/Spotify updates from wiping unsaved edits)
  useEffect(() => {
    setDraftSections(song.sections);
    setShowEditPanel(false);
    setHighlightedMember(null);
    setFeedback(null);
    setErrorMsg(null);
    setSpotifyDraft(song.spotifyUrl || '');
    setPreviewSpotifyUrl(song.spotifyUrl || '');
    setShowSpotify(Boolean(song.spotifyUrl));
    setUse3RachaPersonas(resolveSongArtistId(song) === '3racha');
  }, [song.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!showEditPanel) {
      setDraftSections(song.sections);
    }
  }, [song.sections, showEditPanel]);

  useEffect(() => {
    setSpotifyDraft(song.spotifyUrl || '');
    setPreviewSpotifyUrl(song.spotifyUrl || '');
    if (song.spotifyUrl) setShowSpotify(true);
  }, [song.spotifyUrl]);

  const activeSpotifyEmbed = useMemo(
    () => extractSpotifyEmbedUrl(previewSpotifyUrl || song.spotifyUrl),
    [previewSpotifyUrl, song.spotifyUrl]
  );

  const handleApplySpotify = async (saveToDb: boolean) => {
    const trimmed = spotifyDraft.trim();
    if (trimmed && !extractSpotifyEmbedUrl(trimmed)) {
      setErrorMsg('Please paste a valid Spotify track link (e.g., https://open.spotify.com/track/...).');
      return;
    }
    setErrorMsg(null);
    setPreviewSpotifyUrl(trimmed);
    if (saveToDb && onUpdateSpotifyUrl) {
      setSpotifySaving(true);
      try {
        await onUpdateSpotifyUrl(song, trimmed);
        setFeedback(trimmed ? 'Spotify track saved for all visitors!' : 'Spotify track removed.');
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Could not save Spotify link.');
      } finally {
        setSpotifySaving(false);
      }
    }
  };

  // Genius-style keyboard shortcut: Control + L (or Cmd + L) toggles Edit / Propose Edit
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        if (!canEdit) return;
        if (!userProfile) {
          onSignIn();
          return;
        }
        setShowEditPanel((v) => !v);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canEdit, userProfile, onSignIn]);

  const presentMembers = useMemo(() => {
    const set = new Set<MemberId>();
    song.sections.forEach((sec) =>
      sec.lines.forEach((ln) => {
        const sample = ln.hangul || ln.romanization || ln.english || '';
        extractMembersFromLine(sample, ln.members).forEach((m) => set.add(m));
      })
    );
    return set;
  }, [song.sections]);

  const featuredArtists = useMemo(() => {
    const base = getFeaturedArtistsForSong({ ...song, artistId: songArtistId });
    const map = new Map(base.map((a) => [a.id, a]));
    presentMembers.forEach((mId) => {
      const info = resolveArtistInfo(mId, use3RachaPersonas);
      if (info.isFeatured && !map.has(info.id)) {
        map.set(info.id, info);
      }
    });
    return Array.from(map.values());
  }, [song, songArtistId, presentMembers, use3RachaPersonas]);

  const isJapanese = useMemo(() => isJapaneseSong(song), [song]);
  const isChinese = useMemo(
    () =>
      song.category === 'chinese' ||
      song.albumId === 'nmixx-feifei' ||
      song.id === 'nmixx-feifei' ||
      song.id === 'nmixx-feifei-inst',
    [song]
  );
  const isSpanish = useMemo(
    () =>
      song.category === 'spanish' ||
      song.albumId === 'nmixx-sonar-es' ||
      song.id === 'nmixx-sonar-es',
    [song]
  );
  const featHeaderSuffix = useMemo(
    () => getFeaturedHeaderSuffix({ ...song, artistId: songArtistId }),
    [song, songArtistId]
  );

  const activeTopHeader = useMemo(
    () =>
      getLocalizedTopHeader({
        tab: activeTab,
        songTitle: song.titleEn,
        featSuffix: featHeaderSuffix,
        isJapanese,
        isChinese,
        isSpanish,
        unit: song.unit,
        artistId: songArtistId,
        albumTitle: song.albumTitle,
      }),
    [
      activeTab,
      song.titleEn,
      featHeaderSuffix,
      isJapanese,
      isChinese,
      isSpanish,
      song.unit,
      songArtistId,
      song.albumTitle,
    ]
  );

  const activeLangInfo = useMemo(() => getLanguageInfo(activeTab), [activeTab]);

  const lineDistribution = useMemo(
    () => computeLineDistribution(song.sections),
    [song.sections]
  );

  const handleOpenEdit = () => {
    if (!canEdit) return;
    if (!userProfile) {
      onSignIn();
      return;
    }
    setDraftSections(song.sections);
    setShowEditPanel(true);
    setErrorMsg(null);
    setFeedback(null);
  };

  const handleCancelEdit = () => {
    setShowEditPanel(false);
    setDraftSections(song.sections);
    setEditSummary('');
    setErrorMsg(null);
  };

  const handleSubmitEdit = async () => {
    if (!userProfile) {
      onSignIn();
      return;
    }
    setErrorMsg(null);
    setFeedback(null);
    if (!isStaff && !editSummary.trim()) {
      setErrorMsg('Please include a short note explaining your edit.');
      return;
    }
    setSubmitting(true);
    try {
      if (isStaff) {
        await onDirectSave(song, draftSections, song.credits);
        setFeedback('Saved directly to live lyrics.');
      } else {
        await onProposeEdit({
          song,
          summary: editSummary.trim(),
          proposedSections: draftSections,
          proposedCredits: song.credits,
        });
        setFeedback('Edit submitted to the moderation queue (+120 XP once approved).');
        setEditSummary('');
      }
      setShowEditPanel(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save edit.');
    } finally {
      setSubmitting(false);
    }
  };

  const albumLinks = useMemo(() => {
    const ids = Array.from(
      new Set([song.albumId, ...(song.albumIds || [])].filter(Boolean))
    );
    return ids.map((id) => {
      const album = getAlbumById(id);
      return { id, title: album ? album.title : id === song.albumId ? song.albumTitle : id };
    });
  }, [song.albumId, song.albumIds, song.albumTitle]);

  const isMisamo =
    song.albumTitle.toLowerCase().includes('misamo') ||
    (song.unit || '').trim().toLowerCase() === 'misamo';

  const artistSubtitle = isMisamo
    ? 'MISAMO (TWICE)'
    : songArtistId === '3racha'
    ? song.unit && song.unit !== '3RACHA'
      ? `3RACHA · ${song.unit}`
      : '3RACHA (Stray Kids)'
    : songArtistId === 'twice'
    ? song.unit
      ? `TWICE (${song.unit})`
      : 'TWICE'
    : songArtistId === 'itzy'
    ? song.unit
      ? `ITZY (${song.unit})`
      : 'ITZY'
    : songArtistId === 'nmixx'
    ? song.unit
      ? `NMIXX (${song.unit})`
      : isNmixxOt7
      ? 'NMIXX (OT7)'
      : 'NMIXX'
    : song.unit
    ? `Stray Kids (${song.unit})`
    : 'Stray Kids';

  const spotifyQuery = `${
    isMisamo
      ? 'MISAMO'
      : songArtistId === 'twice'
      ? 'TWICE'
      : songArtistId === 'itzy'
      ? 'ITZY'
      : songArtistId === 'nmixx'
      ? 'NMIXX'
      : songArtistId === '3racha'
      ? '3RACHA'
      : 'Stray Kids'
  } ${song.titleEn}`;

  return (
    <div className="min-h-screen bg-[#0B0B0D]">
      {/* === GENIUS-STYLE DARK HERO BANNER === */}
      <div className="bg-[#1B1E23] border-b border-white/10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-8">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors mb-5 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Discography
          </button>

          <div className="flex flex-col sm:flex-row gap-6 sm:gap-8 items-start sm:items-end">
            {/* Large Square Album Art */}
            <div className="shrink-0 sm:-mb-12 z-10 shadow-2xl shadow-black/60 rounded-xl">
              <AlbumCover
                albumId={song.albumId}
                albumTitle={song.albumTitle}
                coverImage={song.coverImage}
                year={song.year}
                size="xl"
              />
            </div>

            {/* Song Identity & Unboxed Metadata */}
            <div className="min-w-0 flex-1 pb-1">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[0.98] text-white [text-wrap:balance]">
                {song.titleEn}
              </h1>

              {song.titleKr && (
                <p className="mt-1 text-lg sm:text-xl font-medium text-zinc-300">
                  {song.titleKr}
                </p>
              )}

              <p className="mt-1.5 text-base font-medium text-white underline underline-offset-4 decoration-white/40">
                {artistSubtitle}
              </p>

              {/* Album Track Link(s) supporting tracks that appear on multiple releases */}
              <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-zinc-400">
                    {albumLinks.length > 1
                      ? 'Appears on'
                      : song.trackNumber
                      ? `Track ${song.trackNumber} on`
                      : 'Featured on'}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {albumLinks.map((al) => (
                      <button
                        key={al.id}
                        type="button"
                        onClick={() => onSelectAlbum?.(al.id)}
                        className="inline-flex items-center rounded-md border border-white/20 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white hover:border-[#FF7A00]/60 hover:text-[#FACC15] transition-colors cursor-pointer"
                      >
                        {al.id === song.albumId ? song.albumTitle : al.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clean inline metadata strip matching Genius reference */}
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-300 font-mono-tabular">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                  {song.releaseDate}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5 text-zinc-400" />
                  {formatViews(song.viewCount)} Views
                </span>
                <span className="inline-flex items-center gap-1.5 font-sans">
                  {song.completed ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#4ADE80]" />
                      <span className="text-[#4ADE80] font-medium">Complete</span>
                    </>
                  ) : (
                    <span className="text-zinc-400">In Progress</span>
                  )}
                </span>
                {song.locked && (
                  <span className="inline-flex items-center gap-1 text-[#FF85C0] font-sans font-medium">
                    <Lock className="h-3.5 w-3.5" />
                    Locked
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* === SUB-HEADER LANGUAGE TABS STRIP === */}
      <div className="border-b border-white/10 bg-[#111216]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 sm:pl-[296px] lg:pl-[316px] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            {[
              {
                id: 'hangul',
                label: isChinese
                  ? 'Original (ZH)'
                  : isSpanish
                  ? 'Original (ES)'
                  : isJapanese
                  ? 'Original (JP)'
                  : 'Hangul / Original',
              },
              { id: 'romanization', label: 'Romanization' },
              { id: 'english', label: 'English' },
              ...extraLanguages.map((lang) => ({ id: lang, label: getLanguageTabLabel(lang) })),
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-3.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-[#22C55E] text-white'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowBot(true)}
              className="ml-1 inline-flex items-center gap-1 rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2.5 py-1 text-[11px] font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-3 w-3" />
              + Translate
            </button>
          </div>

          <div className="flex items-center gap-2 py-2">
            <button
              type="button"
              onClick={() => setShowSpotify((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                showSpotify
                  ? 'border-[#1DB954]/60 bg-[#1DB954]/20 text-[#4ADE80]'
                  : 'border-[#1DB954]/40 bg-[#1DB954]/10 text-[#4ADE80] hover:bg-[#1DB954]/20'
              }`}
            >
              <Music className="h-3.5 w-3.5" />
              {showSpotify ? 'Hide Spotify' : 'Play on Spotify'}
            </button>
          </div>
        </div>
      </div>

      {/* === MAIN 2-COLUMN GENIUS WORKSPACE === */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Feedback Banners */}
        {feedback && (
          <div className="mb-6 rounded-lg border border-[#4ADE80]/35 bg-[#4ADE80]/10 px-4 py-3 text-sm text-[#4ADE80]">
            {feedback}
          </div>
        )}
        {errorMsg && (
          <div className="mb-6 rounded-lg border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_350px] gap-8 lg:gap-10 items-start">
          {/* LEFT COLUMN — Spotify Player + Lyrics Sheet / In-Place Genius Editor */}
          <div className="min-w-0 space-y-5">
            {showSpotify && (
              <div className="rounded-xl border border-[#1DB954]/30 bg-[#121216] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4ADE80]">
                    <Music className="h-4 w-4" />
                    Spotify Track Player
                  </div>
                  <a
                    href={`https://open.spotify.com/search/${encodeURIComponent(spotifyQuery)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-zinc-400 hover:text-white underline"
                  >
                    Find track on Spotify ↗
                  </a>
                </div>

                {activeSpotifyEmbed ? (
                  <iframe
                    src={activeSpotifyEmbed}
                    width="100%"
                    height="80"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    title={`${song.titleEn} Spotify player`}
                    className="rounded-lg bg-black border-0"
                  />
                ) : (
                  <p className="text-xs text-zinc-400">
                    Paste a Spotify track link below to listen while reading the color-coded lyrics.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={spotifyDraft}
                    onChange={(e) => setSpotifyDraft(e.target.value)}
                    placeholder="https://open.spotify.com/track/..."
                    className="flex-1 min-w-[200px] rounded-md border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:border-[#1DB954] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplySpotify(false)}
                    className="rounded-full bg-[#1DB954] px-3.5 py-1.5 text-xs font-bold text-[#041E0E] hover:bg-[#23cf5f] cursor-pointer"
                  >
                    Load Player
                  </button>
                  {isStaff && onUpdateSpotifyUrl && (
                    <button
                      type="button"
                      disabled={spotifySaving}
                      onClick={() => handleApplySpotify(true)}
                      className="rounded-full border border-[#1DB954]/50 bg-[#1DB954]/15 px-3.5 py-1.5 text-xs font-semibold text-[#4ADE80] hover:bg-[#1DB954]/25 disabled:opacity-50 cursor-pointer"
                    >
                      {spotifySaving ? 'Saving...' : 'Save to Song'}
                    </button>
                  )}
                </div>
              </div>
            )}
            {showEditPanel ? (
              <div className="rounded-xl border border-white/25 bg-[#121216] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-white font-sans">
                      {`${activeTopHeader || song.titleEn} — ${isStaff ? 'Editing' : 'Propose Edit'}`}
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Paste a full song in Quick Paste mode or fine-tune individual member colors in Line-by-Line mode.
                    </p>
                  </div>
                  {isStaff && (
                    <span className="inline-flex items-center gap-1 rounded border border-[#FACC15]/40 bg-[#FACC15]/10 px-2 py-1 text-[11px] font-semibold text-[#FACC15]">
                      <Shield className="h-3.5 w-3.5" />
                      Direct Save
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  value={editSummary}
                  onChange={(e) => setEditSummary(e.target.value)}
                  placeholder={
                    isStaff
                      ? 'Optional edit summary (e.g., "Updated full chorus & member splits")'
                      : 'Required summary (e.g., "Fixed Felix/Changbin split in Chorus 1")'
                  }
                  className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#22C55E] focus:outline-none"
                />

                <LyricEditor
                  sections={draftSections}
                  onChange={setDraftSections}
                  defaultTab={activeTab}
                  songTitle={song.titleEn}
                  artistId={songArtistId}
                  song={song}
                  use3RachaPersonas={use3RachaPersonas}
                />

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/10">
                  <button
                    onClick={handleSubmitEdit}
                    disabled={submitting}
                    className="rounded-full bg-[#22C55E] px-6 py-2.5 text-sm font-bold text-[#052E16] hover:bg-[#16A34A] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {submitting
                      ? 'Saving...'
                      : isStaff
                      ? 'Save Live Lyrics'
                      : 'Submit Proposal (+120 XP)'}
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              /* Read Mode — Localized Lyric Sheet */
              <div
                className={`rounded-xl border border-white/15 bg-[#101115] px-5 sm:px-8 py-7 sm:py-8 ${
                  colorCodingEnabled ? 'color-coding-on' : ''
                }`}
              >
                {/* Dynamic Localized Top Song Header — omitted completely for English */}
                {activeTopHeader && (
                  <p
                    dir={activeLangInfo?.dir || 'ltr'}
                    className="text-[15px] sm:text-base font-medium text-zinc-300 mb-6"
                  >
                    {activeTopHeader}
                  </p>
                )}

                <div className="space-y-7">
                  {song.sections.map((section) => {
                    const localizedHeader = translateSectionHeader(section.label, activeTab);
                    return (
                      <div key={section.id} className="space-y-2">
                        <h2
                          dir={activeLangInfo?.dir || 'ltr'}
                          className="font-mono-tabular text-xs font-bold uppercase tracking-widest text-zinc-300 select-none"
                        >
                          {localizedHeader}
                        </h2>
                        <div className="space-y-1">
                          {section.lines.map((ln) => {
                            const text = getLineTextForTab(ln, activeTab);
                            const lineMembers = extractMembersFromLine(text, ln.members);
                            const isDimmed =
                              highlightedMember !== null &&
                              !lineMembers.includes(highlightedMember);
                            const memberNames = lineMembers
                              .map((id) => resolveArtistInfo(id, use3RachaPersonas).name)
                              .join(', ');

                            return (
                              <div
                                key={ln.id}
                                className={`group relative flex items-baseline justify-between gap-4 rounded px-1.5 -mx-1.5 py-0.5 hover:bg-white/[0.04] transition-all duration-150 ${
                                  isDimmed ? 'opacity-20' : 'opacity-100'
                                }`}
                              >
                                <div className="max-w-[65ch] min-w-0 flex-1">
                                  <p
                                    dir={activeLangInfo?.dir || 'ltr'}
                                    className="text-[17px] sm:text-[18px] leading-[1.68] font-medium tracking-normal"
                                  >
                                    <InlineLyricText
                                      text={text}
                                      fallbackMembers={ln.members}
                                      colorCodingEnabled={colorCodingEnabled}
                                      highlightedMember={highlightedMember}
                                      use3RachaPersonas={use3RachaPersonas}
                                    />
                                  </p>
                                </div>

                                {/* Subtle hover attribution on right edge so lyric flow stays pure */}
                                <span
                                  className="hidden sm:inline-flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-[11px] text-zinc-500 font-medium select-none"
                                  aria-hidden="true"
                                >
                                  <span className="flex items-center -space-x-1">
                                    {lineMembers.slice(0, 4).map((mId) => (
                                      <span
                                        key={mId}
                                        className="h-2 w-2 rounded-full border border-[#101115]"
                                        style={
                                          mId === 'twice-all'
                                            ? {
                                                backgroundImage: colorCodingEnabled
                                                  ? 'linear-gradient(135deg, #FF5FA2 0%, #FB923C 100%)'
                                                  : undefined,
                                                backgroundColor: colorCodingEnabled ? undefined : '#52525B',
                                              }
                                            : mId === 'nmixx-all'
                                            ? {
                                                backgroundImage: colorCodingEnabled
                                                  ? 'linear-gradient(135deg, #06B6D4 0%, #8B5CF6 100%)'
                                                  : undefined,
                                                backgroundColor: colorCodingEnabled ? undefined : '#52525B',
                                              }
                                            : {
                                                backgroundColor: colorCodingEnabled
                                                  ? resolveArtistInfo(mId, use3RachaPersonas).color || '#FFFFFF'
                                                  : '#52525B',
                                              }
                                        }
                                      />
                                    ))}
                                  </span>
                                  {memberNames}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN — Sticky Genius Sidebar */}
          <aside className="lg:sticky lg:top-20 space-y-5">
            {/* Pink/Rose Status Notice Box (exact nod to Genius reference screenshot) */}
            {(song.completed || song.locked) && (
              <div className="rounded-md border border-[#FF2E93]/75 bg-[#FF2E93]/[0.08] p-4 flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-[#FF6BB0] shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed text-[#FF9ECE]">
                  {song.locked
                    ? 'These lyrics have been locked by moderation, meaning only Moderators and Admins can edit them directly.'
                    : 'These lyrics have been marked complete. You can still propose edits or line-distribution fixes for moderation review.'}
                </p>
              </div>
            )}

            {/* Primary Green Genius Action Button + Cancel Pill */}
            <div className="flex flex-col items-start gap-2.5">
              {!showEditPanel ? (
                canEdit ? (
                  <button
                    type="button"
                    onClick={handleOpenEdit}
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#22C55E] hover:bg-[#16A34A] px-5 py-2.5 text-sm font-bold text-[#052E16] transition-colors cursor-pointer"
                  >
                    <span>{isStaff ? 'Edit Lyrics' : 'Propose Edit'}</span>
                    <span className="rounded bg-[#052E16]/15 px-1.5 py-0.5 text-[11px] font-semibold font-mono-tabular">
                      Control + L
                    </span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#FF2E93]/40 bg-[#FF2E93]/10 px-4 py-2 text-xs font-semibold text-[#FF9ECE]">
                    <Lock className="h-3.5 w-3.5" />
                    Editing Locked
                  </span>
                )
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSubmitEdit}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] hover:bg-[#16A34A] px-5 py-2.5 text-sm font-bold text-[#052E16] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {submitting
                      ? 'Saving...'
                      : isStaff
                      ? 'Save Live'
                      : 'Submit Edit'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Admin / Moderator Quick Controls */}
              {isStaff && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleLock(song)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {song.locked ? (
                      <Unlock className="h-3.5 w-3.5" />
                    ) : (
                      <Lock className="h-3.5 w-3.5" />
                    )}
                    {song.locked ? 'Unlock' : 'Lock'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleComplete(song)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      song.completed
                        ? 'border-[#4ADE80]/40 bg-[#4ADE80]/15 text-[#4ADE80]'
                        : 'border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {song.completed ? 'Complete' : 'Mark Complete'}
                  </button>
                  {isAdmin && onAdminSaveSongFull && (
                    <button
                      type="button"
                      onClick={() => setShowDetailsModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#FACC15]/40 bg-[#FACC15]/10 px-3.5 py-1.5 text-xs font-semibold text-[#FACC15] hover:bg-[#FACC15]/20 transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit All Details
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Translation Bot Toggle / Panel */}
            {showBot ? (
              <GeminiTranslatorBot
                songTitle={song.titleEn}
                sections={showEditPanel ? draftSections : song.sections}
                canDirectSave={isStaff}
                onClose={() => setShowBot(false)}
                onApplySyncedSections={(nextSections, addedLang) => {
                  setDraftSections(nextSections);
                  if (addedLang) setActiveTab(addedLang);
                  if (!isStaff && !showEditPanel && canEdit) {
                    if (!userProfile) {
                      onSignIn();
                      return;
                    }
                    setShowEditPanel(true);
                  }
                }}
                onSaveTranslationLive={async (nextSections, addedLang) => {
                  if (!isStaff) return;
                  await onDirectSave(song, nextSections, song.credits);
                  if (addedLang) setActiveTab(addedLang);
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setShowBot(true)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#38BDF8]/35 bg-[#38BDF8]/10 hover:bg-[#38BDF8]/20 px-4 py-2.5 text-xs font-semibold text-[#38BDF8] transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                Open Gemini Translation Bot
              </button>
            )}

            {/* Compact Member Color-Coding Toggle & Filter */}
            <div className="rounded-lg border border-white/10 bg-[#121216] p-4 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Member Color-Coding
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={colorCodingEnabled}
                  onClick={() => setColorCodingEnabled((v) => !v)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    colorCodingEnabled ? 'bg-[#FF7A00]' : 'bg-zinc-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                      colorCodingEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* 3RACHA Stage Persona vs Stray Kids Name Toggle */}
              {songArtistId === '3racha' && (
                <div className="flex items-center justify-between gap-2 rounded-md border border-[#FF7A00]/25 bg-[#FF7A00]/[0.06] px-2.5 py-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                    Name Mode
                  </span>
                  <div className="inline-flex rounded bg-black/40 p-0.5 text-[10px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setUse3RachaPersonas(true)}
                      className={`rounded px-2 py-1 transition-colors cursor-pointer ${
                        use3RachaPersonas
                          ? 'bg-[#FF7A00] text-[#0B0B0D]'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      CB97 / SPEARB / J.ONE
                    </button>
                    <button
                      type="button"
                      onClick={() => setUse3RachaPersonas(false)}
                      className={`rounded px-2 py-1 transition-colors cursor-pointer ${
                        !use3RachaPersonas
                          ? 'bg-white text-[#0B0B0D]'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      SKZ Names
                    </button>
                  </div>
                </div>
              )}

              <div
                className={
                  featuredArtists.length > 0
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4'
                    : ''
                }
              >
                <div className="space-y-2">
                  {(featuredArtists.length > 0 || songArtistId === 'nmixx') && (
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                      {songArtistId === 'twice'
                        ? isMisamo
                          ? 'TWICE / MISAMO'
                          : 'TWICE'
                        : songArtistId === 'itzy'
                        ? 'ITZY (OT5)'
                        : songArtistId === 'nmixx'
                        ? isNmixxOt7
                          ? 'NMIXX (2022 OT7)'
                          : 'NMIXX (OT6)'
                        : songArtistId === '3racha'
                        ? '3RACHA'
                        : 'Stray Kids'}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    {artistMembers
                      .filter((m) => !m.former || presentMembers.has(m.id))
                      .map((m) => {
                        const isPresent = presentMembers.has(m.id);
                        const isActive = highlightedMember === m.id;
                        const displayName =
                          use3RachaPersonas && m.stageName ? m.stageName : m.name;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setHighlightedMember(isActive ? null : m.id)}
                            title={`${displayName} (${m.koreanName})`}
                            className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium border transition-all cursor-pointer ${
                              isActive
                                ? 'border-white bg-white/15 text-white'
                                : isPresent
                                ? 'border-white/12 bg-white/[0.03] text-zinc-200 hover:border-white/30'
                                : 'border-white/5 bg-transparent text-zinc-600'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={
                                m.id === 'twice-all'
                                  ? {
                                      backgroundImage: colorCodingEnabled
                                        ? 'linear-gradient(135deg, #FF5FA2 0%, #FB923C 100%)'
                                        : undefined,
                                      backgroundColor: colorCodingEnabled ? undefined : '#52525B',
                                    }
                                  : m.id === 'nmixx-all'
                                  ? {
                                      backgroundImage: colorCodingEnabled
                                        ? 'linear-gradient(135deg, #06B6D4 0%, #8B5CF6 100%)'
                                        : undefined,
                                      backgroundColor: colorCodingEnabled ? undefined : '#52525B',
                                    }
                                  : {
                                      backgroundColor: colorCodingEnabled ? m.color : '#52525B',
                                      border: m.id === 'all' ? '1px solid #52525B' : undefined,
                                    }
                              }
                            />
                            {displayName}
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* Dynamic Featured Artists Section (shown next to SKZ members whenever a song includes collaborators) */}
                {featuredArtists.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-white/10 sm:pt-0 sm:border-t-0 sm:pl-3 sm:border-l lg:pt-3 lg:border-t lg:pl-0 lg:border-l-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#FACC15]">
                        Featured Artists
                      </p>
                      <span className="text-[10px] font-mono-tabular text-zinc-500">
                        {featuredArtists.length}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {featuredArtists.map((artist) => {
                        const isPresent = presentMembers.has(artist.id);
                        const isActive = highlightedMember === artist.id;
                        return (
                          <button
                            key={artist.id}
                            type="button"
                            onClick={() => setHighlightedMember(isActive ? null : artist.id)}
                            title={`${artist.label} — ${artist.color}`}
                            className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium border transition-all cursor-pointer ${
                              isActive
                                ? 'border-white bg-white/15 text-white'
                                : isPresent
                                ? 'border-white/15 bg-white/[0.04] text-zinc-100 hover:border-white/35'
                                : 'border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/30'
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{
                                backgroundColor: colorCodingEnabled ? artist.color : '#52525B',
                              }}
                            />
                            <span>{artist.name}</span>
                            {artist.group && artist.group !== 'Featured' && (
                              <span className="text-[9px] uppercase tracking-wide text-zinc-500">
                                {artist.group}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {highlightedMember && (
                <button
                  type="button"
                  onClick={() => setHighlightedMember(null)}
                  className="px-2 py-0.5 text-[11px] text-zinc-400 hover:text-white underline cursor-pointer"
                >
                  Show all vocalists
                </button>
              )}

              {/* Line Distribution Breakdown Bars */}
              {lineDistribution.length > 0 && (
                <div className="pt-3 border-t border-white/10 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Line Share
                  </p>
                  <div className="space-y-1.5">
                    {lineDistribution.slice(0, 12).map((item) => {
                      const info = resolveArtistInfo(item.memberId, use3RachaPersonas);
                      return (
                        <div key={item.memberId} className="flex items-center gap-2 text-[11px]">
                          <span className="w-20 truncate text-zinc-300 font-medium">
                            {info.name}
                          </span>
                          <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={
                                item.memberId === 'twice-all'
                                  ? {
                                      width: `${Math.max(item.pct, 3)}%`,
                                      backgroundImage: colorCodingEnabled
                                        ? 'linear-gradient(90deg, #FF5FA2 0%, #FB923C 100%)'
                                        : undefined,
                                      backgroundColor: colorCodingEnabled ? undefined : '#71717A',
                                    }
                                  : item.memberId === 'nmixx-all'
                                  ? {
                                      width: `${Math.max(item.pct, 3)}%`,
                                      backgroundImage: colorCodingEnabled
                                        ? 'linear-gradient(90deg, #06B6D4 0%, #8B5CF6 100%)'
                                        : undefined,
                                      backgroundColor: colorCodingEnabled ? undefined : '#71717A',
                                    }
                                  : {
                                      width: `${Math.max(item.pct, 3)}%`,
                                      backgroundColor: colorCodingEnabled
                                        ? info.color || '#FFFFFF'
                                        : '#71717A',
                                    }
                              }
                            />
                          </div>
                          <span className="w-8 text-right font-mono-tabular text-zinc-400">
                            {item.pct}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Fan-friendly Editing Guide */}
            <div className="rounded-lg border border-white/10 bg-[#121216] p-4 space-y-3">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-zinc-200">
                How to Edit Lyrics (Fan Guide)
              </h3>
              <ul className="space-y-2 text-xs leading-relaxed text-zinc-400 list-disc pl-4">
                <li>Type or paste out all lyrics, even repeating song parts like the chorus</li>
                <li>Lyrics should be broken down into individual lines</li>
                <li>
                  Edit, rename, add, or reorder section headers like{' '}
                  <span className="text-zinc-200 font-mono-tabular">[Intro]</span>,{' '}
                  <span className="text-zinc-200 font-mono-tabular">[Verse 1]</span>,{' '}
                  <span className="text-zinc-200 font-mono-tabular">[Pre-Chorus]</span>, and{' '}
                  <span className="text-zinc-200 font-mono-tabular">[Chorus]</span> directly on their own line
                </li>
                <li>
                  Switch a single line&apos;s color with a prefix like{' '}
                  <span className="text-zinc-200 font-mono-tabular">
                    {songArtistId === 'twice'
                      ? '[Nayeon]'
                      : songArtistId === 'itzy'
                      ? '[Yeji]'
                      : songArtistId === 'nmixx'
                      ? '[Lily]'
                      : songArtistId === '3racha'
                      ? '[CB97]'
                      : '[Han]'}
                  </span>
                  , two members like{' '}
                  <span className="text-zinc-200 font-mono-tabular">
                    {songArtistId === 'twice'
                      ? '[Sana, Jihyo]'
                      : songArtistId === 'itzy'
                      ? '[Yeji, Ryujin]'
                      : songArtistId === 'nmixx'
                      ? '[Haewon, Sullyoon]'
                      : '[Changbin, Felix]'}
                  </span>
                  , or any featured artist like{' '}
                  <span className="text-zinc-200 font-mono-tabular">
                    {songArtistId === 'twice'
                      ? '[Megan Thee Stallion]'
                      : songArtistId === 'itzy'
                      ? '[Bebe Rexha]'
                      : songArtistId === 'nmixx'
                      ? '[Kid Milli]'
                      : '[Tiger JK]'}
                  </span>{' '}
                  /{' '}
                  <span className="text-zinc-200 font-mono-tabular">
                    {songArtistId === 'nmixx' ? '[Pabllo Vittar]' : '[LiSA]'}
                  </span>
                </li>
                <li>
                  Color-code inline words or ad-libs mid-line using{' '}
                  <span className="text-zinc-200 font-mono-tabular">
                    {songArtistId === 'twice'
                      ? '[Nayeon] Feel it, [Jihyo (adlib)](oh yeah)'
                      : songArtistId === 'itzy'
                      ? '[Yeji] Not shy, [Ryujin (adlib)](not me)'
                      : songArtistId === 'nmixx'
                      ? '[Lily] NMIXX, [Haewon (adlib)](change up!)'
                      : '[Seungmin] Yeah, we [Changbin (adlib)](이것저것 다)'}
                  </span>
                </li>
                <li>
                  Use italics (<span className="text-zinc-200">&lt;i&gt;lyric&lt;/i&gt;</span>) and
                  bold (<span className="text-zinc-200">&lt;b&gt;lyric&lt;/b&gt;</span>) to
                  distinguish overlapping vocals
                </li>
                <li>If you don&apos;t understand a lyric, use [?]</li>
              </ul>
              <p className="text-[11px] leading-relaxed text-zinc-500 pt-2 border-t border-white/10">
                Tip: Press <span className="text-zinc-300 font-mono-tabular">Ctrl + L</span> to open the editor, use <span className="text-zinc-300">Quick Paste</span> to drop a full song sheet, or switch to <span className="text-zinc-300">Line-by-Line</span> to sync Hangul, Romanization, English, and extra translations with the bot.
              </p>
            </div>
          </aside>
        </div>

      </div>

      {showDetailsModal && onAdminSaveSongFull && (
        <AdminSongModal
          song={song}
          onClose={() => setShowDetailsModal(false)}
          onSave={async (payload) => {
            await onAdminSaveSongFull(payload);
            setFeedback('All song details saved live.');
          }}
        />
      )}
    </div>
  );
}
