'use client';

import { DealDeskForm } from '@/components/DealDeskForm';
import { DealDeskQueue } from '@/components/DealDeskQueue';
import {
  DEAL_DESK_ACK,
  type DealDeskComment,
  type DealDeskRequest,
  type DealDeskStatus,
  type DealDeskTrack,
} from '@/lib/deal-desk';
import { useCallback, useEffect, useState } from 'react';

type DealDeskDeskProps = {
  officerName: string;
  officerEmail: string;
  canManage: boolean;
  initialRequests: DealDeskRequest[];
};

export function DealDeskDesk({ officerName, officerEmail, canManage, initialRequests }: DealDeskDeskProps) {
  const [requests, setRequests] = useState(initialRequests);
  const [canManageStatus, setCanManageStatus] = useState(canManage);
  const [confirmation, setConfirmation] = useState('');
  const [live, setLive] = useState(true);

  const refresh = useCallback(async () => {
    const res = await fetch('/api/deal-desk', { cache: 'no-store' });
    if (!res.ok) {
      setLive(false);
      return;
    }
    const data = (await res.json()) as { requests?: DealDeskRequest[]; canManage?: boolean };
    setRequests(data.requests ?? []);
    if (typeof data.canManage === 'boolean') setCanManageStatus(data.canManage);
    setLive(true);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      void refresh();
    }, 4000);
    return () => window.clearInterval(id);
  }, [refresh]);

  async function patchRequest(id: string, body: { status?: DealDeskStatus; track?: DealDeskTrack }) {
    const previous = requests;
    setRequests((current) => current.map((item) => (item.id === id ? { ...item, ...body } : item)));
    const res = await fetch(`/api/deal-desk/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = (await res.json()) as { error?: string; request?: DealDeskRequest };
    if (!res.ok || !data.request) {
      setRequests(previous);
      throw new Error(data.error || 'Could not update the request.');
    }
    setRequests((current) =>
      current.map((item) => (item.id === id ? { ...item, ...data.request!, comments: item.comments, unreadCount: item.unreadCount } : item))
    );
  }

  async function onComment(id: string, body: string) {
    const res = await fetch(`/api/deal-desk/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body }),
    });
    const data = (await res.json()) as { error?: string; comment?: DealDeskComment };
    if (!res.ok || !data.comment) throw new Error(data.error || 'Could not post the comment.');
    setRequests((current) =>
      current.map((item) =>
        item.id === id ? { ...item, comments: [...item.comments, data.comment!], unreadCount: 0 } : item
      )
    );
  }

  async function onCommentEdit(requestId: string, commentId: string, body: string) {
    const res = await fetch(`/api/deal-desk/${requestId}/comments/${commentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body }),
    });
    const data = (await res.json()) as { error?: string; comment?: DealDeskComment };
    if (!res.ok || !data.comment) throw new Error(data.error || 'Could not update the comment.');
    setRequests((current) =>
      current.map((item) =>
        item.id === requestId
          ? {
              ...item,
              comments: item.comments.map((c) => (c.id === commentId ? data.comment! : c)),
            }
          : item
      )
    );
  }

  async function onCommentDelete(requestId: string, commentId: string) {
    const res = await fetch(`/api/deal-desk/${requestId}/comments/${commentId}`, { method: 'DELETE' });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) throw new Error(data.error || 'Could not delete the comment.');
    setRequests((current) =>
      current.map((item) =>
        item.id === requestId
          ? { ...item, comments: item.comments.filter((c) => c.id !== commentId) }
          : item
      )
    );
  }

  async function onOpen(id: string) {
    setRequests((current) => current.map((item) => (item.id === id ? { ...item, unreadCount: 0 } : item)));
    await fetch(`/api/deal-desk/${id}/read`, { method: 'POST' });
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      <div>
        {confirmation ? (
          <div
            className="mb-5 rounded-2xl border border-[rgba(82,183,136,0.35)] bg-green-pale px-5 py-4"
            role="status"
          >
            <p className="font-display text-lg font-semibold text-green">Request received</p>
            <p className="mt-2 text-sm leading-relaxed text-text-dark">{confirmation}</p>
          </div>
        ) : null}
        <div className="rounded-2xl border border-[var(--border-card)] bg-white p-6 shadow-sm sm:p-8">
          <DealDeskForm
            officerName={officerName}
            officerEmail={officerEmail}
            onSubmitted={() => {
              setConfirmation(DEAL_DESK_ACK);
              void refresh();
            }}
          />
        </div>
      </div>
      <DealDeskQueue
        requests={requests}
        canManage={canManageStatus}
        live={live}
        currentUserEmail={officerEmail}
        onStatusChange={(id, status) => patchRequest(id, { status })}
        onTrackChange={(id, track) => patchRequest(id, { track })}
        onComment={onComment}
        onCommentEdit={onCommentEdit}
        onCommentDelete={onCommentDelete}
        onOpen={onOpen}
      />
    </div>
  );
}
