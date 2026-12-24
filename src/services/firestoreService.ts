import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ADMIN_EMAIL, getCurrentWeekKey, slugifyId, XP_REWARDS } from '../lib/constants';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  EditProposal,
  LyricSection,
  ProposalStatus,
  ProposalType,
  SiteConfig,
  Song,
  SongCredits,
  UserProfile,
  UserRole,
} from '../types';
import type { User } from 'firebase/auth';

export interface SongOverrideDoc {
  songId: string;
  titleEn: string;
  titleKr?: string;
  albumId: string;
  albumIds?: string[];
  albumTitle: string;
  trackNumber?: number;
  releaseDate?: string;
  year?: number;
  unit?: string;
  isCustom?: boolean;
  hidden?: boolean;
  locked: boolean;
  completed: boolean;
  viewCount: number;
  coverUrl?: string;
  spotifyUrl?: string;
  credits?: SongCredits;
  sections?: LyricSection[];
  submittedByUid?: string;
  submittedByName?: string;
  updatedByUid?: string;
}

function getTimestampMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (typeof val === 'object' && 'seconds' in val && typeof (val as { seconds: number }).seconds === 'number') {
    return (val as { seconds: number }).seconds * 1000;
  }
  return 0;
}

export async function syncSignedInUser(firebaseUser: User): Promise<UserProfile> {
  const uid = firebaseUser.uid;
  const emailLower = (firebaseUser.email || '').toLowerCase();
  const isBootAdmin = Boolean(firebaseUser.emailVerified) && emailLower === ADMIN_EMAIL.toLowerCase();

  const userRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users_private', uid);
  const weekKey = getCurrentWeekKey();

  // Step 1: Read existing public profile
  let existingData: UserProfile | null = null;
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      existingData = snap.data() as UserProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }

  // Step 2: Best-effort isolated PII sync (non-blocking if email is missing)
  if (firebaseUser.emailVerified) {
    try {
      await setDoc(privateRef, {
        uid,
        email: (firebaseUser.email || '').slice(0, 200),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Could not sync private user record:', err);
    }
  }

  // Step 3: Ensure trusted admin marker exists for bootstrapped admin
  let role: UserRole = isBootAdmin ? 'admin' : 'user';
  if (isBootAdmin) {
    try {
      const adminMarkerRef = doc(db, 'admins', uid);
      const adminSnap = await getDoc(adminMarkerRef);
      if (!adminSnap.exists()) {
        await setDoc(adminMarkerRef, {
          uid,
          grantedBy: 'bootstrap',
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.warn('Could not write bootstrap admin marker:', err);
    }
  } else {
    try {
      const [admSnap, modSnap] = await Promise.all([
        getDoc(doc(db, 'admins', uid)),
        getDoc(doc(db, 'moderators', uid)),
      ]);
      if (admSnap.exists()) role = 'admin';
      else if (modSnap.exists()) role = 'moderator';
    } catch (err) {
      console.warn('Role marker lookup skipped:', err);
    }
  }

  // Step 4: Create or sync public profile
  if (!existingData) {
    const safeName = (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'JYP-NATION Contributor')
      .trim()
      .slice(0, 60) || 'JYP-NATION Contributor';
    const newProfile: UserProfile = {
      uid,
      displayName: safeName,
      photoURL: (firebaseUser.photoURL || '').slice(0, 500),
      role,
      xp: 0,
      weeklyXp: 0,
      weekKey,
      approvedEdits: 0,
      songsSubmitted: 0,
    };
    try {
      await setDoc(userRef, {
        uid: newProfile.uid,
        displayName: newProfile.displayName,
        photoURL: newProfile.photoURL,
        role: newProfile.role,
        xp: 0,
        weeklyXp: 0,
        weekKey: newProfile.weekKey,
        approvedEdits: 0,
        songsSubmitted: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return newProfile;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${uid}`);
    }
  }

  const rawData = existingData as UserProfile & { createdAt?: unknown };
  const finalRole: UserRole = isBootAdmin || rawData.role === 'admin' ? 'admin' : role;
  const normalizedProfile: UserProfile = {
    uid,
    displayName:
      (typeof rawData.displayName === 'string' && rawData.displayName.trim()) ||
      (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'JYP-NATION Contributor')
        .trim()
        .slice(0, 60),
    photoURL: typeof rawData.photoURL === 'string' ? rawData.photoURL.slice(0, 500) : (firebaseUser.photoURL || '').slice(0, 500),
    role: finalRole,
    xp: typeof rawData.xp === 'number' && Number.isFinite(rawData.xp) ? Math.max(0, Math.floor(rawData.xp)) : 0,
    weeklyXp:
      typeof rawData.weeklyXp === 'number' && Number.isFinite(rawData.weeklyXp)
        ? Math.max(0, Math.floor(rawData.weeklyXp))
        : 0,
    weekKey: typeof rawData.weekKey === 'string' && /^[0-9]{4}-W[0-9]{2}$/.test(rawData.weekKey) ? rawData.weekKey : weekKey,
    approvedEdits:
      typeof rawData.approvedEdits === 'number' && Number.isFinite(rawData.approvedEdits)
        ? Math.max(0, Math.floor(rawData.approvedEdits))
        : 0,
    songsSubmitted:
      typeof rawData.songsSubmitted === 'number' && Number.isFinite(rawData.songsSubmitted)
        ? Math.max(0, Math.floor(rawData.songsSubmitted))
        : 0,
  };

  const needsSchemaRepair =
    !rawData.createdAt ||
    typeof rawData.xp !== 'number' ||
    typeof rawData.weeklyXp !== 'number' ||
    typeof rawData.approvedEdits !== 'number' ||
    typeof rawData.songsSubmitted !== 'number' ||
    typeof rawData.weekKey !== 'string' ||
    !/^[0-9]{4}-W[0-9]{2}$/.test(rawData.weekKey) ||
    typeof rawData.photoURL !== 'string';

  if (isBootAdmin && (rawData.role !== 'admin' || needsSchemaRepair)) {
    try {
      await setDoc(userRef, {
        ...normalizedProfile,
        role: 'admin',
        createdAt: rawData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Could not sync/repair existing admin profile:', err);
    }
  } else if (finalRole === 'admin' && needsSchemaRepair) {
    try {
      await setDoc(userRef, {
        ...normalizedProfile,
        createdAt: rawData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Could not repair admin profile schema:', err);
    }
  }

  return normalizedProfile;
}

export async function fetchLeaderboard(maxCount = 100): Promise<UserProfile[]> {
  try {
    const safeLimit = Math.min(Math.max(1, maxCount), 100);
    const q = query(collection(db, 'users'), orderBy('weeklyXp', 'desc'), limit(safeLimit));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

function sanitizeCredits(credits?: SongCredits): SongCredits {
  return {
    writers: Array.isArray(credits?.writers) ? credits.writers.filter(Boolean).slice(0, 40) : [],
    producers: Array.isArray(credits?.producers) ? credits.producers.filter(Boolean).slice(0, 40) : [],
    lyricists: Array.isArray(credits?.lyricists) ? credits.lyricists.filter(Boolean).slice(0, 40) : [],
    composers: Array.isArray(credits?.composers) ? credits.composers.filter(Boolean).slice(0, 40) : [],
    arrangers: Array.isArray(credits?.arrangers) ? credits.arrangers.filter(Boolean).slice(0, 40) : [],
  };
}

function sanitizeAlbumIds(primaryAlbumId: string, albumIds?: string[]): string[] {
  const raw = Array.isArray(albumIds) ? albumIds : [];
  const merged = [primaryAlbumId, ...raw]
    .map((id) => String(id || '').trim().slice(0, 100))
    .filter(Boolean);
  return Array.from(new Set(merged)).slice(0, 15);
}

const VIEWED_SONGS_KEY = 'skz_viewed_songs_v1';

function hasVisitorViewedSong(songId: string): boolean {
  try {
    const raw = window.localStorage.getItem(VIEWED_SONGS_KEY);
    if (!raw) return false;
    const list = JSON.parse(raw) as unknown;
    return Array.isArray(list) && list.includes(songId);
  } catch {
    return false;
  }
}

function markVisitorViewedSong(songId: string): void {
  try {
    const raw = window.localStorage.getItem(VIEWED_SONGS_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const list = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    if (!list.includes(songId)) {
      list.push(songId);
      // Keep bounded list of recent viewed IDs
      const bounded = list.slice(-500);
      window.localStorage.setItem(VIEWED_SONGS_KEY, JSON.stringify(bounded));
    }
  } catch {
    // Ignore storage errors (private browsing, quota, etc.)
  }
}

function sanitizeSections(sections?: LyricSection[]): LyricSection[] {
  if (!Array.isArray(sections)) return [];
  return sections.slice(0, 30).map((sec, sIdx) => ({
    id: String(sec.id || `sec-${sIdx}`),
    label: String(sec.label || '[Section]'),
    lines: Array.isArray(sec.lines)
      ? sec.lines.map((ln, lIdx) => {
          const cleanTranslations: Record<string, string> = {};
          if (ln.translations && typeof ln.translations === 'object') {
            Object.entries(ln.translations).forEach(([k, v]) => {
              if (k && typeof v === 'string') cleanTranslations[k] = v;
            });
          }
          return {
            id: String(ln.id || `line-${sIdx}-${lIdx}`),
            hangul: String(ln.hangul || ''),
            romanization: String(ln.romanization || ''),
            english: String(ln.english || ''),
            members: Array.isArray(ln.members) && ln.members.length > 0 ? ln.members : ['all'],
            ...(Object.keys(cleanTranslations).length > 0 ? { translations: cleanTranslations } : {}),
          };
        })
      : [],
  }));
}

export async function fetchAllSongOverrides(): Promise<SongOverrideDoc[]> {
  try {
    const q = query(collection(db, 'song_overrides'), limit(500));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SongOverrideDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'song_overrides');
  }
}

export async function incrementSongViewCount(
  song: Song,
  currentUser: User | null,
  isModOrAdmin: boolean
): Promise<number | null> {
  if (!currentUser || !currentUser.emailVerified) {
    return null;
  }
  if (hasVisitorViewedSong(song.id)) {
    return null;
  }
  const ref = doc(db, 'song_overrides', song.id);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const safeAlbumId = song.albumId.slice(0, 100);
      const payload: Record<string, unknown> = {
        songId: song.id,
        titleEn: song.titleEn.slice(0, 140),
        titleKr: (song.titleKr || '').slice(0, 140),
        albumId: safeAlbumId,
        albumIds: sanitizeAlbumIds(safeAlbumId, song.albumIds),
        albumTitle: song.albumTitle.slice(0, 140),
        releaseDate: song.releaseDate.slice(0, 40),
        unit: (song.unit || '').slice(0, 100),
        locked: false,
        completed: false,
        viewCount: 1,
        updatedAt: serverTimestamp(),
      };
      if (isModOrAdmin) {
        payload.updatedByUid = currentUser.uid;
      }
      await setDoc(ref, payload);
      markVisitorViewedSong(song.id);
      return 1;
    }
    const existing = snap.data() as SongOverrideDoc;
    const nextCount = (existing.viewCount || 0) + 1;
    await updateDoc(ref, {
      viewCount: nextCount,
      updatedAt: serverTimestamp(),
    });
    markVisitorViewedSong(song.id);
    return nextCount;
  } catch {
    return null;
  }
}

export async function submitProposal(params: {
  type: ProposalType;
  songId: string;
  songTitle: string;
  songTitleKr?: string;
  albumId?: string;
  albumIds?: string[];
  albumTitle?: string;
  releaseDate?: string;
  unit?: string;
  summary: string;
  proposedSections?: LyricSection[];
  proposedCredits?: SongCredits;
  author: UserProfile;
}): Promise<string> {
  const proposalId = `${slugifyId(params.songId).slice(0, 32)}-${Date.now()}`;
  const ref = doc(db, 'edit_proposals', proposalId);
  const primaryAlbumId = (params.albumId || 'custom').trim().slice(0, 100);

  const payload: Record<string, unknown> = {
    proposalId,
    type: params.type,
    songId: slugifyId(params.songId),
    songTitle: params.songTitle.trim().slice(0, 160),
    songTitleKr: (params.songTitleKr || '').trim().slice(0, 140),
    albumId: primaryAlbumId,
    albumIds: sanitizeAlbumIds(primaryAlbumId, params.albumIds),
    albumTitle: (params.albumTitle || 'Community Submission').trim().slice(0, 140),
    releaseDate: (params.releaseDate || '').trim().slice(0, 40),
    unit: (params.unit || '').trim().slice(0, 100),
    summary: params.summary.trim().slice(0, 400),
    status: 'pending',
    authorUid: params.author.uid,
    authorName: params.author.displayName.slice(0, 60),
    xpAwarded: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (params.proposedSections && params.proposedSections.length > 0) {
    payload.proposedSections = sanitizeSections(params.proposedSections);
  }
  if (params.proposedCredits) {
    payload.proposedCredits = sanitizeCredits(params.proposedCredits);
  }

  try {
    await setDoc(ref, payload);
    return proposalId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `edit_proposals/${proposalId}`);
  }
}

export async function fetchProposals(user: UserProfile | null): Promise<EditProposal[]> {
  if (!user) return [];
  try {
    const isStaff = user.role === 'admin' || user.role === 'moderator';
    const q = isStaff
      ? query(collection(db, 'edit_proposals'), limit(100))
      : query(
          collection(db, 'edit_proposals'),
          where('authorUid', '==', user.uid),
          limit(50)
        );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as EditProposal)
      .sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'edit_proposals');
  }
}

export interface ApproveProposalResult {
  xpReward: number;
  override: SongOverrideDoc;
  authorPatch: {
    uid: string;
    xp: number;
    weeklyXp: number;
    weekKey: string;
    approvedEdits: number;
    songsSubmitted: number;
  } | null;
}

export async function approveProposal(
  proposal: EditProposal,
  reviewer: UserProfile,
  baseSong: Song | undefined,
  note?: string
): Promise<ApproveProposalResult> {
  const xpReward = XP_REWARDS[proposal.type] || 120;
  const weekKey = getCurrentWeekKey();
  const batch = writeBatch(db);

  const proposalRef = doc(db, 'edit_proposals', proposal.proposalId);
  batch.update(proposalRef, {
    status: 'approved',
    reviewerUid: reviewer.uid,
    reviewerName: reviewer.displayName.slice(0, 60),
    reviewNote: (note || 'Approved by moderation team').slice(0, 400),
    xpAwarded: xpReward,
    updatedAt: serverTimestamp(),
  });

  const songRef = doc(db, 'song_overrides', proposal.songId);
  const authorRef = doc(db, 'users', proposal.authorUid);

  // Parallelize both lookups to cut approval latency in half
  const [existingSongSnap, authorSnap] = await Promise.all([
    getDoc(songRef),
    getDoc(authorRef),
  ]);

  const existingSong = existingSongSnap.exists()
    ? (existingSongSnap.data() as SongOverrideDoc)
    : undefined;

  const mergedCredits: SongCredits = sanitizeCredits({
    writers:
      proposal.proposedCredits?.writers?.length
        ? proposal.proposedCredits.writers
        : existingSong?.credits?.writers || baseSong?.credits.writers || [],
    producers:
      proposal.proposedCredits?.producers?.length
        ? proposal.proposedCredits.producers
        : existingSong?.credits?.producers || baseSong?.credits.producers || [],
    lyricists: Array.from(
      new Set([
        ...(existingSong?.credits?.lyricists || baseSong?.credits.lyricists || []),
        ...(proposal.proposedCredits?.lyricists || []),
      ])
    ),
    composers: Array.from(
      new Set([
        ...(existingSong?.credits?.composers || baseSong?.credits.composers || []),
        ...(proposal.proposedCredits?.composers || []),
      ])
    ),
    arrangers: Array.from(
      new Set([
        ...(existingSong?.credits?.arrangers || baseSong?.credits.arrangers || []),
        ...(proposal.proposedCredits?.arrangers || []),
      ])
    ),
  });

  const primaryAlbumId = (existingSong?.albumId || baseSong?.albumId || proposal.albumId || 'custom').slice(0, 100);
  const nextOverride: SongOverrideDoc = {
    songId: proposal.songId,
    titleEn: (existingSong?.titleEn || baseSong?.titleEn || proposal.songTitle).slice(0, 140),
    titleKr: (existingSong?.titleKr || baseSong?.titleKr || proposal.songTitleKr || '').slice(0, 140),
    albumId: primaryAlbumId,
    albumIds: sanitizeAlbumIds(
      primaryAlbumId,
      proposal.albumIds?.length ? proposal.albumIds : existingSong?.albumIds?.length ? existingSong.albumIds : baseSong?.albumIds
    ),
    albumTitle: (existingSong?.albumTitle || baseSong?.albumTitle || proposal.albumTitle || 'Community Submission').slice(0, 140),
    releaseDate: (existingSong?.releaseDate || baseSong?.releaseDate || proposal.releaseDate || '').slice(0, 40),
    unit: (existingSong?.unit || baseSong?.unit || proposal.unit || '').slice(0, 100),
    isCustom: proposal.type === 'new_song' ? true : Boolean(existingSong?.isCustom),
    locked: Boolean(existingSong?.locked),
    completed: Boolean(existingSong?.completed),
    viewCount: existingSong?.viewCount ?? 0,
    credits: mergedCredits,
    submittedByUid: existingSong?.submittedByUid || proposal.authorUid,
    submittedByName: (existingSong?.submittedByName || proposal.authorName).slice(0, 60),
    updatedByUid: reviewer.uid,
  };

  if (existingSong?.coverUrl) nextOverride.coverUrl = existingSong.coverUrl.slice(0, 500);
  if (existingSong?.spotifyUrl) nextOverride.spotifyUrl = existingSong.spotifyUrl.slice(0, 300);
  if (typeof existingSong?.trackNumber === 'number') nextOverride.trackNumber = existingSong.trackNumber;
  if (typeof existingSong?.year === 'number') nextOverride.year = existingSong.year;
  if (typeof existingSong?.hidden === 'boolean') nextOverride.hidden = existingSong.hidden;

  if (proposal.proposedSections && proposal.proposedSections.length > 0) {
    nextOverride.sections = sanitizeSections(proposal.proposedSections);
  } else if (existingSong?.sections) {
    nextOverride.sections = sanitizeSections(existingSong.sections);
  }

  batch.set(songRef, {
    ...nextOverride,
    updatedAt: serverTimestamp(),
  });

  let authorPatch: ApproveProposalResult['authorPatch'] = null;
  if (authorSnap.exists()) {
    const authorData = authorSnap.data() as UserProfile;
    const isSameWeek = authorData.weekKey === weekKey;
    authorPatch = {
      uid: proposal.authorUid,
      xp: Math.min(10000000, (authorData.xp || 0) + xpReward),
      weeklyXp: Math.min(1000000, isSameWeek ? (authorData.weeklyXp || 0) + xpReward : xpReward),
      weekKey,
      approvedEdits: Math.min(100000, (authorData.approvedEdits || 0) + (proposal.type === 'new_song' ? 0 : 1)),
      songsSubmitted: Math.min(100000, (authorData.songsSubmitted || 0) + (proposal.type === 'new_song' ? 1 : 0)),
    };
    batch.update(authorRef, {
      xp: authorPatch.xp,
      weeklyXp: authorPatch.weeklyXp,
      weekKey: authorPatch.weekKey,
      approvedEdits: authorPatch.approvedEdits,
      songsSubmitted: authorPatch.songsSubmitted,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return { xpReward, override: nextOverride, authorPatch };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `edit_proposals/${proposal.proposalId}`);
  }
}

export async function rejectProposal(
  proposal: EditProposal,
  reviewer: UserProfile,
  note: string
): Promise<void> {
  const ref = doc(db, 'edit_proposals', proposal.proposalId);
  try {
    await updateDoc(ref, {
      status: 'rejected',
      reviewerUid: reviewer.uid,
      reviewerName: reviewer.displayName.slice(0, 60),
      reviewNote: (note || 'Needs revision').slice(0, 400),
      xpAwarded: 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `edit_proposals/${proposal.proposalId}`);
  }
}

export async function adminReopenProposal(
  proposal: EditProposal,
  adminUser: UserProfile
): Promise<void> {
  const ref = doc(db, 'edit_proposals', proposal.proposalId);
  try {
    await updateDoc(ref, {
      status: 'pending',
      reviewerUid: adminUser.uid,
      reviewerName: adminUser.displayName.slice(0, 60),
      reviewNote: 'Re-opened by admin',
      xpAwarded: 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `edit_proposals/${proposal.proposalId}`);
  }
}

export async function adminDeleteProposal(proposalId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'edit_proposals', proposalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `edit_proposals/${proposalId}`);
  }
}

export async function updateSongFlags(
  song: Song,
  actor: UserProfile,
  updates: {
    locked?: boolean;
    completed?: boolean;
    spotifyUrl?: string;
    credits?: SongCredits;
    sections?: LyricSection[];
    viewCount?: number;
  }
): Promise<SongOverrideDoc> {
  const ref = doc(db, 'song_overrides', song.id);
  try {
    const snap = await getDoc(ref);
    const existing = snap.exists() ? (snap.data() as SongOverrideDoc) : undefined;
    const primaryAlbumId = song.albumId.slice(0, 100);
    const saved: SongOverrideDoc = {
      songId: song.id,
      titleEn: song.titleEn.slice(0, 140),
      titleKr: (song.titleKr || '').slice(0, 140),
      albumId: primaryAlbumId,
      albumIds: sanitizeAlbumIds(primaryAlbumId, existing?.albumIds?.length ? existing.albumIds : song.albumIds),
      albumTitle: song.albumTitle.slice(0, 140),
      releaseDate: song.releaseDate.slice(0, 40),
      unit: (song.unit || '').slice(0, 100),
      isCustom: Boolean(existing?.isCustom || song.isCustom),
      locked: updates.locked ?? existing?.locked ?? song.locked,
      completed: updates.completed ?? existing?.completed ?? song.completed,
      viewCount:
        typeof updates.viewCount === 'number' && Number.isFinite(updates.viewCount)
          ? Math.max(0, Math.min(1000000000, Math.floor(updates.viewCount)))
          : existing?.viewCount ?? 0,
      spotifyUrl: (updates.spotifyUrl ?? existing?.spotifyUrl ?? song.spotifyUrl ?? '').slice(0, 300),
      credits: sanitizeCredits(updates.credits ?? existing?.credits ?? song.credits),
      updatedByUid: actor.uid,
    };
    if (existing?.coverUrl) {
      saved.coverUrl = existing.coverUrl.slice(0, 500);
    }
    if (typeof existing?.trackNumber === 'number') {
      saved.trackNumber = existing.trackNumber;
    }
    if (typeof existing?.year === 'number') {
      saved.year = existing.year;
    }
    if (typeof existing?.hidden === 'boolean') {
      saved.hidden = existing.hidden;
    }
    if (updates.sections) {
      saved.sections = sanitizeSections(updates.sections);
    } else if (existing?.sections) {
      saved.sections = sanitizeSections(existing.sections);
    }
    await setDoc(ref, {
      ...saved,
      updatedAt: serverTimestamp(),
    });
    return saved;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `song_overrides/${song.id}`);
  }
}

export async function adminDeleteSongOverride(songId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'song_overrides', songId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `song_overrides/${songId}`);
  }
}

export async function setUserRole(
  targetUser: UserProfile,
  newRole: UserRole,
  adminUser: UserProfile
): Promise<void> {
  const uid = targetUser.uid;
  try {
    const adminRef = doc(db, 'admins', uid);
    const modRef = doc(db, 'moderators', uid);
    const userRef = doc(db, 'users', uid);

    // Run role marker changes and user role update in parallel (single round-trip instead of 5)
    await Promise.all([
      newRole === 'admin'
        ? setDoc(adminRef, {
            uid,
            grantedBy: adminUser.uid,
            createdAt: serverTimestamp(),
          })
        : deleteDoc(adminRef),
      newRole === 'moderator'
        ? setDoc(modRef, {
            uid,
            grantedBy: adminUser.uid,
            createdAt: serverTimestamp(),
          })
        : deleteDoc(modRef),
      updateDoc(userRef, {
        role: newRole,
        updatedAt: serverTimestamp(),
      }),
    ]);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function adminUpdateUserStats(
  targetUser: UserProfile,
  updates: { xp: number; weeklyXp: number; approvedEdits?: number; songsSubmitted?: number; displayName?: string },
  actor?: UserProfile | null
): Promise<Partial<UserProfile>> {
  const uid = targetUser.uid;
  const userRef = doc(db, 'users', uid);
  const trimmedName = updates.displayName !== undefined ? updates.displayName.trim().slice(0, 60) : undefined;
  const safeXp = Math.max(0, Math.min(10000000, Math.floor(Number.isFinite(updates.xp) ? updates.xp : 0)));
  const safeWeeklyXp = Math.max(
    0,
    Math.min(1000000, Math.floor(Number.isFinite(updates.weeklyXp) ? updates.weeklyXp : 0))
  );
  const safeWeekKey = getCurrentWeekKey();
  const safeApprovedEdits = Math.max(
    0,
    Math.min(
      100000,
      Math.floor(
        Number.isFinite(updates.approvedEdits ?? targetUser.approvedEdits ?? 0)
          ? updates.approvedEdits ?? targetUser.approvedEdits ?? 0
          : 0
      )
    )
  );
  const safeSongsSubmitted = Math.max(
    0,
    Math.min(
      100000,
      Math.floor(
        Number.isFinite(updates.songsSubmitted ?? targetUser.songsSubmitted ?? 0)
          ? updates.songsSubmitted ?? targetUser.songsSubmitted ?? 0
          : 0
      )
    )
  );

  const safePatch: Partial<UserProfile> & {
    xp: number;
    weeklyXp: number;
    weekKey: string;
    approvedEdits: number;
    songsSubmitted: number;
  } = {
    ...(trimmedName && trimmedName !== targetUser.displayName ? { displayName: trimmedName } : {}),
    xp: safeXp,
    weeklyXp: safeWeeklyXp,
    weekKey: safeWeekKey,
    approvedEdits: safeApprovedEdits,
    songsSubmitted: safeSongsSubmitted,
  };

  try {
    const snap = await getDoc(userRef);
    const existingRaw = snap.exists()
      ? (snap.data() as Record<string, unknown>)
      : null;
    const allowedKeys = new Set([
      'uid',
      'displayName',
      'photoURL',
      'role',
      'xp',
      'weeklyXp',
      'weekKey',
      'approvedEdits',
      'songsSubmitted',
      'createdAt',
      'updatedAt',
    ]);
    const hasUnexpectedKeys = existingRaw
      ? Object.keys(existingRaw).some((k) => !allowedKeys.has(k))
      : false;
    const isLegacyOrIncomplete =
      !existingRaw ||
      !existingRaw.createdAt ||
      typeof existingRaw.photoURL !== 'string' ||
      typeof existingRaw.weekKey !== 'string' ||
      !/^[0-9]{4}-W[0-9]{2}$/.test(String(existingRaw.weekKey)) ||
      hasUnexpectedKeys;

    if (isLegacyOrIncomplete && (!existingRaw || actor?.role === 'admin' || actor?.uid === uid)) {
      const cleanName =
        trimmedName ||
        (typeof existingRaw?.displayName === 'string' && existingRaw.displayName.trim().slice(0, 60)) ||
        targetUser.displayName.trim().slice(0, 60) ||
        'JYP-NATION Contributor';
      const cleanRole: UserRole =
        existingRaw?.role === 'admin' || existingRaw?.role === 'moderator' || existingRaw?.role === 'user'
          ? (existingRaw.role as UserRole)
          : targetUser.role || 'user';
      await setDoc(userRef, {
        uid,
        displayName: cleanName,
        photoURL: typeof existingRaw?.photoURL === 'string' ? existingRaw.photoURL.slice(0, 500) : (targetUser.photoURL || '').slice(0, 500),
        role: cleanRole,
        xp: safeXp,
        weeklyXp: safeWeeklyXp,
        weekKey: safeWeekKey,
        approvedEdits: safeApprovedEdits,
        songsSubmitted: safeSongsSubmitted,
        createdAt: existingRaw?.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        ...safePatch,
        updatedAt: serverTimestamp(),
      });
    }
    return safePatch;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function awardStaffContributionXp(
  actor: UserProfile,
  actionType: 'lyric_edit' | 'new_song'
): Promise<Partial<UserProfile> | null> {
  const xpReward = XP_REWARDS[actionType] || 120;
  const weekKey = getCurrentWeekKey();
  const userRef = doc(db, 'users', actor.uid);

  try {
    const snap = await getDoc(userRef);
    const current = snap.exists() ? (snap.data() as UserProfile & { createdAt?: unknown }) : actor;
    const isSameWeek = current.weekKey === weekKey;
    const nextXp = Math.min(10000000, Math.max(0, Math.floor(current.xp || 0)) + xpReward);
    const nextWeeklyXp = Math.min(
      1000000,
      isSameWeek ? Math.max(0, Math.floor(current.weeklyXp || 0)) + xpReward : xpReward
    );
    const nextEdits = Math.min(
      100000,
      Math.max(0, Math.floor(current.approvedEdits || 0)) + (actionType === 'new_song' ? 0 : 1)
    );
    const nextSongs = Math.min(
      100000,
      Math.max(0, Math.floor(current.songsSubmitted || 0)) + (actionType === 'new_song' ? 1 : 0)
    );

    const patch = await adminUpdateUserStats(
      {
        ...actor,
        ...current,
        uid: actor.uid,
      },
      {
        xp: nextXp,
        weeklyXp: nextWeeklyXp,
        approvedEdits: nextEdits,
        songsSubmitted: nextSongs,
      },
      actor
    );
    return patch;
  } catch (err) {
    console.warn('Could not award staff contribution XP:', err);
    return null;
  }
}

export async function adminDeleteUser(uid: string): Promise<void> {
  try {
    await Promise.allSettled([
      deleteDoc(doc(db, 'admins', uid)),
      deleteDoc(doc(db, 'moderators', uid)),
      deleteDoc(doc(db, 'users_private', uid)),
    ]);
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }
}

export async function fetchSiteConfig(): Promise<Partial<SiteConfig> | null> {
  try {
    const snap = await getDoc(doc(db, 'site_config', 'main'));
    if (!snap.exists()) return null;
    return snap.data() as Partial<SiteConfig>;
  } catch (err) {
    console.warn('Could not fetch site config:', err);
    return null;
  }
}

export async function saveSiteConfig(config: SiteConfig, adminUser: UserProfile): Promise<void> {
  try {
    await setDoc(doc(db, 'site_config', 'main'), {
      siteName: config.siteName.trim().slice(0, 60) || 'JYP-NATION ARCHIVE',
      heroKicker: (config.heroKicker || '').trim().slice(0, 120),
      heroTitle: (config.heroTitle || '').trim().slice(0, 160),
      heroSubtitle: (config.heroSubtitle || '').trim().slice(0, 400),
      announcement: (config.announcement || '').trim().slice(0, 240),
      featuredSongId: (config.featuredSongId || '').trim().slice(0, 128),
      footerText: (config.footerText || '').trim().slice(0, 280),
      updatedByUid: adminUser.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'site_config/main');
  }
}

export async function adminSaveSongFull(
  songInput: {
    songId: string;
    titleEn: string;
    titleKr?: string;
    albumId: string;
    albumIds?: string[];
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
  },
  adminUser: UserProfile
): Promise<SongOverrideDoc> {
  const safeId = slugifyId(songInput.songId);
  const ref = doc(db, 'song_overrides', safeId);
  try {
    const snap = await getDoc(ref);
    const existing = snap.exists() ? (snap.data() as SongOverrideDoc) : undefined;
    const primaryAlbumId = (songInput.albumId || 'custom').trim().slice(0, 100);
    const saved: SongOverrideDoc = {
      songId: safeId,
      titleEn: songInput.titleEn.trim().slice(0, 140),
      titleKr: (songInput.titleKr || '').trim().slice(0, 140),
      albumId: primaryAlbumId,
      albumIds: sanitizeAlbumIds(primaryAlbumId, songInput.albumIds),
      albumTitle: (songInput.albumTitle || 'Custom Release').trim().slice(0, 140),
      releaseDate: (songInput.releaseDate || '').trim().slice(0, 40),
      unit: (songInput.unit || '').trim().slice(0, 100),
      coverUrl: (songInput.coverUrl || '').trim().slice(0, 500),
      spotifyUrl: (songInput.spotifyUrl ?? existing?.spotifyUrl ?? '').trim().slice(0, 300),
      isCustom: Boolean(songInput.isCustom ?? existing?.isCustom),
      hidden: Boolean(songInput.hidden),
      locked: Boolean(songInput.locked),
      completed: Boolean(songInput.completed),
      viewCount: Math.max(0, Math.min(1000000000, Math.floor(Number.isFinite(songInput.viewCount) ? songInput.viewCount : 0))),
      credits: sanitizeCredits(songInput.credits),
      updatedByUid: adminUser.uid,
    };
    if (typeof songInput.trackNumber === 'number' && Number.isFinite(songInput.trackNumber)) {
      saved.trackNumber = Math.max(0, Math.min(999, Math.floor(songInput.trackNumber)));
    }
    if (typeof songInput.year === 'number' && Number.isFinite(songInput.year)) {
      saved.year = Math.max(2010, Math.min(2100, Math.floor(songInput.year)));
    }
    if (songInput.sections && songInput.sections.length > 0) {
      saved.sections = sanitizeSections(songInput.sections);
    } else if (existing?.sections) {
      saved.sections = sanitizeSections(existing.sections);
    }
    await setDoc(ref, {
      ...saved,
      updatedAt: serverTimestamp(),
    });
    return saved;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `song_overrides/${safeId}`);
  }
}

export async function adminUpdateProposal(
  proposalId: string,
  updates: {
    songTitle: string;
    songTitleKr?: string;
    summary: string;
    status: ProposalStatus;
    reviewNote?: string;
  },
  adminUser: UserProfile
): Promise<void> {
  try {
    await updateDoc(doc(db, 'edit_proposals', proposalId), {
      songTitle: updates.songTitle.trim().slice(0, 160),
      songTitleKr: (updates.songTitleKr || '').trim().slice(0, 140),
      summary: updates.summary.trim().slice(0, 400),
      status: updates.status,
      reviewNote: (updates.reviewNote || '').trim().slice(0, 400),
      reviewerUid: adminUser.uid,
      reviewerName: adminUser.displayName.slice(0, 60),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `edit_proposals/${proposalId}`);
  }
}
