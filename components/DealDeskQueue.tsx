'use client';

import {
  DEAL_DESK_REASON_LABEL,
  DEAL_DESK_STATUSES,
  DEAL_DESK_STATUS_LABEL,
  DEAL_DESK_TRACK_LABEL,
  DEAL_DESK_TRACK_TURN_TIME,
  DEAL_DESK_TRACKS,
  formatDealDeskEastern,
  type DealDeskComment,
  type DealDeskRequest,
  type DealDeskStatus,
  type DealDeskTrack,
} from '@/lib/deal-desk';
import { ChevronRight, ExternalLink, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';

type DealDeskQueueProps = {
  requests: DealDeskRequest[];
  canManage: boolean;
  live: boolean;
  currentUserEmail: string;
  onStatusChange: (id: string, status: DealDeskStatus) => Promise<void>;
  onTrackChange: (id: string, track: DealDeskTrack) => Promise<void>;
  onComment: (id: string, body: string) => Promise<void>;
  onCommentEdit: (requestId: string, commentId: string, body: string) => Promise<void>;
  onCommentDelete: (requestId: string, commentId: string) => Promise<void>;
  onOpen: (id: string) => void;
};

const STATUS_CLASS: Record<DealDeskStatus, string> = {
  received: 'bg-blue-pale text-blue',
  in_review: 'bg-amber-50 text-amber-800',
  resolved: 'bg-green-pale text-green-mid',
};

const OPEN_STATUSES = ['received', 'in_review'] as const;

function formatWhen(iso: string) {
  return formatDealDeskEastern(iso);
}

function TrackPill({ track }: { track: DealDeskTrack }) {
  const express = track === 'express';
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
        express ? 'bg-[#eaf7ef] text-[#2d6a4f]' : 'bg-[#f3eefb] text-[#5b4a8a]'
      }`}
    >
      {express ? <Zap className="h-3 w-3" fill="currentColor" strokeWidth={0} /> : <span className="text-[10px]">◇</span>}
      {DEAL_DESK_TRACK_LABEL[track]}
    </span>
  );
}

type RowHandlers = {
  openId: string | null;
  pendingId: string | null;
  drafts: Record<string, string>;
  canManage: boolean;
  currentUserEmail: string;
  toggle: (id: string) => void;
  run: (id: string, work: () => Promise<void>) => void;
  onStatusChange: (id: string, status: DealDeskStatus) => Promise<void>;
  onTrackChange: (id: string, track: DealDeskTrack) => Promise<void>;
  onComment: (id: string, body: string) => Promise<void>;
  onCommentEdit: (requestId: string, commentId: string, body: string) => Promise<void>;
  onCommentDelete: (requestId: string, commentId: string) => Promise<void>;
  setDrafts: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  editingCommentId: string | null;
  editDrafts: Record<string, string>;
  setEditingCommentId: React.Dispatch<React.SetStateAction<string | null>>;
  setEditDrafts: React.Dispatch<React.SetStateAction<Record<string, string>>>;
};

function canMutateComment(
  comment: DealDeskComment,
  currentUserEmail: string,
  canManage: boolean,
) {
  if (comment.authorEmail.toLowerCase() === currentUserEmail.toLowerCase()) return true;
  return canManage;
}

function RequestList({
  items,
  empty,
  handlers,
}: {
  items: DealDeskRequest[];
  empty: string;
  handlers: RowHandlers;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-card)] bg-white px-6 py-8 text-center text-sm text-text-muted">
        {empty}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-card)] bg-white">
      <ul className="m-0 list-none divide-y divide-[var(--border)] p-0">
        {items.map((item) => {
          const open = handlers.openId === item.id;
          return (
            <li key={item.id} className="px-3 py-2 sm:px-4">
              <button
                type="button"
                onClick={() => handlers.toggle(item.id)}
                className="flex w-full items-center gap-2 text-left"
                aria-expanded={open}
              >
                <ChevronRight
                  className={`h-4 w-4 shrink-0 text-text-muted transition-transform ${open ? 'rotate-90' : ''}`}
                />
                <TrackPill track={item.track} />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-text-dark">{item.borrowerName}</span>
                {item.shapeUrl ? (
                  <a
                    href={item.shapeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="hidden shrink-0 items-center gap-1 text-xs font-medium text-green-mid no-underline hover:underline sm:inline-flex"
                  >
                    Shape
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
                <span className={`hidden shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold sm:inline ${STATUS_CLASS[item.status]}`}>
                  {DEAL_DESK_STATUS_LABEL[item.status]}
                </span>
                <span className="hidden shrink-0 text-[11px] text-text-muted sm:inline">{formatWhen(item.createdAt)}</span>
                {item.unreadCount > 0 ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    +{item.unreadCount}
                  </span>
                ) : null}
              </button>

              {open ? (
                <div className="mt-3 space-y-3 border-t border-[var(--border)] pb-1 pt-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                    <span>{formatWhen(item.createdAt)}</span>
                    <span className={`rounded-full px-2 py-0.5 font-semibold ${STATUS_CLASS[item.status]}`}>
                      {DEAL_DESK_STATUS_LABEL[item.status]}
                    </span>
                    {handlers.canManage ? <span>{item.submittedByName}</span> : null}
                  </div>
                  {item.lendingpadLoanNumber ? (
                    <p className="text-sm text-text-dark">
                      <span className="text-text-muted">LendingPad · </span>
                      {item.lendingpadUrl ? (
                        <a
                          href={item.lendingpadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-green-mid no-underline hover:underline"
                        >
                          {item.lendingpadLoanNumber}
                        </a>
                      ) : (
                        item.lendingpadLoanNumber
                      )}
                    </p>
                  ) : null}
                  {item.shapeUrl ? (
                    <p className="text-sm">
                      <a
                        href={item.shapeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-green-mid no-underline hover:underline"
                      >
                        Open in Shape
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </p>
                  ) : null}
                  <p className="text-sm text-text-dark">
                    <span className="text-text-muted">Reason · </span>
                    <span className="font-medium">{DEAL_DESK_REASON_LABEL[item.reason]}</span>
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-text-dark">{item.requestDetails}</p>

                  {handlers.canManage ? (
                    <div className="flex flex-wrap gap-3">
                      <label className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
                        Status
                        <select
                          value={item.status}
                          disabled={handlers.pendingId === item.id}
                          onChange={(event) =>
                            handlers.run(item.id, () =>
                              handlers.onStatusChange(item.id, event.target.value as DealDeskStatus)
                            )
                          }
                          className="mt-1 block rounded-lg border border-[var(--border-card)] bg-white px-2.5 py-1.5 text-sm font-medium normal-case tracking-normal text-text-dark outline-none ring-green-mid/30 focus:ring-2 disabled:opacity-60"
                        >
                          {DEAL_DESK_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {DEAL_DESK_STATUS_LABEL[status]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
                        Track
                        <select
                          value={item.track}
                          disabled={handlers.pendingId === item.id}
                          onChange={(event) =>
                            handlers.run(item.id, () =>
                              handlers.onTrackChange(item.id, event.target.value as DealDeskTrack)
                            )
                          }
                          className="mt-1 block rounded-lg border border-[var(--border-card)] bg-white px-2.5 py-1.5 text-sm font-medium normal-case tracking-normal text-text-dark outline-none ring-green-mid/30 focus:ring-2 disabled:opacity-60"
                        >
                          {DEAL_DESK_TRACKS.map((track) => (
                            <option key={track} value={track}>
                              {DEAL_DESK_TRACK_LABEL[track]}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  ) : null}

                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">Thread</p>
                    {item.comments.length === 0 ? (
                      <p className="text-sm text-text-muted">No comments yet.</p>
                    ) : (
                      <ul className="m-0 max-h-56 list-none space-y-2 overflow-y-auto p-0">
                        {item.comments.map((comment) => {
                          const editing = handlers.editingCommentId === comment.id;
                          const canMutate = canMutateComment(
                            comment,
                            handlers.currentUserEmail,
                            handlers.canManage,
                          );
                          return (
                            <li key={comment.id} className="rounded-lg bg-cream px-3 py-2">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <p className="text-[11px] font-medium text-text-muted">
                                  {comment.authorName}
                                  {comment.authorEmail.toLowerCase() === handlers.currentUserEmail.toLowerCase()
                                    ? ' · you'
                                    : ''}
                                  <span className="ml-2 font-normal">{formatWhen(comment.createdAt)}</span>
                                  {comment.updatedAt ? (
                                    <span className="ml-1 font-normal italic">(edited)</span>
                                  ) : null}
                                </p>
                                {canMutate && !editing ? (
                                  <div className="flex shrink-0 gap-2 text-[11px] font-medium">
                                    <button
                                      type="button"
                                      className="text-green-mid hover:underline"
                                      onClick={() => {
                                        handlers.setEditingCommentId(comment.id);
                                        handlers.setEditDrafts((current) => ({
                                          ...current,
                                          [comment.id]: comment.body,
                                        }));
                                      }}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      className="text-red-700 hover:underline"
                                      onClick={() =>
                                        handlers.run(item.id, () =>
                                          handlers.onCommentDelete(item.id, comment.id)
                                        )
                                      }
                                    >
                                      Delete
                                    </button>
                                  </div>
                                ) : null}
                              </div>
                              {editing ? (
                                <form
                                  className="mt-2 space-y-2"
                                  onSubmit={(event) => {
                                    event.preventDefault();
                                    const body = (handlers.editDrafts[comment.id] ?? '').trim();
                                    if (!body) return;
                                    handlers.run(item.id, async () => {
                                      await handlers.onCommentEdit(item.id, comment.id, body);
                                      handlers.setEditingCommentId(null);
                                      handlers.setEditDrafts((current) => {
                                        const next = { ...current };
                                        delete next[comment.id];
                                        return next;
                                      });
                                    });
                                  }}
                                >
                                  <textarea
                                    value={handlers.editDrafts[comment.id] ?? ''}
                                    onChange={(event) =>
                                      handlers.setEditDrafts((current) => ({
                                        ...current,
                                        [comment.id]: event.target.value,
                                      }))
                                    }
                                    rows={3}
                                    maxLength={4000}
                                    className="w-full resize-y rounded-lg border border-[var(--border-card)] bg-white px-3 py-2 text-sm outline-none ring-green-mid/30 focus:ring-2"
                                  />
                                  <div className="flex gap-2">
                                    <button
                                      type="submit"
                                      disabled={handlers.pendingId === item.id}
                                      className="rounded-lg bg-green px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-mid disabled:opacity-60"
                                    >
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      className="rounded-lg border border-[var(--border-card)] px-3 py-1.5 text-xs font-medium text-text-muted hover:bg-white"
                                      onClick={() => {
                                        handlers.setEditingCommentId(null);
                                        handlers.setEditDrafts((current) => {
                                          const next = { ...current };
                                          delete next[comment.id];
                                          return next;
                                        });
                                      }}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </form>
                              ) : (
                                <p className="mt-1 whitespace-pre-wrap text-sm text-text-dark">{comment.body}</p>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    <form
                      className="mt-2 flex gap-2"
                      onSubmit={(event) => {
                        event.preventDefault();
                        const body = (handlers.drafts[item.id] ?? '').trim();
                        if (!body) return;
                        handlers.run(item.id, async () => {
                          await handlers.onComment(item.id, body);
                          handlers.setDrafts((current) => ({ ...current, [item.id]: '' }));
                        });
                      }}
                    >
                      <input
                        value={handlers.drafts[item.id] ?? ''}
                        onChange={(event) =>
                          handlers.setDrafts((current) => ({ ...current, [item.id]: event.target.value }))
                        }
                        maxLength={4000}
                        placeholder="Write a comment"
                        className="min-w-0 flex-1 rounded-lg border border-[var(--border-card)] bg-white px-3 py-2 text-sm outline-none ring-green-mid/30 focus:ring-2"
                      />
                      <button
                        type="submit"
                        disabled={handlers.pendingId === item.id || !(handlers.drafts[item.id] ?? '').trim()}
                        className="rounded-lg bg-green px-3 py-2 text-sm font-semibold text-white hover:bg-green-mid disabled:opacity-60"
                      >
                        Send
                      </button>
                    </form>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function DealDeskQueue({
  requests,
  canManage,
  live,
  currentUserEmail,
  onStatusChange,
  onTrackChange,
  onComment,
  onCommentEdit,
  onCommentDelete,
  onOpen,
}: DealDeskQueueProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editDrafts, setEditDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'received' | 'in_review'>('all');
  const [trackFilter, setTrackFilter] = useState<'all' | DealDeskTrack>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showResolved, setShowResolved] = useState(false);

  const filtered = useMemo(() => {
    return requests.filter((item) => {
      if (trackFilter !== 'all' && item.track !== trackFilter) return false;
      const created = new Date(item.createdAt);
      if (dateFrom) {
        const start = new Date(`${dateFrom}T00:00:00`);
        if (created < start) return false;
      }
      if (dateTo) {
        const end = new Date(`${dateTo}T23:59:59`);
        if (created > end) return false;
      }
      return true;
    });
  }, [requests, trackFilter, dateFrom, dateTo]);

  const liveItems = filtered.filter((item) => {
    if (item.status === 'resolved') return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    return true;
  });
  const resolvedItems = filtered.filter((item) => item.status === 'resolved');

  async function run(id: string, work: () => Promise<void>) {
    setPendingId(id);
    setError('');
    try {
      await work();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the request.');
    } finally {
      setPendingId(null);
    }
  }

  function toggle(id: string) {
    const next = openId === id ? null : id;
    setOpenId(next);
    if (next) onOpen(next);
  }

  const handlers: RowHandlers = {
    openId,
    pendingId,
    drafts,
    canManage,
    currentUserEmail,
    toggle,
    run,
    onStatusChange,
    onTrackChange,
    onComment,
    onCommentEdit,
    onCommentDelete,
    setDrafts,
    editingCommentId,
    editDrafts,
    setEditingCommentId,
    setEditDrafts,
  };

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-xl font-semibold text-green">Live Deal Desk queue</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(82,183,136,0.35)] bg-green-pale px-2.5 py-1 text-[11px] font-medium text-green-mid">
              <span className={`inline-block h-1.5 w-1.5 rounded-full bg-green-mid ${live ? 'nav-pulse' : ''}`} />
              {live ? 'Live' : 'Updating…'}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-text-muted">
            Express Track {DEAL_DESK_TRACK_TURN_TIME.express} · Strategy Track {DEAL_DESK_TRACK_TURN_TIME.strategy}
          </p>
        </div>
      </div>

      {canManage ? (
        <div className="mb-3 grid gap-2 sm:grid-cols-4">
          <label className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
            From
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-card)] bg-white px-2 py-1.5 text-sm font-medium normal-case tracking-normal text-text-dark outline-none ring-green-mid/30 focus:ring-2"
            />
          </label>
          <label className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
            To
            <input
              type="date"
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-card)] bg-white px-2 py-1.5 text-sm font-medium normal-case tracking-normal text-text-dark outline-none ring-green-mid/30 focus:ring-2"
            />
          </label>
          <label className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
            Status
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as 'all' | 'received' | 'in_review')}
              className="mt-1 w-full rounded-lg border border-[var(--border-card)] bg-white px-2 py-1.5 text-sm font-medium normal-case tracking-normal text-text-dark outline-none ring-green-mid/30 focus:ring-2"
            >
              <option value="all">Open statuses</option>
              {OPEN_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {DEAL_DESK_STATUS_LABEL[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
            Track
            <select
              value={trackFilter}
              onChange={(event) => setTrackFilter(event.target.value as 'all' | DealDeskTrack)}
              className="mt-1 w-full rounded-lg border border-[var(--border-card)] bg-white px-2 py-1.5 text-sm font-medium normal-case tracking-normal text-text-dark outline-none ring-green-mid/30 focus:ring-2"
            >
              <option value="all">All tracks</option>
              {DEAL_DESK_TRACKS.map((track) => (
                <option key={track} value={track}>
                  {DEAL_DESK_TRACK_LABEL[track]}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : (
        <p className="mb-3 text-sm text-text-muted">Your Deal Desk requests. Resolved items move below.</p>
      )}

      {error ? (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
          {error}
        </p>
      ) : null}

      <RequestList
        items={liveItems}
        empty={requests.length === 0 ? 'No Deal Desk requests yet.' : 'No open requests match these filters.'}
        handlers={handlers}
      />

      <div className="mt-6">
        <button
          type="button"
          onClick={() => setShowResolved((value) => !value)}
          className="mb-3 flex w-full items-center gap-2 text-left"
          aria-expanded={showResolved}
        >
          <ChevronRight
            className={`h-4 w-4 shrink-0 text-text-muted transition-transform ${showResolved ? 'rotate-90' : ''}`}
          />
          <h3 className="font-display text-lg font-semibold text-green">Resolved</h3>
          <span className="rounded-full bg-green-pale px-2 py-0.5 text-[11px] font-semibold text-green-mid">
            {resolvedItems.length}
          </span>
        </button>
        {showResolved ? (
          <>
            <p className="mb-3 text-xs text-text-muted">
              Closed scenarios stay here so you can scan what did not move forward and reopen a deal if needed.
            </p>
            <RequestList
              items={resolvedItems}
              empty="No resolved requests yet. Marking a request Resolved moves it here."
              handlers={handlers}
            />
          </>
        ) : null}
      </div>
    </section>
  );
}
