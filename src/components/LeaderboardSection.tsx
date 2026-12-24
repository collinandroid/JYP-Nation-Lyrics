import { Award, ShieldCheck, Trophy } from 'lucide-react';
import { useMemo } from 'react';
import { getCurrentWeekKey, getLevelInfo, TIER_GUIDE } from '../lib/constants';
import type { UserProfile } from '../types';

interface LeaderboardSectionProps {
  users: UserProfile[];
  loading: boolean;
  currentUid?: string;
}

export function LeaderboardSection({ users, loading, currentUid }: LeaderboardSectionProps) {
  const weekKey = getCurrentWeekKey();
  const ranked = useMemo(
    () => [...users].sort((a, b) => (b.weeklyXp || 0) - (a.weeklyXp || 0)),
    [users]
  );

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 border-t border-white/10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-[#FF7A00] uppercase tracking-widest">
            Weekly Rankings · {weekKey}
          </p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white uppercase">
            Top Transcribers Leaderboard
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            Every approved lyric edit, new song, and credit addition grants XP. Each level scales exponentially harder up to Level 50.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-zinc-400 font-mono-tabular">
          <span>New Song +250 XP</span>
          <span aria-hidden="true">·</span>
          <span>Lyric Edit +120 XP</span>
          <span aria-hidden="true">·</span>
          <span>Credits +60 XP</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Leaderboard Table */}
        <div className="lg:col-span-8 rounded-xl border border-white/10 bg-[#121216] overflow-hidden">
          {loading ? (
            <div className="p-8 text-sm text-zinc-400">Loading weekly leaderboard...</div>
          ) : ranked.length === 0 ? (
            <div className="p-8 text-center">
              <Trophy className="mx-auto h-8 w-8 text-zinc-600" />
              <p className="mt-3 text-sm font-medium text-white">No ranked transcribers yet this week</p>
              <p className="mt-1 text-xs text-zinc-400">
                Sign in, submit a Stray Kids, 3RACHA, TWICE, ITZY, or NMIXX song or line-distribution edit, and claim the #1 spot once approved.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    <th className="py-3.5 pl-5 pr-3">Rank</th>
                    <th className="py-3.5 px-3">Contributor</th>
                    <th className="py-3.5 px-3">Tier &amp; Level</th>
                    <th className="py-3.5 px-3 text-right">Approved</th>
                    <th className="py-3.5 pl-3 pr-5 text-right">Weekly XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-sm">
                  {ranked.map((member, index) => {
                    const info = getLevelInfo(member.xp || 0);
                    const isMe = currentUid === member.uid;
                    const weekly = member.weekKey === weekKey ? member.weeklyXp || 0 : 0;
                    return (
                      <tr
                        key={member.uid}
                        className={`transition-colors ${
                          isMe ? 'bg-[#FF7A00]/[0.07]' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <td className="py-3.5 pl-5 pr-3 font-mono-tabular text-sm font-semibold">
                          <span
                            className={
                              index === 0
                                ? 'text-[#FACC15]'
                                : index === 1
                                ? 'text-zinc-200'
                                : index === 2
                                ? 'text-[#FF7A00]'
                                : 'text-zinc-500'
                            }
                          >
                            #{index + 1}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-3">
                            {member.photoURL ? (
                              <img
                                src={member.photoURL}
                                alt={member.displayName}
                                referrerPolicy="no-referrer"
                                className="h-8 w-8 rounded-full object-cover shrink-0 border border-white/10"
                              />
                            ) : (
                              <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                {member.displayName.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-white truncate">
                                  {member.displayName}
                                </span>
                                {isMe && (
                                  <span className="text-[11px] font-medium text-[#FF7A00]">
                                    You
                                  </span>
                                )}
                              </div>
                              {(member.role === 'admin' || member.role === 'moderator') && (
                                <div className="flex items-center gap-1 text-[11px] text-[#FACC15] capitalize">
                                  <ShieldCheck className="h-3 w-3" />
                                  <span>{member.role}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="text-xs font-semibold"
                              style={{ color: info.tierColor }}
                            >
                              {info.tier}
                            </span>
                            <span className="font-mono-tabular text-xs text-zinc-400">
                              Lv.{info.level} · {(member.xp || 0).toLocaleString()} XP
                            </span>
                          </div>
                          <div className="mt-1 h-1 w-24 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full"
                              style={{
                                width: `${info.progressPct}%`,
                                backgroundColor: info.tierColor,
                              }}
                            />
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono-tabular text-zinc-300">
                          {(member.approvedEdits || 0) + (member.songsSubmitted || 0)}
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right font-mono-tabular font-semibold text-white">
                          +{weekly.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 5-Tier Guide */}
        <div className="lg:col-span-4 rounded-xl border border-white/10 bg-[#121216] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Award className="h-4 w-4 text-[#FF7A00]" />
            <span>Contributor Tiers</span>
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            Progression uses an exponential curve: <span className="font-mono-tabular">100 × Lv^1.65</span> XP total.
          </p>
          <div className="mt-4 divide-y divide-white/[0.06]">
            {TIER_GUIDE.map((tier) => (
              <div key={tier.name} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold" style={{ color: tier.color }}>
                    {tier.name}
                  </span>
                  <span className="font-mono-tabular text-xs text-zinc-400">
                    {tier.range}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-400">{tier.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
