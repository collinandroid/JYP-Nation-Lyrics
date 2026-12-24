import { CheckCircle2, Eye, Lock, Pencil, Search } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  ALBUMS,
  getAlbumById,
  resolveSongArtistId,
  songBelongsToArtist,
} from '../data/discography';
import { DEFAULT_SITE_CONFIG, ERA_COVERS, formatViews } from '../lib/constants';
import { isJapaneseSong } from '../lib/languages';
import type { Album, ArtistId, SiteConfig, Song, UserProfile } from '../types';
import { AlbumCover } from './AlbumCover';
import { LeaderboardSection } from './LeaderboardSection';

type ArtistFilter = 'all' | ArtistId;
type TwiceSubTab = 'all' | 'korean' | 'japanese' | 'english' | 'misamo' | 'solo';
type SkzSubTab = 'all' | 'korean' | 'japanese' | 'english' | '3racha' | 'solo';
type ItzySubTab = 'all' | 'korean' | 'japanese' | 'english' | 'collab-ost' | 'solo';
type ItzySoloFilter = 'all' | 'yeji' | 'lia' | 'ryujin' | 'chaeryeong' | 'yuna';
type NmixxSubTab = 'all' | 'korean' | 'japanese' | 'global' | 'collab-ost' | 'unit';

interface HomeViewProps {
  songs: Song[];
  onSelectSong: (song: Song) => void;
  onOpenSubmit: () => void;
  leaderboard: UserProfile[];
  leaderboardLoading: boolean;
  currentUid?: string;
  siteConfig?: SiteConfig;
  isAdmin?: boolean;
  onEditSiteContent?: () => void;
  selectedAlbumId?: string;
  onSelectAlbum?: (albumId: string) => void;
  artistFilter?: ArtistFilter;
  onSelectArtist?: (artist: ArtistFilter) => void;
}

const YEAR_FILTERS = [
  'all',
  2026,
  2025,
  2024,
  2023,
  2022,
  2021,
  2020,
  2019,
  2018,
  2017,
  2016,
  2015,
] as const;

const ARTIST_TABS: Array<{ id: ArtistFilter; label: string; badge?: string; accent: string }> = [
  { id: 'all', label: 'All Artists', accent: '#FF7A00' },
  { id: 'stray-kids', label: 'Stray Kids', accent: '#FF7A00' },
  { id: '3racha', label: '3RACHA', badge: 'Subunit', accent: '#FF2E93' },
  { id: 'twice', label: 'TWICE', badge: 'OT9 · MISAMO', accent: '#FF5FA2' },
  { id: 'itzy', label: 'ITZY', badge: 'OT5', accent: '#F43F5E' },
  { id: 'nmixx', label: 'NMIXX', badge: 'OT6 · OT7', accent: '#06B6D4' },
];

const TWICE_SUB_TABS: Array<{ id: TwiceSubTab; label: string }> = [
  { id: 'all', label: 'All Releases' },
  { id: 'korean', label: 'Korean' },
  { id: 'japanese', label: 'Japanese' },
  { id: 'english', label: 'English / Global' },
  { id: 'misamo', label: 'Subunits (MISAMO)' },
  { id: 'solo', label: 'Solo Releases (Nayeon, Jihyo, Tzuyu, Chaeyoung, TEN Solo Tracks)' },
];

const SKZ_SUB_TABS: Array<{ id: SkzSubTab; label: string }> = [
  { id: 'all', label: 'All Releases' },
  { id: 'korean', label: 'Korean' },
  { id: 'japanese', label: 'Japanese' },
  { id: 'english', label: 'English / Collabs' },
  { id: '3racha', label: '3RACHA Subunit' },
  { id: 'solo', label: 'Solos & Units' },
];

const ITZY_SUB_TABS: Array<{ id: ItzySubTab; label: string }> = [
  { id: 'all', label: 'All Releases' },
  { id: 'korean', label: 'Korean' },
  { id: 'japanese', label: 'Japanese' },
  { id: 'english', label: 'English & Global' },
  { id: 'collab-ost', label: 'Collaborations & OSTs' },
  { id: 'solo', label: 'Solo Releases (Yeji, Lia, Ryujin, Chaeryeong, Yuna)' },
];

const ITZY_SOLO_MEMBERS: Array<{ id: ItzySoloFilter; label: string; color?: string }> = [
  { id: 'all', label: 'All Solos' },
  { id: 'yeji', label: 'Yeji', color: '#F43F5E' },
  { id: 'lia', label: 'Lia', color: '#A855F7' },
  { id: 'ryujin', label: 'Ryujin', color: '#059669' },
  { id: 'chaeryeong', label: 'Chaeryeong', color: '#FB7185' },
  { id: 'yuna', label: 'Yuna', color: '#EA580C' },
];

const NMIXX_SUB_TABS: Array<{ id: NmixxSubTab; label: string }> = [
  { id: 'all', label: 'All Releases' },
  { id: 'korean', label: 'Korean' },
  { id: 'japanese', label: 'Japanese' },
  { id: 'global', label: 'Global (Chinese / Spanish / English)' },
  { id: 'collab-ost', label: 'Collaborations & OSTs' },
  { id: 'unit', label: 'Unit Releases' },
];

function isSkzSoloOrUnit(song: Song): boolean {
  if (!song.unit) return false;
  return song.unit.trim().length > 0;
}

export function HomeView({
  songs,
  onSelectSong,
  onOpenSubmit,
  leaderboard,
  leaderboardLoading,
  currentUid,
  siteConfig = DEFAULT_SITE_CONFIG,
  isAdmin = false,
  onEditSiteContent,
  selectedAlbumId: controlledAlbumId,
  onSelectAlbum,
  artistFilter: controlledArtistFilter,
  onSelectArtist,
}: HomeViewProps) {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);

  const [internalArtistFilter, setInternalArtistFilter] = useState<ArtistFilter>('all');
  const artistFilter = controlledArtistFilter ?? internalArtistFilter;
  const setArtistFilter = (next: ArtistFilter) => {
    if (onSelectArtist) onSelectArtist(next);
    else setInternalArtistFilter(next);
  };

  const [internalAlbumId, setInternalAlbumId] = useState<string>('all');
  const selectedAlbumId = controlledAlbumId ?? internalAlbumId;
  const setSelectedAlbumId = (next: string) => {
    if (onSelectAlbum) onSelectAlbum(next);
    else setInternalAlbumId(next);
  };

  const [twiceTab, setTwiceTab] = useState<TwiceSubTab>('all');
  const [skzTab, setSkzTab] = useState<SkzSubTab>('all');
  const [itzyTab, setItzyTab] = useState<ItzySubTab>('all');
  const [itzySoloFilter, setItzySoloFilter] = useState<ItzySoloFilter>('all');
  const [nmixxTab, setNmixxTab] = useState<NmixxSubTab>('all');
  const [yearFilter, setYearFilter] = useState<'all' | number>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'featured' | 'complete' | 'needs'>('all');
  const [showAllAlbums, setShowAllAlbums] = useState(false);
  const [trackLimit, setTrackLimit] = useState(48);

  useEffect(() => {
    setTrackLimit(48);
  }, [
    deferredSearch,
    selectedAlbumId,
    yearFilter,
    statusFilter,
    artistFilter,
    twiceTab,
    skzTab,
    itzyTab,
    itzySoloFilter,
    nmixxTab,
  ]);

  // Songs matching currently selected Artist + Subcategory Tab
  const artistScopedSongs = useMemo(() => {
    return songs.filter((song) => {
      if (!songBelongsToArtist(song, artistFilter)) return false;

      if (artistFilter === 'twice' && twiceTab !== 'all') {
        const album = getAlbumById(song.albumId);
        const cat =
          song.category ||
          album?.category ||
          (album?.japanese ? 'japanese' : album?.english ? 'english' : 'korean');
        if (twiceTab === 'korean') return cat === 'korean' || song.albumId === 'tw-ten-story';
        if (twiceTab === 'japanese') return cat === 'japanese';
        if (twiceTab === 'english') return cat === 'english';
        if (twiceTab === 'misamo') return cat === 'misamo';
        if (twiceTab === 'solo') return cat === 'solo';
      }

      if (artistFilter === 'stray-kids' && skzTab !== 'all') {
        const album = getAlbumById(song.albumId);
        if (skzTab === 'korean') {
          return (
            !isJapaneseSong(song) &&
            !album?.english &&
            song.category !== 'english' &&
            resolveSongArtistId(song) === 'stray-kids'
          );
        }
        if (skzTab === 'japanese') return isJapaneseSong(song) || song.category === 'japanese';
        if (skzTab === 'english') {
          return (
            Boolean(album?.english) ||
            song.category === 'english' ||
            song.albumId === 'like-magic' ||
            song.albumId === 'all-my-life-remix'
          );
        }
        if (skzTab === '3racha') return songBelongsToArtist(song, '3racha');
        if (skzTab === 'solo') return isSkzSoloOrUnit(song);
      }

      if (artistFilter === 'itzy' && itzyTab !== 'all') {
        const album = getAlbumById(song.albumId);
        const cat =
          song.category ||
          album?.category ||
          (album?.japanese ? 'japanese' : album?.english ? 'english' : 'korean');
        if (itzyTab === 'korean') return cat === 'korean' || song.albumId === 'itzy-gold';
        if (itzyTab === 'japanese') return cat === 'japanese' || Boolean(album?.japanese);
        if (itzyTab === 'english') return cat === 'english';
        if (itzyTab === 'collab-ost') {
          return (
            cat === 'collab' ||
            cat === 'ost' ||
            song.id === 'like-magic' ||
            song.id === 'itzy-vay' ||
            song.id === 'itzy-ting-ting-ting'
          );
        }
        if (itzyTab === 'solo') {
          if (cat !== 'solo') return false;
          if (itzySoloFilter === 'all') return true;
          const unitLow = (song.unit || '').toLowerCase();
          const albumSolo = (album?.soloMember || '').toLowerCase();
          return unitLow.includes(itzySoloFilter) || albumSolo === itzySoloFilter;
        }
      }

      if (artistFilter === 'nmixx' && nmixxTab !== 'all') {
        const album = getAlbumById(song.albumId);
        const cat =
          song.category ||
          album?.category ||
          (album?.japanese ? 'japanese' : album?.english ? 'english' : 'korean');
        if (nmixxTab === 'korean') return cat === 'korean';
        if (nmixxTab === 'japanese') return cat === 'japanese' || Boolean(album?.japanese);
        if (nmixxTab === 'global') {
          return (
            cat === 'chinese' ||
            cat === 'spanish' ||
            cat === 'english' ||
            Boolean(album?.english)
          );
        }
        if (nmixxTab === 'collab-ost') {
          return (
            cat === 'collab' ||
            cat === 'ost' ||
            song.id === 'like-magic' ||
            song.id === '12345-han' ||
            song.id === 'nmixx-sickuhh'
          );
        }
        if (nmixxTab === 'unit') {
          return cat === 'unit' || song.id === '12345-han';
        }
      }

      return true;
    });
  }, [songs, artistFilter, twiceTab, skzTab, itzyTab, itzySoloFilter, nmixxTab]);

  // Albums matching Artist + Subcategory Tab + Year Filter
  const scopedAlbums: Album[] = useMemo(() => {
    return ALBUMS.slice()
      .reverse()
      .filter((a) => {
        if (yearFilter !== 'all' && a.year !== yearFilter) return false;

        if (artistFilter === 'twice') {
          if (a.artistId !== 'twice') return false;
          if (twiceTab === 'korean') return a.category === 'korean';
          if (twiceTab === 'japanese') return a.category === 'japanese' && a.subunit !== 'MISAMO';
          if (twiceTab === 'english') {
            return (
              a.category === 'english' ||
              a.id === 'tw-strategy' ||
              a.id === 'tw-ready-to-be' ||
              a.id === 'tw-formula-of-love' ||
              a.id === 'tw-this-is-for-deluxe'
            );
          }
          if (twiceTab === 'misamo') return a.category === 'misamo' || a.subunit === 'MISAMO';
          if (twiceTab === 'solo') return a.category === 'solo' || a.id === 'tw-ten-story';
          return true;
        }

        if (artistFilter === '3racha') {
          return a.artistId === '3racha';
        }

        if (artistFilter === 'stray-kids') {
          if (skzTab === '3racha') return a.artistId === '3racha';
          if (a.artistId !== 'stray-kids') return false;
          if (skzTab === 'korean') return !a.japanese && !a.english;
          if (skzTab === 'japanese') return Boolean(a.japanese);
          if (skzTab === 'english') {
            return Boolean(a.english) || a.id === 'like-magic' || a.id === 'all-my-life-remix';
          }
          if (skzTab === 'solo') {
            return songs.some(
              (s) => isSkzSoloOrUnit(s) && (s.albumId === a.id || s.albumIds?.includes(a.id))
            );
          }
          return true;
        }

        if (artistFilter === 'itzy') {
          const isCrossRelease = a.id === 'like-magic';
          if (a.artistId !== 'itzy' && !isCrossRelease) return false;
          if (itzyTab === 'korean') return a.artistId === 'itzy' && a.category === 'korean';
          if (itzyTab === 'japanese') {
            return a.artistId === 'itzy' && (a.category === 'japanese' || Boolean(a.japanese));
          }
          if (itzyTab === 'english') {
            return (
              a.artistId === 'itzy' &&
              (a.category === 'english' ||
                a.id === 'itzy-trust-me-midzy' ||
                a.id === 'itzy-crazy-in-love' ||
                a.id === 'itzy-checkmate' ||
                a.id === 'itzy-yeji-air')
            );
          }
          if (itzyTab === 'collab-ost') {
            return (
              a.category === 'collab' ||
              a.category === 'ost' ||
              a.id === 'like-magic' ||
              a.id === 'itzy-gold' ||
              a.id === 'itzy-itz-me'
            );
          }
          if (itzyTab === 'solo') {
            const soloAlbum =
              a.category === 'solo' || a.id === 'itzy-born-to-be' || a.id === 'itzy-motto';
            if (!soloAlbum) return false;
            if (itzySoloFilter === 'all') return true;
            return (
              (a.soloMember || '').toLowerCase() === itzySoloFilter ||
              a.id === 'itzy-born-to-be' ||
              a.id === 'itzy-motto'
            );
          }
          return true;
        }

        if (artistFilter === 'nmixx') {
          const isCrossRelease = a.id === 'like-magic' || a.id === 'hop';
          if (a.artistId !== 'nmixx' && !isCrossRelease) return false;
          if (nmixxTab === 'korean') return a.artistId === 'nmixx' && a.category === 'korean';
          if (nmixxTab === 'japanese') {
            return a.artistId === 'nmixx' && (a.category === 'japanese' || Boolean(a.japanese));
          }
          if (nmixxTab === 'global') {
            return (
              a.artistId === 'nmixx' &&
              (a.category === 'chinese' ||
                a.category === 'spanish' ||
                Boolean(a.english) ||
                a.id === 'nmixx-blue-valentine')
            );
          }
          if (nmixxTab === 'collab-ost') {
            return (
              a.category === 'collab' ||
              a.category === 'ost' ||
              a.id === 'like-magic' ||
              a.id === 'hop' ||
              a.id === 'nmixx-fe3o4-stick-out'
            );
          }
          if (nmixxTab === 'unit') {
            return a.id === 'nmixx-strange-muse' || a.id === 'hop';
          }
          return a.artistId === 'nmixx' || a.id === 'like-magic';
        }

        return true;
      });
  }, [artistFilter, twiceTab, skzTab, itzyTab, itzySoloFilter, nmixxTab, yearFilter, songs]);

  const visibleAlbums: Album[] = useMemo(
    () => (showAllAlbums ? scopedAlbums : scopedAlbums.slice(0, 12)),
    [scopedAlbums, showAllAlbums]
  );

  const albumTrackCounts = useMemo(() => {
    const map = new Map<string, number>();
    songs.forEach((song) => {
      const ids = new Set([song.albumId, ...(song.albumIds || [])]);
      ids.forEach((id) => map.set(id, (map.get(id) || 0) + 1));
    });
    return map;
  }, [songs]);

  const filteredSongs = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return artistScopedSongs.filter((song) => {
      if (
        selectedAlbumId !== 'all' &&
        song.albumId !== selectedAlbumId &&
        !song.albumIds?.includes(selectedAlbumId)
      ) {
        return false;
      }
      if (yearFilter !== 'all' && song.year !== yearFilter) return false;
      if (statusFilter === 'featured' && !song.hasFullLyrics) return false;
      if (statusFilter === 'complete' && !song.completed) return false;
      if (statusFilter === 'needs' && song.completed) return false;
      if (!q) return true;
      return (
        song.titleEn.toLowerCase().includes(q) ||
        (song.titleKr && song.titleKr.toLowerCase().includes(q)) ||
        song.albumTitle.toLowerCase().includes(q) ||
        (song.unit && song.unit.toLowerCase().includes(q))
      );
    });
  }, [artistScopedSongs, deferredSearch, selectedAlbumId, yearFilter, statusFilter]);

  const displayedSongs = useMemo(
    () => filteredSongs.slice(0, trackLimit),
    [filteredSongs, trackLimit]
  );

  const featuredSong = useMemo(() => {
    if (artistFilter === 'twice') {
      return (
        songs.find((s) => s.id === 'tw-feel-special') ||
        artistScopedSongs[0] ||
        songs[0]
      );
    }
    if (artistFilter === 'itzy') {
      return (
        songs.find((s) => s.id === 'itzy-wannabe') ||
        songs.find((s) => s.id === 'itzy-dalla-dalla') ||
        artistScopedSongs[0] ||
        songs[0]
      );
    }
    if (artistFilter === 'nmixx') {
      return (
        songs.find((s) => s.id === 'nmixx-dash') ||
        songs.find((s) => s.id === 'nmixx-oo') ||
        artistScopedSongs[0] ||
        songs[0]
      );
    }
    if (artistFilter === '3racha') {
      return (
        songs.find((s) => s.id === 'r3-matryoshka') ||
        artistScopedSongs[0] ||
        songs[0]
      );
    }
    return (
      songs.find((s) => s.id === siteConfig.featuredSongId) ||
      songs.find((s) => s.id === 'gods-menu') ||
      songs[0]
    );
  }, [songs, artistScopedSongs, artistFilter, siteConfig.featuredSongId]);

  const totalCompleted = useMemo(
    () => artistScopedSongs.filter((s) => s.completed).length,
    [artistScopedSongs]
  );

  const activeAccent =
    artistFilter === 'twice'
      ? '#FF5FA2'
      : artistFilter === 'itzy'
      ? '#F43F5E'
      : artistFilter === 'nmixx'
      ? '#06B6D4'
      : artistFilter === '3racha'
      ? '#FF2E93'
      : '#FF7A00';

  const artistCountSummary = useMemo(() => {
    const skzTotal = songs.filter((s) => songBelongsToArtist(s, 'stray-kids')).length;
    const r3Total = songs.filter((s) => songBelongsToArtist(s, '3racha')).length;
    const twTotal = songs.filter((s) => songBelongsToArtist(s, 'twice')).length;
    const itzyTotal = songs.filter((s) => songBelongsToArtist(s, 'itzy')).length;
    const nmixxTotal = songs.filter((s) => songBelongsToArtist(s, 'nmixx')).length;
    return { skzTotal, r3Total, twTotal, itzyTotal, nmixxTotal };
  }, [songs]);

  return (
    <div>
      {/* Editorial Full-Width Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <img
            src={ERA_COVERS.heroStage}
            alt="Concert stage architecture"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 hero-stage-scrim" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <p
                className="text-xs font-medium tracking-[0.2em] uppercase"
                style={{ color: activeAccent }}
              >
                {artistFilter === 'twice'
                  ? 'TWICE · OT9 · MISAMO · SOLOS · 2015 – 2026'
                  : artistFilter === 'itzy'
                  ? 'ITZY · OT5 · KOREAN · JAPANESE · SOLOS · 2019 – 2026'
                  : artistFilter === 'nmixx'
                  ? 'NMIXX · MIXX POP · OT7 (2022) & OT6 (2023–2026)'
                  : artistFilter === '3racha'
                  ? '3RACHA · CB97 · SPEARB · J.ONE · 2017 – 2026'
                  : artistFilter === 'stray-kids'
                  ? 'STRAY KIDS · 8 MEMBERS · WOOJIN · 2017 – 2026'
                  : siteConfig.heroKicker || DEFAULT_SITE_CONFIG.heroKicker}
              </p>
              {isAdmin && onEditSiteContent && (
                <button
                  type="button"
                  onClick={onEditSiteContent}
                  className="inline-flex items-center gap-1 rounded-full border border-[#FACC15]/40 bg-[#FACC15]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FACC15] hover:bg-[#FACC15]/20 transition-colors cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  Edit Site Content
                </button>
              )}
            </div>

            <h1 className="mt-3 font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.95] text-white [text-wrap:balance]">
              {artistFilter === 'twice'
                ? 'TWICE Complete Lyric Archive'
                : artistFilter === 'itzy'
                ? 'ITZY Complete Lyric Archive'
                : artistFilter === 'nmixx'
                ? 'NMIXX Complete Lyric Archive'
                : artistFilter === '3racha'
                ? '3RACHA Subunit Catalog'
                : artistFilter === 'stray-kids'
                ? 'Stray Kids Complete Lyric Archive'
                : siteConfig.heroTitle || DEFAULT_SITE_CONFIG.heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base text-zinc-300 leading-relaxed">
              {artistFilter === 'twice'
                ? 'Every Korean, Japanese, and English TWICE release, MISAMO subunit, and member solo color-coded with official OT9 member colors.'
                : artistFilter === 'itzy'
                ? 'Explore every ITZY Korean, Japanese, English, OST, collaboration, and solo track (Yeji, Lia, Ryujin, Chaeryeong, Yuna) color-coded in high contrast.'
                : artistFilter === 'nmixx'
                ? 'Full NMIXX discography with automatic era-aware OT7 (2022) and OT6 (2023–2026) member lineups, Japanese & Chinese/Spanish tracks, and Strange Muse units.'
                : artistFilter === '3racha'
                ? 'Explore J:/2017/mixtape, 3Days, Horizon, and official 3RACHA tracks with toggleable CB97 / SPEARB / J.ONE and Stray Kids stage tags.'
                : artistFilter === 'stray-kids'
                ? 'Every Korean, Japanese, English, SKZ-RECORD, SKZ-PLAYER, and solo Stray Kids track color-coded with official OT8 + Woojin colors and dual/ad-lib splits.'
                : siteConfig.heroSubtitle || DEFAULT_SITE_CONFIG.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {featuredSong && (
                <button
                  onClick={() => onSelectSong(featuredSong)}
                  className="rounded-md px-5 py-2.5 text-sm font-semibold text-[#0B0B0D] transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
                  style={{ backgroundColor: activeAccent }}
                >
                  Open{' '}
                  {featuredSong.titleKr
                    ? `${featuredSong.titleKr} (${featuredSong.titleEn})`
                    : featuredSong.titleEn}
                </button>
              )}
              <button
                onClick={onOpenSubmit}
                className="rounded-md border border-white/25 bg-black/40 backdrop-blur-sm px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Submit a Song
              </button>
            </div>
          </div>

          {/* Quiet Inline Archive Metrics */}
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-300 font-mono-tabular">
            <span>{scopedAlbums.length} Releases</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span>{artistScopedSongs.length} Tracks Indexed</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span>{totalCompleted} Marked Complete</span>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span>
              {artistFilter === 'twice'
                ? 'OT9 Official Colors + MISAMO + Solos'
                : artistFilter === 'itzy'
                ? 'OT5 Official Colors + Collabs + Solos'
                : artistFilter === 'nmixx'
                ? 'Era-Aware OT7/OT6 Legend · Global Releases'
                : artistFilter === '3racha'
                ? 'CB97 · SPEARB · J.ONE Personas'
                : '160+ Languages · Dual & Ad-Lib Coloring'}
            </span>
          </div>
        </div>
      </section>

      {/* Multi-Artist Switcher & Sub-Tabs Bar */}
      <section className="border-b border-white/10 bg-[#101115]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {ARTIST_TABS.map((tab) => {
                const active = artistFilter === tab.id;
                const count =
                  tab.id === 'all'
                    ? songs.length
                    : tab.id === 'twice'
                    ? artistCountSummary.twTotal
                    : tab.id === 'itzy'
                    ? artistCountSummary.itzyTotal
                    : tab.id === 'nmixx'
                    ? artistCountSummary.nmixxTotal
                    : tab.id === '3racha'
                    ? artistCountSummary.r3Total
                    : artistCountSummary.skzTotal;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setArtistFilter(tab.id);
                      setSelectedAlbumId('all');
                      setYearFilter('all');
                      setTwiceTab('all');
                      setSkzTab('all');
                      setItzyTab('all');
                      setItzySoloFilter('all');
                      setNmixxTab('all');
                    }}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-white/70 bg-white text-[#0B0B0D]'
                        : 'border-white/15 bg-white/[0.04] text-zinc-300 hover:border-white/35 hover:text-white'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: tab.accent }}
                    />
                    <span>{tab.label}</span>
                    {tab.badge && !active && (
                      <span className="hidden sm:inline text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                        {tab.badge}
                      </span>
                    )}
                    <span
                      className={`font-mono-tabular text-[11px] ${
                        active ? 'text-[#0B0B0D]/70' : 'text-zinc-500'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {artistFilter !== 'all' && (
              <button
                type="button"
                onClick={() => {
                  setArtistFilter('all');
                  setSelectedAlbumId('all');
                  setYearFilter('all');
                }}
                className="text-xs font-medium text-zinc-400 hover:text-white underline cursor-pointer"
              >
                View All Artists ({songs.length})
              </button>
            )}
          </div>

          {/* TWICE Sub-Tabs */}
          {artistFilter === 'twice' && (
            <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
              {TWICE_SUB_TABS.map((sub) => {
                const active = twiceTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setTwiceTab(sub.id);
                      setSelectedAlbumId('all');
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#FF5FA2] text-[#0B0B0D]'
                        : 'bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Stray Kids Sub-Tabs */}
          {artistFilter === 'stray-kids' && (
            <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
              {SKZ_SUB_TABS.map((sub) => {
                const active = skzTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setSkzTab(sub.id);
                      setSelectedAlbumId('all');
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#FF7A00] text-[#0B0B0D]'
                        : 'bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* ITZY Sub-Tabs + Solo Member Filter */}
          {artistFilter === 'itzy' && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {ITZY_SUB_TABS.map((sub) => {
                  const active = itzyTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setItzyTab(sub.id);
                        setItzySoloFilter('all');
                        setSelectedAlbumId('all');
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#F43F5E] text-[#0B0B0D]'
                          : 'bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>

              {itzyTab === 'solo' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {ITZY_SOLO_MEMBERS.map((member) => {
                    const active = itzySoloFilter === member.id;
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => {
                          setItzySoloFilter(member.id);
                          setSelectedAlbumId('all');
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-white/70 bg-white text-[#0B0B0D]'
                            : 'border-white/10 bg-black/30 text-zinc-300 hover:border-white/30'
                        }`}
                      >
                        {member.color && (
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: member.color }}
                          />
                        )}
                        {member.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* NMIXX Sub-Tabs */}
          {artistFilter === 'nmixx' && (
            <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
              {NMIXX_SUB_TABS.map((sub) => {
                const active = nmixxTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      setNmixxTab(sub.id);
                      setSelectedAlbumId('all');
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#06B6D4] text-[#0B0B0D]'
                        : 'bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Album Showcase Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white">
              {artistFilter === 'twice'
                ? 'TWICE Discography Releases'
                : artistFilter === 'itzy'
                ? 'ITZY Discography Releases'
                : artistFilter === 'nmixx'
                ? 'NMIXX Discography Releases'
                : artistFilter === '3racha'
                ? '3RACHA Releases & Mixtapes'
                : artistFilter === 'stray-kids'
                ? 'Stray Kids Discography Releases'
                : 'Discography Releases'}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Select any album to filter tracks below.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {selectedAlbumId !== 'all' && (
              <button
                onClick={() => setSelectedAlbumId('all')}
                className="text-xs font-medium hover:underline cursor-pointer"
                style={{ color: activeAccent }}
              >
                Clear album filter
              </button>
            )}
            {scopedAlbums.length > 12 && (
              <button
                onClick={() => setShowAllAlbums((v) => !v)}
                className="text-xs font-medium text-zinc-300 hover:text-white border border-white/15 rounded-md px-3 py-1.5 cursor-pointer"
              >
                {showAllAlbums ? 'Show Fewer' : `Show All ${scopedAlbums.length} Releases`}
              </button>
            )}
          </div>
        </div>

        {/* Year Filter Segmented Bar */}
        <div className="mb-6 flex items-center gap-1.5 overflow-x-auto pb-2">
          {YEAR_FILTERS.map((yr) => {
            const active = yearFilter === yr;
            return (
              <button
                key={String(yr)}
                onClick={() => {
                  setYearFilter(yr);
                  setSelectedAlbumId('all');
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 font-mono-tabular ${
                  active
                    ? 'bg-white text-[#0B0B0D]'
                    : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {yr === 'all' ? 'All Years' : yr}
              </button>
            );
          })}
        </div>

        {visibleAlbums.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#121216] py-10 text-center text-sm text-zinc-400">
            No releases found for this year and filter combination.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {visibleAlbums.map((album) => {
              const isSelected = selectedAlbumId === album.id;
              return (
                <button
                  key={album.id}
                  onClick={() => setSelectedAlbumId(isSelected ? 'all' : album.id)}
                  className={`group text-left rounded-lg p-1.5 transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-white/10'
                      : 'border-transparent hover:border-white/15 hover:bg-white/[0.03]'
                  }`}
                  style={isSelected ? { borderColor: activeAccent } : undefined}
                >
                  <AlbumCover
                    albumId={album.id}
                    albumTitle={album.title}
                    coverImage={album.coverImage}
                    year={album.year}
                    size="md"
                    className="transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                  <div className="mt-2.5 px-0.5">
                    <p className="text-sm font-semibold text-white truncate">{album.title}</p>
                    {(() => {
                      const count = albumTrackCounts.get(album.id) ?? album.trackCount;
                      return (
                        <p className="mt-0.5 text-[11px] text-zinc-400 truncate">
                          {album.year} · {count} {count === 1 ? 'track' : 'tracks'}
                        </p>
                      );
                    })()}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Track Catalog with Search & Song Cards with Album Art */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-white">
              {selectedAlbumId === 'all'
                ? 'Track Archive'
                : ALBUMS.find((a) => a.id === selectedAlbumId)?.title || 'Tracks'}
            </h2>
            <p className="mt-1 text-xs text-zinc-400 font-mono-tabular">
              Showing {filteredSongs.length} of {artistScopedSongs.length} tracks
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Box */}
            <div className="relative flex-1 sm:flex-initial">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, Hangul, member, unit..."
                className="w-full sm:w-64 rounded-md border border-white/15 bg-[#121216] pl-9 pr-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#FF7A00] focus:outline-none"
              />
            </div>

            {/* Status Filter Buttons */}
            <div className="flex items-center gap-1 rounded-md bg-white/5 p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'featured', label: 'Color-Coded' },
                  { id: 'complete', label: 'Complete' },
                  { id: 'needs', label: 'Open' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === tab.id
                      ? 'bg-white text-[#0B0B0D]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredSongs.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-base font-medium text-white">No songs match your search</p>
            <p className="mt-1 text-sm text-zinc-400">
              Try another keyword or clear your filters.
            </p>
            <button
              onClick={() => {
                setSearch('');
                setSelectedAlbumId('all');
                setYearFilter('all');
                setStatusFilter('all');
                setTwiceTab('all');
                setSkzTab('all');
                setItzyTab('all');
                setItzySoloFilter('all');
                setNmixxTab('all');
              }}
              className="mt-4 rounded-md border border-white/20 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedSongs.map((song) => {
                const songArtist = resolveSongArtistId(song);
                const artistLabel =
                  songArtist === 'twice'
                    ? 'TWICE'
                    : songArtist === 'itzy'
                    ? 'ITZY'
                    : songArtist === 'nmixx'
                    ? 'NMIXX'
                    : songArtist === '3racha'
                    ? '3RACHA'
                    : 'SKZ';
                return (
                  <button
                    key={song.id}
                    onClick={() => onSelectSong(song)}
                    className="group flex items-center gap-4 rounded-xl border border-white/[0.08] bg-[#121216] p-3 text-left transition-all hover:border-white/25 hover:bg-[#17171C] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
                  >
                    <AlbumCover
                      albumId={song.albumId}
                      albumTitle={song.albumTitle}
                      coverImage={song.coverImage}
                      year={song.year}
                      size="sm"
                      className="transition-transform duration-200 group-hover:scale-105"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-white truncate group-hover:text-[#FF7A00] transition-colors">
                          {song.titleKr ? `${song.titleKr} (${song.titleEn})` : song.titleEn}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-400 truncate">
                        {artistFilter === 'all' ? `${artistLabel} · ` : ''}
                        {song.albumTitle}
                        {song.unit ? ` · ${song.unit}` : ''}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2.5 text-[11px] text-zinc-500 font-mono-tabular">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {formatViews(song.viewCount)}
                        </span>
                        {song.completed && (
                          <span className="inline-flex items-center gap-1 text-[#4ADE80] font-sans">
                            <CheckCircle2 className="h-3 w-3" />
                            Complete
                          </span>
                        )}
                        {song.locked && (
                          <span className="inline-flex items-center gap-1 text-[#FACC15] font-sans">
                            <Lock className="h-3 w-3" />
                            Locked
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            {filteredSongs.length > displayedSongs.length && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setTrackLimit((n) => n + 48)}
                  className="rounded-md border border-white/20 bg-white/5 px-6 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Show More Tracks ({filteredSongs.length - displayedSongs.length} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Weekly Leaderboard at bottom of Home page */}
      <LeaderboardSection
        users={leaderboard}
        loading={leaderboardLoading}
        currentUid={currentUid}
      />
    </div>
  );
}
