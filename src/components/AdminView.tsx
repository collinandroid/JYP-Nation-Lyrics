import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
} from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { DEFAULT_SITE_CONFIG, formatViews, getLevelInfo, xpForLevel } from '../lib/constants';
import type {
  EditProposal,
  ProposalStatus,
  SiteConfig,
  Song,
  UserProfile,
  UserRole,
} from '../types';
import { AdminSongModal, type AdminSongSavePayload } from './AdminSongModal';

interface AdminViewProps {
  users: UserProfile[];
  songs: Song[];
  proposals: EditProposal[];
  currentUser: UserProfile | null;
  siteConfig: SiteConfig;
  initialTab?: 'users' | 'songs' | 'queue' | 'site';
  onSaveSiteConfig: (config: SiteConfig) => Promise<void>;
  onChangeRole: (target: UserProfile, role: UserRole) => Promise<void>;
  onUpdateUserStats: (
    target: UserProfile,
    updates: {
      xp: number;
      weeklyXp: number;
      approvedEdits?: number;
      songsSubmitted?: number;
      displayName?: string;
    }
  ) => Promise<void>;
  onDeleteUser: (uid: string) => Promise<void>;
  onToggleLock: (song: Song) => Promise<void>;
  onToggleComplete: (song: Song) => Promise<void>;
  onSetSongViewCount: (song: Song, viewCount: number) => Promise<void>;
  onDeleteSongOverride: (song: Song) => Promise<void>;
  onSaveSongFull: (payload: AdminSongSavePayload) => Promise<void>;
  onOpenSong: (song: Song) => void;
  onApproveProposal: (proposal: EditProposal, note: string) => Promise<void>;
  onRejectProposal: (proposal: EditProposal, note: string) => Promise<void>;
  onReopenProposal: (proposal: EditProposal) => Promise<void>;
  onUpdateProposal: (
    proposalId: string,
    updates: {
      songTitle: string;
      songTitleKr?: string;
      summary: string;
      status: ProposalStatus;
      reviewNote?: string;
    }
  ) => Promise<void>;
  onDeleteProposal: (proposal: EditProposal) => Promise<void>;
  onRefreshAll?: () => Promise<void>;
}

export function AdminView({
  users,
  songs,
  proposals,
  currentUser,
  siteConfig,
  initialTab = 'users',
  onSaveSiteConfig,
  onChangeRole,
  onUpdateUserStats,
  onDeleteUser,
  onToggleLock,
  onToggleComplete,
  onSetSongViewCount,
  onDeleteSongOverride,
  onSaveSongFull,
  onOpenSong,
  onApproveProposal,
  onRejectProposal,
  onReopenProposal,
  onUpdateProposal,
  onDeleteProposal,
  onRefreshAll,
}: AdminViewProps) {
  const [tab, setTab] = useState<'users' | 'songs' | 'queue' | 'site'>(initialTab);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // User editor state
  const [editingUid, setEditingUid] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState('');
  const [levelDraft, setLevelDraft] = useState('0');
  const [xpDraft, setXpDraft] = useState('0');
  const [weeklyDraft, setWeeklyDraft] = useState('0');
  const [editsDraft, setEditsDraft] = useState('0');
  const [songsDraft, setSongsDraft] = useState('0');
  const [syncWeeklyWithXp, setSyncWeeklyWithXp] = useState(true);
  const [editBaseStats, setEditBaseStats] = useState<{ xp: number; weeklyXp: number }>({ xp: 0, weeklyXp: 0 });

  // Songs filter + modal + quick views editor
  const [songQuery, setSongQuery] = useState('');
  const deferredSongQuery = useDeferredValue(songQuery);
  const [songDisplayLimit, setSongDisplayLimit] = useState(40);
  const [editingSongId, setEditingSongId] = useState<string | null>(null);
  const [viewDraft, setViewDraft] = useState('0');
  const [modalSong, setModalSong] = useState<Song | null | 'new'>(null);

  // Proposal inline editor
  const [editingProposalId, setEditingProposalId] = useState<string | null>(null);
  const [propTitleDraft, setPropTitleDraft] = useState('');
  const [propTitleKrDraft, setPropTitleKrDraft] = useState('');
  const [propSummaryDraft, setPropSummaryDraft] = useState('');
  const [propStatusDraft, setPropStatusDraft] = useState<ProposalStatus>('pending');
  const [propNoteDraft, setPropNoteDraft] = useState('');

  // Site Content editor state
  const [configDraft, setConfigDraft] = useState<SiteConfig>(siteConfig);

  useEffect(() => {
    setConfigDraft(siteConfig);
  }, [siteConfig]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setSongDisplayLimit(40);
  }, [deferredSongQuery]);

  const matchingSongs = useMemo(() => {
    const q = deferredSongQuery.trim().toLowerCase();
    if (!q) return songs;
    return songs.filter(
      (s) =>
        s.titleEn.toLowerCase().includes(q) ||
        (s.titleKr && s.titleKr.toLowerCase().includes(q)) ||
        s.albumTitle.toLowerCase().includes(q)
    );
  }, [songs, deferredSongQuery]);

  const filteredSongs = useMemo(
    () => matchingSongs.slice(0, songDisplayLimit),
    [matchingSongs, songDisplayLimit]
  );

  const featuredOptions = useMemo(() => {
    return [...songs].sort((a, b) => a.titleEn.localeCompare(b.titleEn));
  }, [songs]);

  const isAdmin = currentUser?.role === 'admin';
  const isStaff = isAdmin || currentUser?.role === 'moderator';

  if (!currentUser || !isStaff) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-400" />
        <h1 className="mt-4 font-display text-4xl font-extrabold uppercase text-white">
          Staff Access Only
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Sign in with an authorized Administrator or Moderator account to manage user levels, the song catalog, and the moderation queue.
        </p>
      </div>
    );
  }

  const effectiveTab = !isAdmin && tab === 'site' ? 'users' : tab;

  const visibleTabs: Array<{ id: 'users' | 'songs' | 'queue' | 'site'; label: string }> = [
    { id: 'users', label: `Users & Levels (${users.length})` },
    { id: 'songs', label: `Songs (${songs.length})` },
    { id: 'queue', label: `Queue (${proposals.length})` },
    ...(isAdmin ? ([{ id: 'site', label: 'Site Content' }] as const) : []),
  ];

  const runAction = async (key: string, fn: () => Promise<void>, successText: string) => {
    setBusyKey(key);
    setMessage(null);
    setErrorMsg(null);
    try {
      await fn();
      setMessage(successText);
    } catch (err) {
      let readable = 'Action failed.';
      if (err instanceof Error) {
        try {
          const parsed = JSON.parse(err.message) as { error?: string; path?: string };
          readable = parsed.error ? `${parsed.error}${parsed.path ? ` (${parsed.path})` : ''}` : err.message;
        } catch {
          readable = err.message;
        }
      }
      setErrorMsg(readable);
    } finally {
      setBusyKey(null);
    }
  };

  const applyTargetXpFromLevel = (nextLv: number) => {
    const clampedLv = Math.max(0, Math.min(50, nextLv));
    const nextXp = xpForLevel(clampedLv);
    setLevelDraft(String(clampedLv));
    setXpDraft(String(nextXp));
    if (syncWeeklyWithXp) {
      const gained = Math.max(0, nextXp - editBaseStats.xp);
      setWeeklyDraft(String(Math.min(1000000, editBaseStats.weeklyXp + gained)));
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#FACC15]">
            {isAdmin ? 'Full Admin Console' : 'Moderator Staff Console'}
          </p>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
            {isAdmin ? 'Site Control Center' : 'Moderation & Level Control'}
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            {isAdmin
              ? 'Edit site branding, hero text, songs, lyrics, users, roles, levels, XP, and every queue submission live.'
              : 'Adjust contributor levels (Lv. 0–50) and XP, manage songs & lyrics, and review moderation queue submissions live.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-md bg-white/5 p-1 overflow-x-auto">
            {visibleTabs.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`rounded px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  effectiveTab === item.id
                    ? 'bg-white text-[#0B0B0D]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          {onRefreshAll && (
            <button
              type="button"
              disabled={busyKey === 'refresh'}
              onClick={() =>
                runAction('refresh', () => onRefreshAll(), 'Synced latest data from Firestore.')
              }
              title="Refresh latest data from other moderators"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busyKey === 'refresh' ? 'animate-spin' : ''}`} />
              Sync
            </button>
          )}
        </div>
      </div>

      {message && (
        <div className="mt-6 rounded-lg border border-[#4ADE80]/30 bg-[#4ADE80]/10 px-4 py-3 text-sm text-[#4ADE80]">
          {message}
        </div>
      )}
      {errorMsg && (
        <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {errorMsg}
        </div>
      )}

      {/* TAB 1: USERS, LEVELS, XP, STATS, ROLES */}
      {effectiveTab === 'users' && (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#121216] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs font-medium text-zinc-400 uppercase tracking-wider">
                  <th className="py-3.5 pl-5 pr-3">User</th>
                  <th className="py-3.5 px-3">Level &amp; Stats</th>
                  <th className="py-3.5 px-3">Role</th>
                  <th className="py-3.5 pl-3 pr-5 text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {users.map((u) => {
                  const info = getLevelInfo(u.xp || 0);
                  const isSelf = u.uid === currentUser.uid;
                  const isEditing = editingUid === u.uid;
                  const canEditLevelStats = isAdmin || u.role !== 'admin';
                  const draftInfo = getLevelInfo(Number(xpDraft) || 0);
                  return (
                    <tr key={u.uid} className="hover:bg-white/[0.03]">
                      <td className="py-3.5 pl-5 pr-3 align-top">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0">
                            {u.displayName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-white">
                              {u.displayName}{' '}
                              {isSelf && <span className="text-xs text-[#FF7A00]">(You)</span>}
                            </p>
                            <p className="font-mono-tabular text-[11px] text-zinc-500 truncate max-w-[160px]">
                              {u.uid}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-top">
                        {isEditing ? (
                          <div className="space-y-2.5 max-w-lg">
                            {isAdmin && (
                              <input
                                type="text"
                                value={nameDraft}
                                onChange={(e) => setNameDraft(e.target.value)}
                                placeholder="Display Name"
                                className="w-full rounded border border-white/20 bg-black/50 px-2.5 py-1 text-xs text-white"
                              />
                            )}
                            <div className="flex flex-wrap items-center gap-2 rounded-md border border-white/10 bg-black/30 p-2 text-[11px] text-zinc-300">
                              <span className="font-semibold text-[#FACC15]">Set Level (0–50):</span>
                              <button
                                type="button"
                                onClick={() => applyTargetXpFromLevel((Number(levelDraft) || 0) - 1)}
                                className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-bold text-white hover:bg-white/10 cursor-pointer"
                              >
                                -1
                              </button>
                              <select
                                aria-label="Select user level"
                                value={levelDraft}
                                onChange={(e) => applyTargetXpFromLevel(Number(e.target.value) || 0)}
                                className="rounded border border-white/20 bg-[#0F0F13] px-2 py-1 text-xs text-white font-mono-tabular"
                              >
                                {Array.from({ length: 51 }, (_, lv) => {
                                  const minXp = xpForLevel(lv);
                                  const lvTier = getLevelInfo(minXp).tier;
                                  return (
                                    <option key={lv} value={String(lv)}>
                                      Lv.{lv} · {lvTier} ({minXp.toLocaleString()} XP)
                                    </option>
                                  );
                                })}
                              </select>
                              <button
                                type="button"
                                onClick={() => applyTargetXpFromLevel((Number(levelDraft) || 0) + 1)}
                                className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-bold text-white hover:bg-white/10 cursor-pointer"
                              >
                                +1
                              </button>
                              <span
                                className="ml-auto font-mono-tabular font-semibold"
                                style={{ color: draftInfo.tierColor }}
                              >
                                Preview: Lv.{draftInfo.level} ({draftInfo.tier})
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                              <label>
                                XP:
                                <input
                                  type="number"
                                  min={0}
                                  max={10000000}
                                  value={xpDraft}
                                  onFocus={(e) => e.currentTarget.select()}
                                  onChange={(e) => {
                                    const raw = e.target.value;
                                    const nextXp = Math.max(0, Number(raw) || 0);
                                    setXpDraft(raw);
                                    setLevelDraft(String(getLevelInfo(nextXp).level));
                                    if (syncWeeklyWithXp) {
                                      const gained = Math.max(0, nextXp - editBaseStats.xp);
                                      setWeeklyDraft(String(Math.min(1000000, editBaseStats.weeklyXp + gained)));
                                    }
                                  }}
                                  className="ml-1 w-24 rounded border border-white/20 bg-black/50 px-1.5 py-1 text-xs text-white"
                                />
                              </label>
                              <label>
                                Week:
                                <input
                                  type="number"
                                  min={0}
                                  max={1000000}
                                  value={weeklyDraft}
                                  onFocus={(e) => e.currentTarget.select()}
                                  onChange={(e) => setWeeklyDraft(e.target.value)}
                                  className="ml-1 w-20 rounded border border-white/20 bg-black/50 px-1.5 py-1 text-xs text-white"
                                />
                              </label>
                              <label>
                                Edits:
                                <input
                                  type="number"
                                  min={0}
                                  max={100000}
                                  value={editsDraft}
                                  onFocus={(e) => e.currentTarget.select()}
                                  onChange={(e) => setEditsDraft(e.target.value)}
                                  className="ml-1 w-14 rounded border border-white/20 bg-black/50 px-1.5 py-1 text-xs text-white"
                                />
                              </label>
                              <label>
                                Songs:
                                <input
                                  type="number"
                                  min={0}
                                  max={100000}
                                  value={songsDraft}
                                  onFocus={(e) => e.currentTarget.select()}
                                  onChange={(e) => setSongsDraft(e.target.value)}
                                  className="ml-1 w-14 rounded border border-white/20 bg-black/50 px-1.5 py-1 text-xs text-white"
                                />
                              </label>
                            </div>
                            <label className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={syncWeeklyWithXp}
                                onChange={(e) => setSyncWeeklyWithXp(e.target.checked)}
                                className="rounded border-white/20 accent-[#22C55E]"
                              />
                              <span>Sync XP gains to Weekly Leaderboard XP</span>
                            </label>
                            <div className="flex items-center gap-2">
                              <button
                                disabled={busyKey === `xp-${u.uid}`}
                                onClick={() =>
                                  runAction(
                                    `xp-${u.uid}`,
                                    async () => {
                                      await onUpdateUserStats(u, {
                                        ...(isAdmin ? { displayName: nameDraft } : {}),
                                        xp: Number(xpDraft) || 0,
                                        weeklyXp: Number(weeklyDraft) || 0,
                                        approvedEdits: Number(editsDraft) || 0,
                                        songsSubmitted: Number(songsDraft) || 0,
                                      });
                                      setEditingUid(null);
                                    },
                                    `Saved Lv.${draftInfo.level} (${(Number(xpDraft) || 0).toLocaleString()} XP, ${(Number(weeklyDraft) || 0).toLocaleString()} Weekly XP) for ${isAdmin ? nameDraft || u.displayName : u.displayName}.`
                                  )
                                }
                                className="rounded bg-[#22C55E] px-2.5 py-1 text-xs font-bold text-[#052E16] cursor-pointer"
                              >
                                {busyKey === `xp-${u.uid}` ? 'Saving...' : 'Save'}
                              </button>
                              <button
                                onClick={() => setEditingUid(null)}
                                className="rounded border border-white/15 px-2.5 py-1 text-xs text-zinc-300 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                            {errorMsg && (
                              <p className="text-[11px] text-red-300">{errorMsg}</p>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-tabular text-xs text-zinc-300">
                              <strong style={{ color: info.tierColor }}>Lv.{info.level}</strong> · {info.tier} · {(u.xp || 0).toLocaleString()} XP (Wk:{' '}
                              {(u.weeklyXp || 0).toLocaleString()}) · {u.approvedEdits || 0} edits ·{' '}
                              {u.songsSubmitted || 0} songs
                            </span>
                            {canEditLevelStats && (
                              <button
                                onClick={() => {
                                  const baseXp = u.xp || 0;
                                  const baseWeekly = u.weeklyXp || 0;
                                  setErrorMsg(null);
                                  setMessage(null);
                                  setEditingUid(u.uid);
                                  setEditBaseStats({ xp: baseXp, weeklyXp: baseWeekly });
                                  setNameDraft(u.displayName);
                                  setLevelDraft(String(info.level));
                                  setXpDraft(String(baseXp));
                                  setWeeklyDraft(String(baseWeekly));
                                  setEditsDraft(String(u.approvedEdits || 0));
                                  setSongsDraft(String(u.songsSubmitted || 0));
                                }}
                                className="text-[11px] font-medium text-[#38BDF8] hover:underline cursor-pointer"
                              >
                                Edit Level / Stats
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 align-top">
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold capitalize ${
                            u.role === 'admin'
                              ? 'text-[#FF7A00]'
                              : u.role === 'moderator'
                              ? 'text-[#FACC15]'
                              : 'text-zinc-400'
                          }`}
                        >
                          {u.role !== 'user' && <ShieldCheck className="h-3.5 w-3.5" />}
                          {u.role}
                        </span>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right align-top">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {isAdmin &&
                            !isSelf &&
                            (['user', 'moderator', 'admin'] as UserRole[]).map((roleOption) => (
                              <button
                                key={roleOption}
                                disabled={busyKey === `role-${u.uid}` || u.role === roleOption}
                                onClick={() =>
                                  runAction(
                                    `role-${u.uid}`,
                                    () => onChangeRole(u, roleOption),
                                    `Updated ${u.displayName} to ${roleOption}.`
                                  )
                                }
                                className={`rounded px-2 py-1 text-xs font-medium capitalize border transition-colors cursor-pointer disabled:opacity-40 ${
                                  u.role === roleOption
                                    ? 'border-white/40 bg-white/15 text-white'
                                    : 'border-white/10 text-zinc-400 hover:bg-white/10 hover:text-white'
                                }`}
                              >
                                {roleOption}
                              </button>
                            ))}
                          {isAdmin && !isSelf && (
                            <button
                              disabled={busyKey === `del-${u.uid}`}
                              onClick={() =>
                                runAction(
                                  `del-${u.uid}`,
                                  () => onDeleteUser(u.uid),
                                  `Removed user profile ${u.displayName}.`
                                )
                              }
                              title="Delete user profile"
                              className="rounded border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {!isAdmin && canEditLevelStats && !isEditing && (
                            <button
                              type="button"
                              onClick={() => {
                                const baseXp = u.xp || 0;
                                const baseWeekly = u.weeklyXp || 0;
                                setErrorMsg(null);
                                setMessage(null);
                                setEditingUid(u.uid);
                                setEditBaseStats({ xp: baseXp, weeklyXp: baseWeekly });
                                setNameDraft(u.displayName);
                                setLevelDraft(String(info.level));
                                setXpDraft(String(baseXp));
                                setWeeklyDraft(String(baseWeekly));
                                setEditsDraft(String(u.approvedEdits || 0));
                                setSongsDraft(String(u.songsSubmitted || 0));
                              }}
                              className="rounded border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2.5 py-1 text-xs font-medium text-[#38BDF8] hover:bg-[#38BDF8]/20 cursor-pointer"
                            >
                              Change Level
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ALL SONGS FULL CONTROL */}
      {effectiveTab === 'songs' && (
        <div className="mt-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={songQuery}
                onChange={(e) => setSongQuery(e.target.value)}
                placeholder="Search any song to edit, lock, hide, or delete..."
                className="w-full rounded-md border border-white/15 bg-[#121216] pl-9 pr-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#22C55E] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setModalSong('new')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#22C55E] px-4 py-2 text-xs font-bold text-[#052E16] hover:bg-[#16A34A] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add New Song Live
            </button>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#121216] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    <th className="py-3.5 pl-5 pr-3">Song</th>
                    <th className="py-3.5 px-3">Views</th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 pl-3 pr-5 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-sm">
                  {filteredSongs.map((song) => {
                    const editingViews = editingSongId === song.id;
                    return (
                      <tr key={song.id} className={`hover:bg-white/[0.03] ${song.hidden ? 'opacity-60' : ''}`}>
                        <td className="py-3 pl-5 pr-3">
                          <button
                            onClick={() => onOpenSong(song)}
                            className="text-left hover:text-[#FF7A00] cursor-pointer"
                          >
                            <p className="font-semibold text-white">
                              {song.titleKr ? `${song.titleKr} (${song.titleEn})` : song.titleEn}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {song.albumTitle}
                              {song.isCustom ? ' · Community Song' : ''}
                            </p>
                          </button>
                        </td>
                        <td className="py-3 px-3">
                          {editingViews ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                value={viewDraft}
                                onChange={(e) => setViewDraft(e.target.value)}
                                className="w-24 rounded border border-white/20 bg-black/50 px-2 py-1 text-xs text-white font-mono-tabular"
                              />
                              <button
                                onClick={() =>
                                  runAction(
                                    `vw-${song.id}`,
                                    async () => {
                                      await onSetSongViewCount(song, Number(viewDraft) || 0);
                                      setEditingSongId(null);
                                    },
                                    `Updated view count override for ${song.titleEn}.`
                                  )
                                }
                                className="rounded bg-[#22C55E] px-2 py-1 text-xs font-bold text-[#052E16] cursor-pointer"
                              >
                                Set
                              </button>
                              <button
                                onClick={() => setEditingSongId(null)}
                                className="text-xs text-zinc-400 hover:text-white cursor-pointer"
                              >
                                ×
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2 font-mono-tabular text-xs text-zinc-300">
                              <Eye className="h-3.5 w-3.5 text-zinc-500" />
                              {formatViews(song.viewCount)}
                              <button
                                onClick={() => {
                                  setEditingSongId(song.id);
                                  setViewDraft(String(song.viewCount || 0));
                                }}
                                className="text-[11px] text-[#38BDF8] hover:underline font-sans cursor-pointer"
                              >
                                Set
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-xs whitespace-nowrap">
                          <span className={song.completed ? 'text-[#4ADE80]' : 'text-zinc-500'}>
                            {song.completed ? 'Complete' : 'Open'}
                          </span>
                          {song.locked && (
                            <span className="ml-2 text-[#FACC15]">· Locked</span>
                          )}
                          {song.hidden && (
                            <span className="ml-2 inline-flex items-center gap-1 text-[#FF85C0]">
                              · <EyeOff className="h-3 w-3" /> Hidden
                            </span>
                          )}
                        </td>
                        <td className="py-3 pl-3 pr-5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setModalSong(song)}
                              className="inline-flex items-center gap-1 rounded border border-[#FACC15]/40 bg-[#FACC15]/10 px-2.5 py-1 text-xs font-medium text-[#FACC15] hover:bg-[#FACC15]/20 cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                            <button
                              disabled={busyKey === `lk-${song.id}`}
                              onClick={() =>
                                runAction(
                                  `lk-${song.id}`,
                                  () => onToggleLock(song),
                                  `${song.locked ? 'Unlocked' : 'Locked'} ${song.titleEn}.`
                                )
                              }
                              className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/10 cursor-pointer"
                            >
                              {song.locked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                              {song.locked ? 'Unlock' : 'Lock'}
                            </button>
                            <button
                              disabled={busyKey === `cp-${song.id}`}
                              onClick={() =>
                                runAction(
                                  `cp-${song.id}`,
                                  () => onToggleComplete(song),
                                  `Marked ${song.titleEn} as ${song.completed ? 'open' : 'complete'}.`
                                )
                              }
                              className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/10 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              {song.completed ? 'Open' : 'Done'}
                            </button>
                            {isAdmin && (
                              <button
                                disabled={busyKey === `rm-${song.id}`}
                                onClick={() =>
                                  runAction(
                                    `rm-${song.id}`,
                                    () => onDeleteSongOverride(song),
                                    `Deleted/reset database record for ${song.titleEn}.`
                                  )
                                }
                                title={song.isCustom ? 'Delete custom song' : 'Reset song overrides to default'}
                                className="rounded border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {matchingSongs.length > filteredSongs.length && (
              <div className="border-t border-white/10 p-3 text-center">
                <button
                  type="button"
                  onClick={() => setSongDisplayLimit((n) => n + 60)}
                  className="rounded-md border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 cursor-pointer"
                >
                  Show More ({matchingSongs.length - filteredSongs.length} remaining)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FULL QUEUE CONTROL WITH INLINE EDIT */}
      {effectiveTab === 'queue' && (
        <div className="mt-8 space-y-3">
          {proposals.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#121216] p-8 text-center text-sm text-zinc-400">
              No proposals in the queue yet.
            </div>
          ) : (
            proposals.map((p) => {
              const isEditing = editingProposalId === p.proposalId;
              return (
                <div
                  key={p.proposalId}
                  className="rounded-xl border border-white/10 bg-[#121216] p-4 space-y-3"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={propTitleDraft}
                          onChange={(e) => setPropTitleDraft(e.target.value)}
                          placeholder="Song title"
                          className="rounded border border-white/20 bg-black/50 px-3 py-1.5 text-sm text-white"
                        />
                        <input
                          type="text"
                          value={propTitleKrDraft}
                          onChange={(e) => setPropTitleKrDraft(e.target.value)}
                          placeholder="Hangul title (optional)"
                          className="rounded border border-white/20 bg-black/50 px-3 py-1.5 text-sm text-white"
                        />
                      </div>
                      <input
                        type="text"
                        value={propSummaryDraft}
                        onChange={(e) => setPropSummaryDraft(e.target.value)}
                        placeholder="Summary"
                        className="w-full rounded border border-white/20 bg-black/50 px-3 py-1.5 text-sm text-white"
                      />
                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          value={propStatusDraft}
                          onChange={(e) => setPropStatusDraft(e.target.value as ProposalStatus)}
                          className="rounded border border-white/20 bg-black/60 px-3 py-1.5 text-xs text-white"
                        >
                          <option value="pending">pending</option>
                          <option value="approved">approved</option>
                          <option value="rejected">rejected</option>
                        </select>
                        <input
                          type="text"
                          value={propNoteDraft}
                          onChange={(e) => setPropNoteDraft(e.target.value)}
                          placeholder="Reviewer note"
                          className="flex-1 min-w-[200px] rounded border border-white/20 bg-black/50 px-3 py-1.5 text-xs text-white"
                        />
                        <button
                          disabled={busyKey === p.proposalId}
                          onClick={() =>
                            runAction(
                              p.proposalId,
                              async () => {
                                await onUpdateProposal(p.proposalId, {
                                  songTitle: propTitleDraft,
                                  songTitleKr: propTitleKrDraft,
                                  summary: propSummaryDraft,
                                  status: propStatusDraft,
                                  reviewNote: propNoteDraft,
                                });
                                setEditingProposalId(null);
                              },
                              `Updated proposal "${propTitleDraft}".`
                            )
                          }
                          className="rounded bg-[#22C55E] px-3 py-1.5 text-xs font-bold text-[#052E16] cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingProposalId(null)}
                          className="rounded border border-white/20 px-3 py-1.5 text-xs text-zinc-300 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="font-mono-tabular text-[11px] uppercase text-zinc-400">
                          {p.type.replace('_', ' ')} · {p.status} · by {p.authorName}
                        </p>
                        <p className="font-semibold text-white">
                          {p.songTitleKr ? `${p.songTitleKr} (${p.songTitle})` : p.songTitle}
                        </p>
                        <p className="text-xs text-zinc-400">{p.summary}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProposalId(p.proposalId);
                              setPropTitleDraft(p.songTitle);
                              setPropTitleKrDraft(p.songTitleKr || '');
                              setPropSummaryDraft(p.summary);
                              setPropStatusDraft(p.status);
                              setPropNoteDraft(p.reviewNote || '');
                            }}
                            className="inline-flex items-center gap-1 rounded border border-[#FACC15]/40 bg-[#FACC15]/10 px-2.5 py-1.5 text-xs font-medium text-[#FACC15] cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>
                        )}
                        {p.status === 'pending' && (
                          <>
                            <button
                              disabled={busyKey === p.proposalId}
                              onClick={() =>
                                runAction(
                                  p.proposalId,
                                  () => onApproveProposal(p, 'Approved via Staff Console'),
                                  `Approved ${p.songTitle}.`
                                )
                              }
                              className="rounded bg-[#4ADE80] px-2.5 py-1.5 text-xs font-semibold text-[#0B0B0D] cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              disabled={busyKey === p.proposalId}
                              onClick={() =>
                                runAction(
                                  p.proposalId,
                                  () => onRejectProposal(p, 'Rejected via Staff Console'),
                                  `Rejected ${p.songTitle}.`
                                )
                              }
                              className="rounded border border-red-500/40 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-300 cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {isAdmin && p.status !== 'pending' && (
                          <button
                            disabled={busyKey === p.proposalId}
                            onClick={() =>
                              runAction(
                                p.proposalId,
                                () => onReopenProposal(p),
                                `Re-opened ${p.songTitle}.`
                              )
                            }
                            className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-200 cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            Re-open
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            disabled={busyKey === p.proposalId}
                            onClick={() =>
                              runAction(
                                p.proposalId,
                                () => onDeleteProposal(p),
                                `Deleted proposal ${p.songTitle}.`
                              )
                            }
                            className="rounded border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: GLOBAL SITE CONTENT EDITOR */}
      {isAdmin && effectiveTab === 'site' && (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#121216] p-6 space-y-5 max-w-3xl">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Global Site Content &amp; Branding
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Changes save directly to Firestore and update immediately for all visitors.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 text-xs text-zinc-400">
              <span>Site Name (Header &amp; Footer)</span>
              <input
                type="text"
                value={configDraft.siteName}
                onChange={(e) => setConfigDraft({ ...configDraft, siteName: e.target.value })}
                className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-xs text-zinc-400">
              <span>Featured Hero Song</span>
              <select
                value={configDraft.featuredSongId}
                onChange={(e) =>
                  setConfigDraft({ ...configDraft, featuredSongId: e.target.value })
                }
                className="w-full rounded-md border border-white/15 bg-black/60 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
              >
                {featuredOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.titleKr ? `${s.titleKr} (${s.titleEn})` : s.titleEn} — {s.albumTitle}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-xs text-zinc-400">
            <span>Site-Wide Announcement Banner (leave blank to hide)</span>
            <input
              type="text"
              value={configDraft.announcement}
              onChange={(e) => setConfigDraft({ ...configDraft, announcement: e.target.value })}
              placeholder="e.g., Welcome STAY, ONCE, MIDZY & NSWER! New lyrics are now open for editing."
              className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
            />
          </label>

          <label className="block space-y-1 text-xs text-zinc-400">
            <span>Hero Kicker (small uppercase line above heading)</span>
            <input
              type="text"
              value={configDraft.heroKicker}
              onChange={(e) => setConfigDraft({ ...configDraft, heroKicker: e.target.value })}
              className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
            />
          </label>

          <label className="block space-y-1 text-xs text-zinc-400">
            <span>Hero Heading</span>
            <input
              type="text"
              value={configDraft.heroTitle}
              onChange={(e) => setConfigDraft({ ...configDraft, heroTitle: e.target.value })}
              className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
            />
          </label>

          <label className="block space-y-1 text-xs text-zinc-400">
            <span>Hero Subtitle</span>
            <textarea
              rows={3}
              value={configDraft.heroSubtitle}
              onChange={(e) => setConfigDraft({ ...configDraft, heroSubtitle: e.target.value })}
              className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
            />
          </label>

          <label className="block space-y-1 text-xs text-zinc-400">
            <span>Footer Copy</span>
            <input
              type="text"
              value={configDraft.footerText}
              onChange={(e) => setConfigDraft({ ...configDraft, footerText: e.target.value })}
              className="w-full rounded-md border border-white/15 bg-black/40 px-3 py-2 text-sm text-white focus:border-[#22C55E] focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={busyKey === 'site-save'}
              onClick={() =>
                runAction(
                  'site-save',
                  () => onSaveSiteConfig(configDraft),
                  'Site content saved live for all visitors!'
                )
              }
              className="rounded-full bg-[#22C55E] px-6 py-2.5 text-sm font-bold text-[#052E16] hover:bg-[#16A34A] disabled:opacity-50 cursor-pointer"
            >
              {busyKey === 'site-save' ? 'Saving...' : 'Save Site Content'}
            </button>
            <button
              type="button"
              onClick={() => setConfigDraft(DEFAULT_SITE_CONFIG)}
              className="rounded-full border border-white/20 px-4 py-2.5 text-xs font-medium text-zinc-300 hover:bg-white/10 cursor-pointer"
            >
              Reset Defaults
            </button>
          </div>
        </div>
      )}

      {/* Full Song Create / Edit Modal */}
      {modalSong !== null && (
        <AdminSongModal
          song={modalSong === 'new' ? null : modalSong}
          onClose={() => setModalSong(null)}
          onSave={async (payload) => {
            await onSaveSongFull(payload);
            setMessage(
              modalSong === 'new'
                ? `Published "${payload.titleEn}" live!`
                : `Saved all changes for "${payload.titleEn}".`
            );
          }}
        />
      )}
    </div>
  );
}
