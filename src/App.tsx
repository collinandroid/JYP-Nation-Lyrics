import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminView } from './components/AdminView';
import type { AdminSongSavePayload } from './components/AdminSongModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { LeaderboardSection } from './components/LeaderboardSection';
import { ModerationQueueView } from './components/ModerationQueueView';
import { RankPromotionModal } from './components/RankPromotionModal';
import { SongPageView } from './components/SongPageView';
import { SubmitSongView } from './components/SubmitSongView';
import { getAlbumById, INITIAL_SONGS, resolveSongArtistId } from './data/discography';
import { DEFAULT_SITE_CONFIG, detectRankPromotion, type RankPromotionEvent } from './lib/constants';
import { auth, googleProvider, testConnection } from './lib/firebase';
import {
  adminDeleteProposal,
  adminDeleteSongOverride,
  adminDeleteUser,
  adminReopenProposal,
  adminSaveSongFull,
  adminUpdateProposal,
  adminUpdateUserStats,
  approveProposal,
  awardStaffContributionXp,
  fetchAllSongOverrides,
  fetchLeaderboard,
  fetchProposals,
  fetchSiteConfig,
  incrementSongViewCount,
  rejectProposal,
  saveSiteConfig,
  setUserRole,
  type SongOverrideDoc,
  submitProposal,
  syncSignedInUser,
  updateSongFlags,
} from './services/firestoreService';
import type {
  AppView,
  ArtistId,
  EditProposal,
  LyricSection,
  ProposalStatus,
  SiteConfig,
  Song,
  SongCredits,
  UserProfile,
  UserRole,
} from './types';

function mergeSongsWithOverrides(base: Song[], overrides: SongOverrideDoc[]): Song[] {
  const overrideMap = new Map<string, SongOverrideDoc>();
  overrides.forEach((o) => overrideMap.set(o.songId, o));

  const merged = base.map((song) => {
    const ov = overrideMap.get(song.id);
    if (!ov) return song;
    overrideMap.delete(song.id);
    return {
      ...song,
      titleEn: ov.titleEn || song.titleEn,
      titleKr: ov.titleKr ?? song.titleKr,
      albumId: ov.albumId || song.albumId,
      albumIds:
        ov.albumIds && ov.albumIds.length > 0
          ? ov.albumIds
          : song.albumIds && song.albumIds.length > 0
          ? song.albumIds
          : [ov.albumId || song.albumId],
      albumTitle: ov.albumTitle || song.albumTitle,
      trackNumber: typeof ov.trackNumber === 'number' ? ov.trackNumber : song.trackNumber,
      releaseDate: ov.releaseDate || song.releaseDate,
      year: typeof ov.year === 'number' ? ov.year : song.year,
      unit: ov.unit ?? song.unit,
      coverImage: ov.coverUrl || song.coverImage,
      spotifyUrl: ov.spotifyUrl ?? song.spotifyUrl,
      credits: ov.credits
        ? {
            writers: ov.credits.writers?.length ? ov.credits.writers : song.credits.writers,
            producers: ov.credits.producers?.length ? ov.credits.producers : song.credits.producers,
            ...(ov.credits.lyricists?.length || song.credits.lyricists?.length
              ? { lyricists: ov.credits.lyricists?.length ? ov.credits.lyricists : song.credits.lyricists }
              : {}),
            ...(ov.credits.composers?.length || song.credits.composers?.length
              ? { composers: ov.credits.composers?.length ? ov.credits.composers : song.credits.composers }
              : {}),
            ...(ov.credits.arrangers?.length || song.credits.arrangers?.length
              ? { arrangers: ov.credits.arrangers?.length ? ov.credits.arrangers : song.credits.arrangers }
              : {}),
          }
        : song.credits,
      sections: ov.sections && ov.sections.length > 0 ? ov.sections : song.sections,
      hasFullLyrics: Boolean(ov.sections?.length || song.hasFullLyrics),
      hidden: Boolean(ov.hidden),
      locked: Boolean(ov.locked),
      completed: Boolean(ov.completed),
      dbViewCount: ov.viewCount || 0,
      viewCount: ov.viewCount || 0,
    };
  });

  overrideMap.forEach((ov) => {
    if (!ov.isCustom) return;
    const album = getAlbumById(ov.albumId);
    const resolvedAlbumIds = ov.albumIds && ov.albumIds.length > 0 ? ov.albumIds : [ov.albumId];
    merged.unshift({
      id: ov.songId,
      titleEn: ov.titleEn,
      titleKr: ov.titleKr,
      albumId: ov.albumId,
      albumIds: resolvedAlbumIds,
      albumTitle: ov.albumTitle,
      trackNumber: ov.trackNumber,
      releaseDate: ov.releaseDate || '2026',
      year: ov.year || album?.year || 2026,
      unit: ov.unit,
      artistId: resolveSongArtistId({ albumId: ov.albumId, albumIds: resolvedAlbumIds, unit: ov.unit }),
      category: album?.category,
      credits: ov.credits || { writers: [], producers: [] },
      sections: ov.sections || [],
      dbViewCount: ov.viewCount || 0,
      viewCount: ov.viewCount || 0,
      hidden: Boolean(ov.hidden),
      locked: Boolean(ov.locked),
      completed: Boolean(ov.completed),
      isCustom: true,
      hasFullLyrics: Boolean(ov.sections?.length),
      coverImage: ov.coverUrl || album?.coverImage,
      spotifyUrl: ov.spotifyUrl,
      submittedByName: ov.submittedByName,
      submittedByUid: ov.submittedByUid,
    });
  });

  return merged;
}

function formatReadableError(err: unknown): string {
  if (!(err instanceof Error)) return 'An unexpected error occurred.';
  try {
    const parsed = JSON.parse(err.message) as { error?: string; path?: string };
    if (parsed.error) return `${parsed.error}${parsed.path ? ` (${parsed.path})` : ''}`;
  } catch {
    // Plain error message
  }
  return err.message;
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('skz_theme_v1') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    try {
      localStorage.setItem('skz_theme_v1', theme);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedSongId, setSelectedSongId] = useState<string | null>(null);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('all');
  const [artistFilter, setArtistFilter] = useState<'all' | ArtistId>('all');

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [overrides, setOverrides] = useState<SongOverrideDoc[]>([]);
  const [leaderboard, setLeaderboard] = useState<UserProfile[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [adminInitialTab, setAdminInitialTab] = useState<'users' | 'songs' | 'queue' | 'site'>('users');

  const [proposals, setProposals] = useState<EditProposal[]>([]);
  const [proposalsLoading, setProposalsLoading] = useState(false);

  const [promotionEvent, setPromotionEvent] = useState<RankPromotionEvent | null>(null);
  const lastKnownXpRef = useRef<{ uid: string; xp: number } | null>(null);

  useEffect(() => {
    if (!userProfile) {
      lastKnownXpRef.current = null;
      return;
    }
    const uid = userProfile.uid;
    const safeXp = Math.max(0, Math.floor(userProfile.xp || 0));
    const storageKey = `skz_celebrated_xp_${uid}`;
    let baselineXp: number | null = null;

    if (lastKnownXpRef.current && lastKnownXpRef.current.uid === uid) {
      baselineXp = lastKnownXpRef.current.xp;
    } else {
      try {
        const stored = localStorage.getItem(storageKey);
        if (stored !== null) {
          const parsed = Number(stored);
          if (Number.isFinite(parsed) && parsed >= 0) {
            baselineXp = parsed;
          }
        }
      } catch {
        // Ignore storage errors
      }
    }

    if (baselineXp !== null && safeXp > baselineXp) {
      const promo = detectRankPromotion(baselineXp, safeXp);
      if (promo) {
        setPromotionEvent(promo);
      }
    }

    lastKnownXpRef.current = { uid, xp: safeXp };
    try {
      localStorage.setItem(storageKey, String(safeXp));
    } catch {
      // Ignore storage errors
    }
  }, [userProfile]);

  const isAdmin = userProfile?.role === 'admin';
  const isStaff = isAdmin || userProfile?.role === 'moderator';

  const allSongs = useMemo(
    () => mergeSongsWithOverrides(INITIAL_SONGS, overrides),
    [overrides]
  );

  const visibleSongs = useMemo(
    () => (isStaff ? allSongs : allSongs.filter((s) => !s.hidden)),
    [allSongs, isStaff]
  );

  const selectedSong = useMemo(
    () => allSongs.find((s) => s.id === selectedSongId) || null,
    [allSongs, selectedSongId]
  );

  const pendingCount = useMemo(
    () => proposals.filter((p) => p.status === 'pending').length,
    [proposals]
  );

  const loadPublicData = useCallback(async () => {
    setLeaderboardLoading(true);
    try {
      const [ovRes, lbRes, cfgRes] = await Promise.allSettled([
        fetchAllSongOverrides(),
        fetchLeaderboard(100),
        fetchSiteConfig(),
      ]);
      if (ovRes.status === 'fulfilled') setOverrides(ovRes.value);
      else console.error('Overrides fetch failed:', ovRes.reason);

      if (lbRes.status === 'fulfilled') {
        setLeaderboard(lbRes.value);
        setUserProfile((prev) => {
          if (!prev) return prev;
          const fresh = lbRes.value.find((u) => u.uid === prev.uid);
          if (!fresh) return prev;
          if (
            fresh.xp === prev.xp &&
            fresh.weeklyXp === prev.weeklyXp &&
            fresh.approvedEdits === prev.approvedEdits &&
            fresh.songsSubmitted === prev.songsSubmitted &&
            fresh.displayName === prev.displayName &&
            fresh.role === prev.role
          ) {
            return prev;
          }
          return { ...prev, ...fresh };
        });
      } else {
        console.error('Leaderboard fetch failed:', lbRes.reason);
      }

      if (cfgRes.status === 'fulfilled' && cfgRes.value) {
        const fetched = { ...cfgRes.value };
        const legacyNames = ['skz archive', 'skz-archive', 'k-pop lyric archive'];
        if (fetched.siteName && legacyNames.includes(fetched.siteName.trim().toLowerCase())) {
          fetched.siteName = DEFAULT_SITE_CONFIG.siteName;
        }
        const kickerNorm = (fetched.heroKicker || '').trim().toLowerCase();
        if (
          kickerNorm &&
          (kickerNorm.startsWith('stray kids discography') ||
            kickerNorm === 'complete discography · 2017 – 2026' ||
            kickerNorm === 'complete discography · 2017 - 2026' ||
            kickerNorm === 'stray kids · 3racha · twice · itzy · nmixx · 2015 – 2026')
        ) {
          fetched.heroKicker = DEFAULT_SITE_CONFIG.heroKicker;
        }
        const titleNorm = (fetched.heroTitle || '').trim().toLowerCase();
        if (
          titleNorm &&
          (titleNorm.includes('stray kids lyric') ||
            titleNorm.includes('color-coded by stays') ||
            titleNorm === 'every lyric, color-coded by fans')
        ) {
          fetched.heroTitle = DEFAULT_SITE_CONFIG.heroTitle;
        }
        const subNorm = (fetched.heroSubtitle || '').trim().toLowerCase();
        if (
          subNorm &&
          (subNorm.includes('browse complete stray kids') ||
            subNorm.includes('complete stray kids discography') ||
            subNorm.startsWith('browse the complete discography with hangul') ||
            subNorm.startsWith('built for every stay, once, midzy, and nswer — explore complete stray kids'))
        ) {
          fetched.heroSubtitle = DEFAULT_SITE_CONFIG.heroSubtitle;
        }
        if (
          fetched.footerText &&
          fetched.footerText.startsWith('Fan-built Stray Kids')
        ) {
          fetched.footerText = DEFAULT_SITE_CONFIG.footerText;
        }
        setSiteConfig({ ...DEFAULT_SITE_CONFIG, ...fetched });
      }
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  const loadQueue = useCallback(async (profile: UserProfile | null) => {
    if (!profile) {
      setProposals([]);
      return;
    }
    setProposalsLoading(true);
    try {
      const items = await fetchProposals(profile);
      setProposals(items);
    } catch (err) {
      console.error('Failed loading proposals:', err);
    } finally {
      setProposalsLoading(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
    loadPublicData();

    let active = true;

    void getRedirectResult(auth)
      .then((result) => {
        if (active && result?.user) {
          setFirebaseUser(result.user);
          setAuthNotice(null);
        }
      })
      .catch((err) => {
        if (!active) return;
        console.error('Redirect sign-in error:', err);
        const message = err instanceof Error ? err.message : 'Sign-in redirect failed.';
        setAuthNotice(message);
      });

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setFirebaseUser(user);
      if (user) {
        setAuthNotice(null);
        let profile: UserProfile | null = null;
        try {
          profile = await syncSignedInUser(user);
          if (!active) return;
          setUserProfile(profile);
          setLeaderboard((prev) => {
            const exists = prev.some((u) => u.uid === profile!.uid);
            return exists
              ? prev.map((u) => (u.uid === profile!.uid ? { ...u, ...profile! } : u))
              : [profile!, ...prev];
          });
        } catch (err) {
          console.error('User sync error:', err);
          if (active) {
            setAuthNotice(`Profile sync failed: ${formatReadableError(err)}`);
          }
        }
        // Only load the user's moderation queue on sign-in (public leaderboard already loaded above)
        if (profile && active) {
          await loadQueue(profile);
        }
      } else {
        setUserProfile(null);
        setProposals([]);
      }
      if (active) {
        setAuthLoading(false);
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, [loadPublicData, loadQueue]);

  const handleSignIn = async () => {
    setAuthNotice(null);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in redirect failed.';
      setAuthNotice(message);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUserProfile(null);
    setProposals([]);
    setAuthNotice(null);
    if (activeView === 'admin') setActiveView('home');
  };

  const upsertOverrideLocal = useCallback((next: SongOverrideDoc) => {
    setOverrides((prev) => {
      const idx = prev.findIndex((o) => o.songId === next.songId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = next;
        return copy;
      }
      return [...prev, next];
    });
  }, []);

  const removeOverrideLocal = useCallback((songId: string) => {
    setOverrides((prev) => prev.filter((o) => o.songId !== songId));
  }, []);

  const handleSelectSong = useCallback((song: Song) => {
    setSelectedSongId(song.id);
    setActiveView('song');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const isStaff = userProfile?.role === 'admin' || userProfile?.role === 'moderator';
    // Fire view count update in the background so opening a song feels instantaneous
    void incrementSongViewCount(song, firebaseUser, isStaff).then((nextDbCount) => {
      if (nextDbCount === null) return;
      setOverrides((prev) => {
        const idx = prev.findIndex((o) => o.songId === song.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], viewCount: nextDbCount };
          return copy;
        }
        return [
          ...prev,
          {
            songId: song.id,
            titleEn: song.titleEn,
            titleKr: song.titleKr,
            albumId: song.albumId,
            albumIds: song.albumIds,
            albumTitle: song.albumTitle,
            releaseDate: song.releaseDate,
            unit: song.unit,
            locked: song.locked,
            completed: song.completed,
            viewCount: nextDbCount,
          },
        ];
      });
    });
  }, [firebaseUser, userProfile?.role]);

  const handleProposeEdit = async (params: {
    song: Song;
    summary: string;
    proposedSections: LyricSection[];
    proposedCredits: SongCredits;
  }) => {
    if (!userProfile) return;
    await submitProposal({
      type: 'lyric_edit',
      songId: params.song.id,
      songTitle: params.song.titleEn,
      songTitleKr: params.song.titleKr,
      albumId: params.song.albumId,
      albumIds: params.song.albumIds,
      albumTitle: params.song.albumTitle,
      releaseDate: params.song.releaseDate,
      unit: params.song.unit,
      summary: params.summary,
      proposedSections: params.proposedSections,
      proposedCredits: params.proposedCredits,
      author: userProfile,
    });
    await loadQueue(userProfile);
  };

  const handleSubmitNewSong = async (params: {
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
  }) => {
    if (!userProfile) return;
    await submitProposal({
      type: 'new_song',
      songId: params.songId,
      songTitle: params.titleEn,
      songTitleKr: params.titleKr,
      albumId: params.albumId,
      albumIds: params.albumIds,
      albumTitle: params.albumTitle,
      releaseDate: params.releaseDate,
      unit: params.unit,
      summary: params.summary,
      proposedSections: params.proposedSections,
      proposedCredits: params.proposedCredits,
      author: userProfile,
    });
    await loadQueue(userProfile);
  };

  const handleApproveProposal = async (proposal: EditProposal, note: string) => {
    if (!userProfile) return;
    const baseSong = allSongs.find((s) => s.id === proposal.songId);
    const result = await approveProposal(proposal, userProfile, baseSong, note);
    upsertOverrideLocal(result.override);
    setProposals((prev) =>
      prev.map((p) =>
        p.proposalId === proposal.proposalId
          ? {
              ...p,
              status: 'approved',
              reviewerUid: userProfile.uid,
              reviewerName: userProfile.displayName,
              reviewNote: note || 'Approved by moderation team',
              xpAwarded: result.xpReward,
            }
          : p
      )
    );
    if (result.authorPatch) {
      const patch = result.authorPatch;
      setLeaderboard((prev) =>
        prev.map((u) => (u.uid === patch.uid ? { ...u, ...patch } : u))
      );
      if (userProfile.uid === patch.uid) {
        setUserProfile((prev) => (prev ? { ...prev, ...patch } : prev));
      }
    }
  };

  const handleRejectProposal = async (proposal: EditProposal, note: string) => {
    if (!userProfile) return;
    await rejectProposal(proposal, userProfile, note);
    setProposals((prev) =>
      prev.map((p) =>
        p.proposalId === proposal.proposalId
          ? {
              ...p,
              status: 'rejected',
              reviewerUid: userProfile.uid,
              reviewerName: userProfile.displayName,
              reviewNote: note || 'Needs revision',
              xpAwarded: 0,
            }
          : p
      )
    );
  };

  const handleReopenProposal = async (proposal: EditProposal) => {
    if (!userProfile) return;
    await adminReopenProposal(proposal, userProfile);
    setProposals((prev) =>
      prev.map((p) =>
        p.proposalId === proposal.proposalId
          ? {
              ...p,
              status: 'pending',
              reviewerUid: userProfile.uid,
              reviewerName: userProfile.displayName,
              reviewNote: 'Re-opened by admin',
              xpAwarded: 0,
            }
          : p
      )
    );
  };

  const handleUpdateProposal = async (
    proposalId: string,
    updates: {
      songTitle: string;
      songTitleKr?: string;
      summary: string;
      status: ProposalStatus;
      reviewNote?: string;
    }
  ) => {
    if (!userProfile) return;
    await adminUpdateProposal(proposalId, updates, userProfile);
    setProposals((prev) =>
      prev.map((p) =>
        p.proposalId === proposalId
          ? {
              ...p,
              songTitle: updates.songTitle.trim(),
              songTitleKr: (updates.songTitleKr || '').trim(),
              summary: updates.summary.trim(),
              status: updates.status,
              reviewNote: (updates.reviewNote || '').trim(),
              reviewerUid: userProfile.uid,
              reviewerName: userProfile.displayName,
            }
          : p
      )
    );
  };

  const handleDeleteProposal = async (proposal: EditProposal) => {
    await adminDeleteProposal(proposal.proposalId);
    setProposals((prev) => prev.filter((p) => p.proposalId !== proposal.proposalId));
  };

  const handleToggleLock = async (song: Song) => {
    if (!userProfile) return;
    const saved = await updateSongFlags(song, userProfile, { locked: !song.locked });
    upsertOverrideLocal(saved);
  };

  const handleToggleComplete = async (song: Song) => {
    if (!userProfile) return;
    const saved = await updateSongFlags(song, userProfile, { completed: !song.completed });
    upsertOverrideLocal(saved);
  };

  const handleUpdateSpotifyUrl = async (song: Song, spotifyUrl: string) => {
    if (!userProfile) return;
    const saved = await updateSongFlags(song, userProfile, { spotifyUrl });
    upsertOverrideLocal(saved);
  };

  const handleSetSongViewCount = async (song: Song, viewCount: number) => {
    if (!userProfile) return;
    const saved = await updateSongFlags(song, userProfile, { viewCount });
    upsertOverrideLocal(saved);
  };

  const handleDeleteSongOverride = async (song: Song) => {
    await adminDeleteSongOverride(song.id);
    if (selectedSongId === song.id && song.isCustom) {
      setSelectedSongId(null);
      setActiveView('home');
    }
    removeOverrideLocal(song.id);
  };

  const applyLocalUserPatch = useCallback(
    (uid: string, patch: Partial<UserProfile>) => {
      setLeaderboard((prev) => {
        const exists = prev.some((u) => u.uid === uid);
        if (!exists && userProfile && userProfile.uid === uid) {
          return [{ ...userProfile, ...patch }, ...prev];
        }
        return prev.map((u) => (u.uid === uid ? { ...u, ...patch } : u));
      });
      if (userProfile?.uid === uid) {
        setUserProfile((prev) => (prev ? { ...prev, ...patch } : prev));
      }
    },
    [userProfile]
  );

  const handleAdminSaveSongFull = async (payload: AdminSongSavePayload) => {
    if (!userProfile) return;
    const isCreatingNew = !allSongs.some((s) => s.id === payload.songId);
    const saved = await adminSaveSongFull(payload, userProfile);
    upsertOverrideLocal(saved);
    const patch = await awardStaffContributionXp(
      userProfile,
      isCreatingNew ? 'new_song' : 'lyric_edit'
    );
    if (patch) applyLocalUserPatch(userProfile.uid, patch);
  };

  const handleSaveSiteConfig = async (nextConfig: SiteConfig) => {
    if (!userProfile) return;
    await saveSiteConfig(nextConfig, userProfile);
    setSiteConfig(nextConfig);
  };

  const handleDirectSave = async (
    song: Song,
    sections: LyricSection[],
    credits: SongCredits
  ) => {
    if (!userProfile) return;
    const saved = await updateSongFlags(song, userProfile, { sections, credits });
    upsertOverrideLocal(saved);
    const patch = await awardStaffContributionXp(userProfile, 'lyric_edit');
    if (patch) applyLocalUserPatch(userProfile.uid, patch);
  };

  const handleChangeRole = async (target: UserProfile, role: UserRole) => {
    if (!userProfile) return;
    await setUserRole(target, role, userProfile);
    setLeaderboard((prev) =>
      prev.map((u) => (u.uid === target.uid ? { ...u, role } : u))
    );
  };

  const handleUpdateUserStats = async (
    target: UserProfile,
    updates: {
      xp: number;
      weeklyXp: number;
      approvedEdits?: number;
      songsSubmitted?: number;
      displayName?: string;
    }
  ) => {
    const patch = await adminUpdateUserStats(target, updates, userProfile);
    applyLocalUserPatch(target.uid, patch);
  };

  const handleDeleteUser = async (uid: string) => {
    await adminDeleteUser(uid);
    setLeaderboard((prev) => prev.filter((u) => u.uid !== uid));
  };

  const handleRefreshAll = useCallback(async () => {
    await Promise.allSettled([loadPublicData(), loadQueue(userProfile)]);
  }, [loadPublicData, loadQueue, userProfile]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4F5] flex flex-col">
        <Header
          activeView={activeView}
          onNavigate={(view) => {
            if (view === 'admin') setAdminInitialTab('users');
            setActiveView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          userProfile={userProfile}
          authLoading={authLoading}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          pendingCount={pendingCount}
          siteName={siteConfig.siteName}
          theme={theme}
          onToggleTheme={handleToggleTheme}
        />

        {siteConfig.announcement && (
          <div className="bg-[#FF7A00]/15 border-b border-[#FF7A00]/30 px-4 py-2 text-center text-xs font-medium text-[#FFD0A0]">
            {siteConfig.announcement}
          </div>
        )}

        {authNotice && (
          <div className="bg-red-500/15 border-b border-red-500/30 px-4 py-2 text-center text-xs text-red-200 flex items-center justify-center gap-3">
            <span>{authNotice}</span>
            <button
              onClick={() => setAuthNotice(null)}
              className="underline hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <main className="flex-1">
          {activeView === 'home' && (
            <HomeView
              songs={visibleSongs}
              selectedAlbumId={selectedAlbumId}
              onSelectAlbum={setSelectedAlbumId}
              artistFilter={artistFilter}
              onSelectArtist={setArtistFilter}
              onSelectSong={handleSelectSong}
              onOpenSubmit={() => {
                setActiveView('submit');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              leaderboard={leaderboard}
              leaderboardLoading={leaderboardLoading}
              currentUid={userProfile?.uid}
              siteConfig={siteConfig}
              isAdmin={isAdmin}
              onEditSiteContent={() => {
                setAdminInitialTab('site');
                setActiveView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeView === 'song' && selectedSong && (
            <SongPageView
              song={selectedSong}
              onBack={() => setActiveView('home')}
              onSelectAlbum={(albumId) => {
                setSelectedAlbumId(albumId);
                setActiveView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              userProfile={userProfile}
              onSignIn={handleSignIn}
              onProposeEdit={handleProposeEdit}
              onToggleLock={handleToggleLock}
              onToggleComplete={handleToggleComplete}
              onDirectSave={handleDirectSave}
              onAdminSaveSongFull={handleAdminSaveSongFull}
              onUpdateSpotifyUrl={handleUpdateSpotifyUrl}
            />
          )}

          {activeView === 'submit' && (
            <SubmitSongView
              userProfile={userProfile}
              onSignIn={handleSignIn}
              onSubmitNewSong={handleSubmitNewSong}
            />
          )}

          {activeView === 'queue' && (
            <ModerationQueueView
              proposals={proposals}
              loading={proposalsLoading}
              userProfile={userProfile}
              onSignIn={handleSignIn}
              onApprove={handleApproveProposal}
              onReject={handleRejectProposal}
              onReopen={handleReopenProposal}
              onDelete={handleDeleteProposal}
            />
          )}

          {activeView === 'leaderboard' && (
            <div className="pt-6">
              <LeaderboardSection
                users={leaderboard}
                loading={leaderboardLoading}
                currentUid={userProfile?.uid}
              />
            </div>
          )}

          {activeView === 'admin' && (
            <AdminView
              users={leaderboard}
              songs={allSongs}
              proposals={proposals}
              currentUser={userProfile}
              siteConfig={siteConfig}
              initialTab={adminInitialTab}
              onSaveSiteConfig={handleSaveSiteConfig}
              onChangeRole={handleChangeRole}
              onUpdateUserStats={handleUpdateUserStats}
              onDeleteUser={handleDeleteUser}
              onToggleLock={handleToggleLock}
              onToggleComplete={handleToggleComplete}
              onSetSongViewCount={handleSetSongViewCount}
              onDeleteSongOverride={handleDeleteSongOverride}
              onSaveSongFull={handleAdminSaveSongFull}
              onOpenSong={handleSelectSong}
              onApproveProposal={handleApproveProposal}
              onRejectProposal={handleRejectProposal}
              onReopenProposal={handleReopenProposal}
              onUpdateProposal={handleUpdateProposal}
              onDeleteProposal={handleDeleteProposal}
              onRefreshAll={handleRefreshAll}
            />
          )}
        </main>

        <footer className="border-t border-white/10 bg-[#09090B] py-8 mt-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
            <span className="font-display text-base font-bold uppercase tracking-tight text-zinc-300">
              {siteConfig.siteName}
            </span>
            <p>{siteConfig.footerText}</p>
          </div>
        </footer>

        <RankPromotionModal
          event={promotionEvent}
          displayName={userProfile?.displayName}
          onClose={() => setPromotionEvent(null)}
        />
      </div>
    </ErrorBoundary>
  );
}
