import { Check, ClipboardList, RotateCcw, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { resolveArtistInfo, XP_REWARDS } from '../lib/constants';
import type { EditProposal, UserProfile } from '../types';

interface ModerationQueueViewProps {
  proposals: EditProposal[];
  loading: boolean;
  userProfile: UserProfile | null;
  onSignIn: () => void;
  onApprove: (proposal: EditProposal, note: string) => Promise<void>;
  onReject: (proposal: EditProposal, note: string) => Promise<void>;
  onReopen: (proposal: EditProposal) => Promise<void>;
  onDelete: (proposal: EditProposal) => Promise<void>;
}

export function ModerationQueueView({
  proposals,
  loading,
  userProfile,
  onSignIn,
  onApprove,
  onReject,
  onReopen,
  onDelete,
}: ModerationQueueViewProps) {
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isAdmin = userProfile?.role === 'admin';
  const isStaff = isAdmin || userProfile?.role === 'moderator';

  if (!userProfile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <ClipboardList className="mx-auto h-10 w-10 text-[#FF7A00]" />
        <h1 className="mt-4 font-display text-4xl font-extrabold uppercase text-white">
          Moderation Queue
        </h1>
        <p className="mt-3 text-sm text-zinc-400">
          Sign in to track your submitted songs and edits. Moderators and Admins review pending changes here.
        </p>
        <button
          onClick={onSignIn}
          className="mt-6 rounded-md bg-[#FF7A00] px-6 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#ff8c1a] cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  const visible = proposals.filter((p) => (filter === 'all' ? true : p.status === filter));

  const handleAction = async (
    proposal: EditProposal,
    action: 'approve' | 'reject' | 'reopen' | 'delete'
  ) => {
    setBusyId(proposal.proposalId);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const note = notes[proposal.proposalId] || '';
      if (action === 'approve') {
        await onApprove(proposal, note);
        setFeedback(`Approved "${proposal.songTitle}" and awarded +${XP_REWARDS[proposal.type]} XP to ${proposal.authorName}.`);
      } else if (action === 'reject') {
        await onReject(proposal, note);
        setFeedback(`Rejected "${proposal.songTitle}".`);
      } else if (action === 'reopen') {
        await onReopen(proposal);
        setFeedback(`Re-opened "${proposal.songTitle}" to pending.`);
      } else if (action === 'delete') {
        await onDelete(proposal);
        setFeedback(`Deleted proposal for "${proposal.songTitle}".`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Action failed. Please try again.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#FACC15]">
            {isAdmin ? 'Admin Full Queue Control' : isStaff ? 'Moderator Review' : 'Your Submissions'}
          </p>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
            Moderation Queue
          </h1>
        </div>

        <div className="flex items-center gap-1 rounded-md bg-white/5 p-1">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`rounded px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                filter === tab
                  ? 'bg-white text-[#0B0B0D]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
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

      {loading ? (
        <div className="py-12 text-sm text-zinc-400">Loading queue...</div>
      ) : visible.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-white/10 bg-[#121216] mt-8">
          <p className="text-base font-medium text-white">No {filter === 'all' ? '' : filter} proposals</p>
          <p className="mt-1 text-sm text-zinc-400">
            New song submissions and line-distribution edits will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {visible.map((proposal) => {
            const statusColor =
              proposal.status === 'approved'
                ? 'text-[#4ADE80]'
                : proposal.status === 'rejected'
                ? 'text-red-400'
                : 'text-[#FACC15]';

            return (
              <div
                key={proposal.proposalId}
                className="rounded-xl border border-white/10 bg-[#121216] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-zinc-400 font-mono-tabular">
                      {proposal.type.replace('_', ' ').toUpperCase()} · by {proposal.authorName}
                      {proposal.albumTitle ? ` · ${proposal.albumTitle}` : ''}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-white">
                      {proposal.songTitleKr
                        ? `${proposal.songTitleKr} (${proposal.songTitle})`
                        : proposal.songTitle}
                    </h2>
                    <p className="mt-1 text-sm text-zinc-300">{proposal.summary}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${statusColor}`}>
                      {proposal.status}
                    </span>
                    {proposal.xpAwarded > 0 && (
                      <p className="mt-0.5 font-mono-tabular text-xs text-zinc-400">
                        +{proposal.xpAwarded} XP
                      </p>
                    )}
                  </div>
                </div>

                {proposal.proposedSections && proposal.proposedSections.length > 0 && (
                  <div className="rounded-lg bg-black/30 p-3 space-y-2 max-h-56 overflow-y-auto">
                    {proposal.proposedSections.map((sec) => (
                      <div key={sec.id}>
                        <p className="font-mono-tabular text-[11px] uppercase text-zinc-500">
                          {sec.label}
                        </p>
                        {sec.lines.slice(0, 6).map((ln) => (
                          <p key={ln.id} className="text-xs text-zinc-200 mt-0.5">
                            <span className="text-zinc-500 mr-2">
                              [{ln.members.map((m) => resolveArtistInfo(m).name).join(' + ')}]
                            </span>
                            {ln.hangul || ln.english || ln.romanization}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                {proposal.reviewNote && (
                  <p className="text-xs text-zinc-400 italic">
                    Reviewer note ({proposal.reviewerName || 'Staff'}): {proposal.reviewNote}
                  </p>
                )}

                {/* Staff Actions on Pending OR Admin override on any status */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-white/10">
                  {isStaff && proposal.status === 'pending' && (
                    <input
                      type="text"
                      value={notes[proposal.proposalId] || ''}
                      onChange={(e) =>
                        setNotes((prev) => ({
                          ...prev,
                          [proposal.proposalId]: e.target.value,
                        }))
                      }
                      placeholder="Optional reviewer note..."
                      className="flex-1 rounded-md border border-white/15 bg-black/40 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#FF7A00] focus:outline-none"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 sm:ml-auto">
                    {isStaff && proposal.status === 'pending' && (
                      <>
                        <button
                          disabled={busyId === proposal.proposalId}
                          onClick={() => handleAction(proposal, 'approve')}
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#4ADE80] px-3.5 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#5ee890] disabled:opacity-50 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve (+{XP_REWARDS[proposal.type]} XP)
                        </button>
                        <button
                          disabled={busyId === proposal.proposalId}
                          onClick={() => handleAction(proposal, 'reject')}
                          className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/20 disabled:opacity-50 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </>
                    )}
                    {isAdmin && proposal.status !== 'pending' && (
                      <button
                        disabled={busyId === proposal.proposalId}
                        onClick={() => handleAction(proposal, 'reopen')}
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 disabled:opacity-50 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Re-open
                      </button>
                    )}
                    {(isAdmin || (proposal.authorUid === userProfile.uid && proposal.status === 'pending')) && (
                      <button
                        disabled={busyId === proposal.proposalId}
                        onClick={() => handleAction(proposal, 'delete')}
                        className="inline-flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
