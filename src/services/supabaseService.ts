import type { User } from '@supabase/supabase-js';
import { ADMIN_EMAIL, getCurrentWeekKey, slugifyId, XP_REWARDS } from '../lib/constants';
import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase';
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

interface ProfileRow {
  uid: string;
  display_name: string;
  photo_url: string;
  role: UserRole;
  xp: number;
  weekly_xp: number;
  week_key: string;
  approved_edits: number;
  songs_submitted: number;
  created_at?: string;
  updated_at?: string;
}

interface LyricRow {
  song_id: string;
  title_en: string;
  title_kr: string;
  album_id: string;
  album_ids: string[];
  album_title: string;
  track_number: number | null;
  release_date: string;
  year: number | null;
  unit: string;
  is_custom: boolean;
  hidden: boolean;
  locked: boolean;
  completed: boolean;
  view_count: number;
  cover_url: string;
  spotify_url: string;
  credits: SongCredits | null;
  sections: LyricSection[] | null;
  submitted_by_uid: string | null;
  submitted_by_name: string;
  updated_by_uid: string | null;
  updated_at?: string;
}

interface ProposalRow {
  proposal_id: string;
  type: ProposalType;
  song_id: string;
  song_title: string;
  song_title_kr: string;
  album_id: string;
  album_ids: string[];
  album_title: string;
  release_date: string;
  unit: string;
  summary: string;
  proposed_sections: LyricSection[] | null;
  proposed_credits: SongCredits | null;
  status: ProposalStatus;
  author_uid: string;
  author_name: string;
  reviewer_uid: string | null;
  reviewer_name: string | null;
  review_note: string | null;
  xp_awarded: number;
  created_at?: string;
  updated_at?: string;
}

interface SiteConfigRow {
  config_id: string;
  site_name: string;
  hero_kicker: string;
  hero_title: string;
  hero_subtitle: string;
  announcement: string;
  featured_song_id: string;
  footer_text: string;
  updated_by_uid: string | null;
  updated_at?: string;
}

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    uid: row.uid,
    displayName: row.display_name,
    photoURL: row.photo_url || '',
    role: row.role,
    xp: typeof row.xp === 'number' && Number.isFinite(row.xp) ? Math.max(0, Math.floor(row.xp)) : 0,
    weeklyXp:
      typeof row.weekly_xp === 'number' && Number.isFinite(row.weekly_xp)
        ? Math.max(0, Math.floor(row.weekly_xp))
        : 0,
    weekKey: row.week_key || getCurrentWeekKey(),
    approvedEdits:
      typeof row.approved_edits === 'number' && Number.isFinite(row.approved_edits)
        ? Math.max(0, Math.floor(row.approved_edits))
        : 0,
    songsSubmitted:
      typeof row.songs_submitted === 'number' && Number.isFinite(row.songs_submitted)
        ? Math.max(0, Math.floor(row.songs_submitted))
        : 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapLyricRow(row: LyricRow): SongOverrideDoc {
  return {
    songId: row.song_id,
    titleEn: row.title_en,
    titleKr: row.title_kr || '',
    albumId: row.album_id,
    albumIds: Array.isArray(row.album_ids) ? row.album_ids : [],
    albumTitle: row.album_title,
    trackNumber: typeof row.track_number === 'number' ? row.track_number : undefined,
    releaseDate: row.release_date || '',
    year: typeof row.year === 'number' ? row.year : undefined,
    unit: row.unit || '',
    isCustom: Boolean(row.is_custom),
    hidden: Boolean(row.hidden),
    locked: Boolean(row.locked),
    completed: Boolean(row.completed),
    viewCount: Number(row.view_count) || 0,
    coverUrl: row.cover_url || '',
    spotifyUrl: row.spotify_url || '',
    credits: row.credits || undefined,
    sections: Array.isArray(row.sections) && row.sections.length > 0 ? row.sections : undefined,
    submittedByUid: row.submitted_by_uid || undefined,
    submittedByName: row.submitted_by_name || undefined,
    updatedByUid: row.updated_by_uid || undefined,
  };
}

function mapProposalRow(row: ProposalRow): EditProposal {
  return {
    proposalId: row.proposal_id,
    type: row.type,
    songId: row.song_id,
    songTitle: row.song_title,
    songTitleKr: row.song_title_kr || '',
    albumId: row.album_id || 'custom',
    albumIds: Array.isArray(row.album_ids) ? row.album_ids : [],
    albumTitle: row.album_title || 'Community Submission',
    releaseDate: row.release_date || '',
    unit: row.unit || '',
    summary: row.summary,
    proposedSections: Array.isArray(row.proposed_sections) ? row.proposed_sections : undefined,
    proposedCredits: row.proposed_credits || undefined,
    status: row.status,
    authorUid: row.author_uid,
    authorName: row.author_name,
    reviewerUid: row.reviewer_uid || undefined,
    reviewerName: row.reviewer_name || undefined,
    reviewNote: row.review_note || undefined,
    xpAwarded: typeof row.xp_awarded === 'number' ? row.xp_awarded : 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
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

function extractUserDisplayName(user: User): string {
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const rawName =
    (typeof meta?.full_name === 'string' && meta.full_name) ||
    (typeof meta?.name === 'string' && meta.name) ||
    user.email?.split('@')[0] ||
    'JYP-NATION Contributor';
  return rawName.trim().slice(0, 60) || 'JYP-NATION Contributor';
}

function extractUserAvatar(user: User): string {
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const raw =
    (typeof meta?.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta?.picture === 'string' && meta.picture) ||
    '';
  return raw.slice(0, 500);
}

export async function syncSignedInUser(authUser: User): Promise<UserProfile> {
  const client = requireSupabase();
  const uid = authUser.id;
  const emailLower = (authUser.email || '').toLowerCase();
  const isEmailConfirmed = Boolean(authUser.email_confirmed_at || authUser.confirmed_at);
  const isBootAdmin = isEmailConfirmed && emailLower === ADMIN_EMAIL.toLowerCase();
  const weekKey = getCurrentWeekKey();

  const { data: existing, error: selectErr } = await client
    .from('profiles')
    .select('*')
    .eq('uid', uid)
    .maybeSingle<ProfileRow>();

  if (selectErr) {
    throw new Error(selectErr.message);
  }

  if (!existing) {
    const newRow = {
      uid,
      display_name: extractUserDisplayName(authUser),
      photo_url: extractUserAvatar(authUser),
      role: (isBootAdmin ? 'admin' : 'user') as UserRole,
      xp: 0,
      weekly_xp: 0,
      week_key: weekKey,
      approved_edits: 0,
      songs_submitted: 0,
    };

    const { data: inserted, error: insertErr } = await client
      .from('profiles')
      .insert(newRow)
      .select('*')
      .single<ProfileRow>();

    if (insertErr) {
      throw new Error(insertErr.message);
    }
    return mapProfileRow(inserted);
  }

  if (isBootAdmin && existing.role !== 'admin') {
    const { data: updated, error: updateErr } = await client
      .from('profiles')
      .update({ role: 'admin' })
      .eq('uid', uid)
      .select('*')
      .single<ProfileRow>();
    if (!updateErr && updated) {
      return mapProfileRow(updated);
    }
  }

  return mapProfileRow(existing);
}

export async function fetchLeaderboard(maxCount = 100): Promise<UserProfile[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const safeLimit = Math.min(Math.max(1, maxCount), 100);
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('weekly_xp', { ascending: false })
    .limit(safeLimit);

  if (error) {
    throw new Error(error.message);
  }
  return ((data || []) as ProfileRow[]).map(mapProfileRow);
}

export async function fetchAllSongOverrides(): Promise<SongOverrideDoc[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('lyrics')
    .select('*')
    .limit(2000);

  if (error) {
    throw new Error(error.message);
  }
  return ((data || []) as LyricRow[]).map(mapLyricRow);
}

export function subscribeToLyricsUpdates(callbacks: {
  onUpsert: (override: SongOverrideDoc) => void;
  onDelete: (songId: string) => void;
}): () => void {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }
  const client = supabase;
  const channel = client
    .channel('public-lyrics-live')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'lyrics' },
      (payload) => {
        if (payload.eventType === 'DELETE') {
          const oldRow = payload.old as Partial<LyricRow> | null;
          if (oldRow?.song_id) {
            callbacks.onDelete(oldRow.song_id);
          }
        } else if (payload.new && typeof payload.new === 'object') {
          const nextRow = payload.new as LyricRow;
          if (nextRow.song_id) {
            callbacks.onUpsert(mapLyricRow(nextRow));
          }
        }
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

const viewedSongsInSession = new Set<string>();

export async function incrementSongViewCount(
  song: Song,
  currentUser: User | null
): Promise<number | null> {
  if (!supabase || !currentUser) return null;
  if (viewedSongsInSession.has(song.id)) return null;

  try {
    const safeAlbumId = song.albumId.slice(0, 100);
    const { data, error } = await supabase.rpc('increment_song_view', {
      p_song_id: song.id,
      p_title_en: song.titleEn.slice(0, 140),
      p_title_kr: (song.titleKr || '').slice(0, 140),
      p_album_id: safeAlbumId,
      p_album_ids: sanitizeAlbumIds(safeAlbumId, song.albumIds),
      p_album_title: song.albumTitle.slice(0, 140),
      p_release_date: song.releaseDate.slice(0, 40),
      p_unit: (song.unit || '').slice(0, 100),
    });

    if (error || typeof data !== 'number') {
      return null;
    }
    viewedSongsInSession.add(song.id);
    return data;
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
  const client = requireSupabase();
  const proposalId = `${slugifyId(params.songId).slice(0, 32)}-${Date.now()}`;
  const primaryAlbumId = (params.albumId || 'custom').trim().slice(0, 100);

  const payload = {
    proposal_id: proposalId,
    type: params.type,
    song_id: slugifyId(params.songId),
    song_title: params.songTitle.trim().slice(0, 160),
    song_title_kr: (params.songTitleKr || '').trim().slice(0, 140),
    album_id: primaryAlbumId,
    album_ids: sanitizeAlbumIds(primaryAlbumId, params.albumIds),
    album_title: (params.albumTitle || 'Community Submission').trim().slice(0, 140),
    release_date: (params.releaseDate || '').trim().slice(0, 40),
    unit: (params.unit || '').trim().slice(0, 100),
    summary: params.summary.trim().slice(0, 400),
    proposed_sections:
      params.proposedSections && params.proposedSections.length > 0
        ? sanitizeSections(params.proposedSections)
        : null,
    proposed_credits: params.proposedCredits ? sanitizeCredits(params.proposedCredits) : null,
    status: 'pending' as ProposalStatus,
    author_uid: params.author.uid,
    author_name: params.author.displayName.slice(0, 60),
    xp_awarded: 0,
  };

  const { error } = await client.from('edit_proposals').insert(payload);
  if (error) {
    throw new Error(error.message);
  }
  return proposalId;
}

export async function fetchProposals(user: UserProfile | null): Promise<EditProposal[]> {
  if (!user || !isSupabaseConfigured || !supabase) return [];
  const isStaff = user.role === 'admin' || user.role === 'moderator';

  const baseQuery = supabase
    .from('edit_proposals')
    .select('*')
    .order('created_at', { ascending: false });

  const { data, error } = isStaff
    ? await baseQuery.limit(100)
    : await baseQuery.eq('author_uid', user.uid).limit(50);

  if (error) {
    throw new Error(error.message);
  }
  return ((data || []) as ProposalRow[]).map(mapProposalRow);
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
  const client = requireSupabase();
  const xpReward = XP_REWARDS[proposal.type] || 120;
  const weekKey = getCurrentWeekKey();

  const [existingLyricRes, authorRes] = await Promise.all([
    client.from('lyrics').select('*').eq('song_id', proposal.songId).maybeSingle<LyricRow>(),
    client.from('profiles').select('*').eq('uid', proposal.authorUid).maybeSingle<ProfileRow>(),
  ]);

  if (existingLyricRes.error) {
    throw new Error(existingLyricRes.error.message);
  }

  const existingSong = existingLyricRes.data ? mapLyricRow(existingLyricRes.data) : undefined;

  const mergedCredits: SongCredits = sanitizeCredits({
    writers: proposal.proposedCredits?.writers?.length
      ? proposal.proposedCredits.writers
      : existingSong?.credits?.writers || baseSong?.credits.writers || [],
    producers: proposal.proposedCredits?.producers?.length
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

  const primaryAlbumId = (existingSong?.albumId || baseSong?.albumId || proposal.albumId || 'custom').slice(
    0,
    100
  );
  const albumIds = sanitizeAlbumIds(
    primaryAlbumId,
    proposal.albumIds?.length
      ? proposal.albumIds
      : existingSong?.albumIds?.length
      ? existingSong.albumIds
      : baseSong?.albumIds
  );

  const nextSections =
    proposal.proposedSections && proposal.proposedSections.length > 0
      ? sanitizeSections(proposal.proposedSections)
      : existingSong?.sections
      ? sanitizeSections(existingSong.sections)
      : undefined;

  const lyricUpsert = {
    song_id: proposal.songId,
    title_en: (existingSong?.titleEn || baseSong?.titleEn || proposal.songTitle).slice(0, 140),
    title_kr: (existingSong?.titleKr || baseSong?.titleKr || proposal.songTitleKr || '').slice(0, 140),
    album_id: primaryAlbumId,
    album_ids: albumIds,
    album_title: (existingSong?.albumTitle || baseSong?.albumTitle || proposal.albumTitle || 'Community Submission').slice(
      0,
      140
    ),
    track_number: existingSong?.trackNumber ?? baseSong?.trackNumber ?? null,
    release_date: (existingSong?.releaseDate || baseSong?.releaseDate || proposal.releaseDate || '').slice(0, 40),
    year: existingSong?.year ?? baseSong?.year ?? null,
    unit: (existingSong?.unit || baseSong?.unit || proposal.unit || '').slice(0, 100),
    is_custom: proposal.type === 'new_song' ? true : Boolean(existingSong?.isCustom),
    hidden: Boolean(existingSong?.hidden),
    locked: Boolean(existingSong?.locked),
    completed: Boolean(existingSong?.completed),
    view_count: existingSong?.viewCount ?? 0,
    cover_url: (existingSong?.coverUrl || '').slice(0, 500),
    spotify_url: (existingSong?.spotifyUrl || '').slice(0, 300),
    credits: mergedCredits,
    sections: nextSections || [],
    submitted_by_uid: existingSong?.submittedByUid || proposal.authorUid,
    submitted_by_name: (existingSong?.submittedByName || proposal.authorName).slice(0, 60),
    updated_by_uid: reviewer.uid,
    updated_at: new Date().toISOString(),
  };

  const { error: propErr } = await client
    .from('edit_proposals')
    .update({
      status: 'approved',
      reviewer_uid: reviewer.uid,
      reviewer_name: reviewer.displayName.slice(0, 60),
      review_note: (note || 'Approved by moderation team').slice(0, 400),
      xp_awarded: xpReward,
      updated_at: new Date().toISOString(),
    })
    .eq('proposal_id', proposal.proposalId);

  if (propErr) {
    throw new Error(propErr.message);
  }

  const { data: savedLyric, error: lyricErr } = await client
    .from('lyrics')
    .upsert(lyricUpsert, { onConflict: 'song_id' })
    .select('*')
    .single<LyricRow>();

  if (lyricErr) {
    throw new Error(lyricErr.message);
  }

  let authorPatch: ApproveProposalResult['authorPatch'] = null;
  if (authorRes.data) {
    const authorData = mapProfileRow(authorRes.data);
    const isSameWeek = authorData.weekKey === weekKey;
    authorPatch = {
      uid: proposal.authorUid,
      xp: Math.min(10000000, (authorData.xp || 0) + xpReward),
      weeklyXp: Math.min(1000000, isSameWeek ? (authorData.weeklyXp || 0) + xpReward : xpReward),
      weekKey,
      approvedEdits: Math.min(
        100000,
        (authorData.approvedEdits || 0) + (proposal.type === 'new_song' ? 0 : 1)
      ),
      songsSubmitted: Math.min(
        100000,
        (authorData.songsSubmitted || 0) + (proposal.type === 'new_song' ? 1 : 0)
      ),
    };

    const { error: xpErr } = await client
      .from('profiles')
      .update({
        xp: authorPatch.xp,
        weekly_xp: authorPatch.weeklyXp,
        week_key: authorPatch.weekKey,
        approved_edits: authorPatch.approvedEdits,
        songs_submitted: authorPatch.songsSubmitted,
      })
      .eq('uid', proposal.authorUid);

    if (xpErr) {
      console.warn('Could not award proposal author XP:', xpErr.message);
    }
  }

  return {
    xpReward,
    override: mapLyricRow(savedLyric),
    authorPatch,
  };
}

export async function rejectProposal(
  proposal: EditProposal,
  reviewer: UserProfile,
  note: string
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('edit_proposals')
    .update({
      status: 'rejected',
      reviewer_uid: reviewer.uid,
      reviewer_name: reviewer.displayName.slice(0, 60),
      review_note: (note || 'Needs revision').slice(0, 400),
      xp_awarded: 0,
      updated_at: new Date().toISOString(),
    })
    .eq('proposal_id', proposal.proposalId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function adminReopenProposal(
  proposal: EditProposal,
  adminUser: UserProfile
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('edit_proposals')
    .update({
      status: 'pending',
      reviewer_uid: adminUser.uid,
      reviewer_name: adminUser.displayName.slice(0, 60),
      review_note: 'Re-opened by admin',
      xp_awarded: 0,
      updated_at: new Date().toISOString(),
    })
    .eq('proposal_id', proposal.proposalId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function adminDeleteProposal(proposalId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('edit_proposals').delete().eq('proposal_id', proposalId);
  if (error) {
    throw new Error(error.message);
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
  const client = requireSupabase();
  const { data: existingRow } = await client
    .from('lyrics')
    .select('*')
    .eq('song_id', song.id)
    .maybeSingle<LyricRow>();

  const existing = existingRow ? mapLyricRow(existingRow) : undefined;
  const primaryAlbumId = song.albumId.slice(0, 100);

  const payload = {
    song_id: song.id,
    title_en: song.titleEn.slice(0, 140),
    title_kr: (song.titleKr || '').slice(0, 140),
    album_id: primaryAlbumId,
    album_ids: sanitizeAlbumIds(
      primaryAlbumId,
      existing?.albumIds?.length ? existing.albumIds : song.albumIds
    ),
    album_title: song.albumTitle.slice(0, 140),
    track_number: existing?.trackNumber ?? song.trackNumber ?? null,
    release_date: song.releaseDate.slice(0, 40),
    year: existing?.year ?? song.year ?? null,
    unit: (song.unit || '').slice(0, 100),
    is_custom: Boolean(existing?.isCustom || song.isCustom),
    hidden: Boolean(existing?.hidden ?? song.hidden),
    locked: updates.locked ?? existing?.locked ?? song.locked,
    completed: updates.completed ?? existing?.completed ?? song.completed,
    view_count:
      typeof updates.viewCount === 'number' && Number.isFinite(updates.viewCount)
        ? Math.max(0, Math.min(1000000000, Math.floor(updates.viewCount)))
        : existing?.viewCount ?? 0,
    cover_url: (existing?.coverUrl || '').slice(0, 500),
    spotify_url: (updates.spotifyUrl ?? existing?.spotifyUrl ?? song.spotifyUrl ?? '').slice(0, 300),
    credits: sanitizeCredits(updates.credits ?? existing?.credits ?? song.credits),
    sections: updates.sections
      ? sanitizeSections(updates.sections)
      : existing?.sections
      ? sanitizeSections(existing.sections)
      : [],
    submitted_by_uid: existing?.submittedByUid ?? song.submittedByUid ?? null,
    submitted_by_name: (existing?.submittedByName ?? song.submittedByName ?? '').slice(0, 60),
    updated_by_uid: actor.uid,
    updated_at: new Date().toISOString(),
  };

  const { data: savedRow, error } = await client
    .from('lyrics')
    .upsert(payload, { onConflict: 'song_id' })
    .select('*')
    .single<LyricRow>();

  if (error) {
    throw new Error(error.message);
  }
  return mapLyricRow(savedRow);
}

export async function adminDeleteSongOverride(songId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('lyrics').delete().eq('song_id', songId);
  if (error) {
    throw new Error(error.message);
  }
}

export async function setUserRole(
  targetUser: UserProfile,
  newRole: UserRole
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from('profiles')
    .update({ role: newRole })
    .eq('uid', targetUser.uid);

  if (error) {
    throw new Error(error.message);
  }
}

export async function adminUpdateUserStats(
  targetUser: UserProfile,
  updates: {
    xp: number;
    weeklyXp: number;
    approvedEdits?: number;
    songsSubmitted?: number;
    displayName?: string;
  }
): Promise<Partial<UserProfile>> {
  const client = requireSupabase();
  const uid = targetUser.uid;
  const trimmedName =
    updates.displayName !== undefined ? updates.displayName.trim().slice(0, 60) : undefined;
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

  const dbPatch: Record<string, unknown> = {
    xp: safeXp,
    weekly_xp: safeWeeklyXp,
    week_key: safeWeekKey,
    approved_edits: safeApprovedEdits,
    songs_submitted: safeSongsSubmitted,
  };
  if (trimmedName && trimmedName !== targetUser.displayName) {
    dbPatch.display_name = trimmedName;
  }

  const { error } = await client.from('profiles').update(dbPatch).eq('uid', uid);
  if (error) {
    throw new Error(error.message);
  }

  return {
    ...(trimmedName && trimmedName !== targetUser.displayName ? { displayName: trimmedName } : {}),
    xp: safeXp,
    weeklyXp: safeWeeklyXp,
    weekKey: safeWeekKey,
    approvedEdits: safeApprovedEdits,
    songsSubmitted: safeSongsSubmitted,
  };
}

export async function awardStaffContributionXp(
  actor: UserProfile,
  actionType: 'lyric_edit' | 'new_song'
): Promise<Partial<UserProfile> | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const xpReward = XP_REWARDS[actionType] || 120;
  const weekKey = getCurrentWeekKey();

  try {
    const { data: row } = await supabase
      .from('profiles')
      .select('*')
      .eq('uid', actor.uid)
      .maybeSingle<ProfileRow>();

    const current = row ? mapProfileRow(row) : actor;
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

    return await adminUpdateUserStats(current, {
      xp: nextXp,
      weeklyXp: nextWeeklyXp,
      approvedEdits: nextEdits,
      songsSubmitted: nextSongs,
    });
  } catch (err) {
    console.warn('Could not award staff contribution XP:', err);
    return null;
  }
}

export async function adminDeleteUser(uid: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('profiles').delete().eq('uid', uid);
  if (error) {
    throw new Error(error.message);
  }
}

export async function fetchSiteConfig(): Promise<Partial<SiteConfig> | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const { data, error } = await supabase
      .from('site_config')
      .select('*')
      .eq('config_id', 'main')
      .maybeSingle<SiteConfigRow>();
    if (error || !data) return null;
    return {
      siteName: data.site_name,
      heroKicker: data.hero_kicker,
      heroTitle: data.hero_title,
      heroSubtitle: data.hero_subtitle,
      announcement: data.announcement,
      featuredSongId: data.featured_song_id,
      footerText: data.footer_text,
    };
  } catch {
    return null;
  }
}

export async function saveSiteConfig(config: SiteConfig, adminUser: UserProfile): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('site_config').upsert(
    {
      config_id: 'main',
      site_name: config.siteName.trim().slice(0, 60) || 'JYP-NATION ARCHIVE',
      hero_kicker: (config.heroKicker || '').trim().slice(0, 120),
      hero_title: (config.heroTitle || '').trim().slice(0, 160),
      hero_subtitle: (config.heroSubtitle || '').trim().slice(0, 400),
      announcement: (config.announcement || '').trim().slice(0, 240),
      featured_song_id: (config.featuredSongId || '').trim().slice(0, 128),
      footer_text: (config.footerText || '').trim().slice(0, 280),
      updated_by_uid: adminUser.uid,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'config_id' }
  );

  if (error) {
    throw new Error(error.message);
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
  const client = requireSupabase();
  const safeId = slugifyId(songInput.songId);
  const { data: existingRow } = await client
    .from('lyrics')
    .select('*')
    .eq('song_id', safeId)
    .maybeSingle<LyricRow>();

  const existing = existingRow ? mapLyricRow(existingRow) : undefined;
  const primaryAlbumId = (songInput.albumId || 'custom').trim().slice(0, 100);

  const payload = {
    song_id: safeId,
    title_en: songInput.titleEn.trim().slice(0, 140),
    title_kr: (songInput.titleKr || '').trim().slice(0, 140),
    album_id: primaryAlbumId,
    album_ids: sanitizeAlbumIds(primaryAlbumId, songInput.albumIds),
    album_title: (songInput.albumTitle || 'Custom Release').trim().slice(0, 140),
    track_number:
      typeof songInput.trackNumber === 'number' && Number.isFinite(songInput.trackNumber)
        ? Math.max(0, Math.min(999, Math.floor(songInput.trackNumber)))
        : existing?.trackNumber ?? null,
    release_date: (songInput.releaseDate || '').trim().slice(0, 40),
    year:
      typeof songInput.year === 'number' && Number.isFinite(songInput.year)
        ? Math.max(2010, Math.min(2100, Math.floor(songInput.year)))
        : existing?.year ?? null,
    unit: (songInput.unit || '').trim().slice(0, 100),
    cover_url: (songInput.coverUrl || '').trim().slice(0, 500),
    spotify_url: (songInput.spotifyUrl ?? existing?.spotifyUrl ?? '').trim().slice(0, 300),
    is_custom: Boolean(songInput.isCustom ?? existing?.isCustom),
    hidden: Boolean(songInput.hidden),
    locked: Boolean(songInput.locked),
    completed: Boolean(songInput.completed),
    view_count: Math.max(
      0,
      Math.min(1000000000, Math.floor(Number.isFinite(songInput.viewCount) ? songInput.viewCount : 0))
    ),
    credits: sanitizeCredits(songInput.credits),
    sections:
      songInput.sections && songInput.sections.length > 0
        ? sanitizeSections(songInput.sections)
        : existing?.sections
        ? sanitizeSections(existing.sections)
        : [],
    submitted_by_uid: existing?.submittedByUid ?? adminUser.uid,
    submitted_by_name: (existing?.submittedByName ?? adminUser.displayName).slice(0, 60),
    updated_by_uid: adminUser.uid,
    updated_at: new Date().toISOString(),
  };

  const { data: savedRow, error } = await client
    .from('lyrics')
    .upsert(payload, { onConflict: 'song_id' })
    .select('*')
    .single<LyricRow>();

  if (error) {
    throw new Error(error.message);
  }
  return mapLyricRow(savedRow);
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
  const client = requireSupabase();
  const { error } = await client
    .from('edit_proposals')
    .update({
      song_title: updates.songTitle.trim().slice(0, 160),
      song_title_kr: (updates.songTitleKr || '').trim().slice(0, 140),
      summary: updates.summary.trim().slice(0, 400),
      status: updates.status,
      review_note: (updates.reviewNote || '').trim().slice(0, 400),
      reviewer_uid: adminUser.uid,
      reviewer_name: adminUser.displayName.slice(0, 60),
      updated_at: new Date().toISOString(),
    })
    .eq('proposal_id', proposalId);

  if (error) {
    throw new Error(error.message);
  }
}
