'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCheckIcon, InboxIcon, MailIcon, Trash2Icon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/app/data-table';
import { Select } from '@/components/ui/field';
import { Skeleton } from '@/components/app/skeletons';
import { notificationsApi } from '@/lib/api/services';
import type { NotificationItem, NotificationPageMeta } from '@/lib/api/types';
import { formatDateTime } from '@/lib/fixtrack/format';

function errorMessage(error: unknown) {
  const message = (error as { message?: string | string[] })?.message;
  if (Array.isArray(message)) return message.join(', ');
  return message ?? 'Something went wrong.';
}

function typeLabel(type: string) {
  return type.toLowerCase().replace(/_/g, ' ');
}

export function NotificationsPanel() {
  const [rows, setRows] = useState<NotificationItem[]>([]);
  const [meta, setMeta] = useState<NotificationPageMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
    unreadCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const load = useCallback(async (page: number, nextFilter: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await notificationsApi.getAll({
        page,
        limit: 10,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        ...(nextFilter ? { isRead: nextFilter === 'read' } : {}),
      });
      setRows(response.data.data ?? []);
      setMeta(response.data.meta);
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(1, filter);
  }, [load, filter]);

  const markRead = async (row: NotificationItem) => {
    if (row.isRead) return;
    setBusyId(row.id);
    // The row changes at once; the reload below confirms it with the server.
    setRows((current) =>
      current.map((item) =>
        item.id === row.id
          ? { ...item, isRead: true, readAt: item.readAt ?? new Date().toISOString() }
          : item,
      ),
    );
    setMeta((current) => ({
      ...current,
      unreadCount: Math.max(current.unreadCount - 1, 0),
    }));
    try {
      await notificationsApi.markRead(row.id);
      await load(meta.page, filter);
    } catch (apiError) {
      setError(errorMessage(apiError));
      await load(meta.page, filter);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (row: NotificationItem) => {
    setBusyId(row.id);
    try {
      await notificationsApi.remove(row.id);
      await load(meta.page, filter);
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setBusyId(null);
    }
  };

  const markAll = async () => {
    setMarkingAll(true);
    try {
      await notificationsApi.markAllRead();
      await load(meta.page, filter);
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setMarkingAll(false);
    }
  };

  const columns: Column<NotificationItem>[] = [
    {
      key: 'created',
      header: 'Date',
      render: (row) => <span className="whitespace-nowrap text-muted-foreground">{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => <span className="capitalize text-muted-foreground">{typeLabel(row.type)}</span>,
    },
    {
      key: 'title',
      header: 'Title',
      render: (row) => (
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className={
              row.isRead
                ? 'h-1.5 w-1.5 shrink-0 rounded-full bg-transparent'
                : 'h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500'
            }
          />
          <span className={row.isRead ? 'text-muted-foreground' : 'font-semibold text-foreground'}>
            {row.title}
            {row.isRead ? null : <span className="sr-only"> (unread)</span>}
          </span>
        </span>
      ),
    },
    {
      key: 'message',
      header: 'Message',
      render: (row) => <span className="line-clamp-2 max-w-[420px] text-muted-foreground">{row.message}</span>,
    },
    {
      key: 'channels',
      header: 'Channels',
      render: (row) => (
        <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <MailIcon className="h-3.5 w-3.5" />
          {row.channels.map((channel) => channel.toLowerCase()).join(', ')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={row.isRead || busyId === row.id}
            onClick={() => void markRead(row)}
            aria-label="Mark as read"
            title={row.isRead ? 'Already read' : 'Mark as read'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheckIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={busyId === row.id}
            onClick={() => void remove(row)}
            aria-label="Delete notification"
            title="Delete notification"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2Icon className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Messages the system sent to your account."
        actions={
          <button
            type="button"
            onClick={() => void markAll()}
            disabled={markingAll || meta.unreadCount === 0}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface-inset px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <InboxIcon className="h-4 w-4" />
            {markingAll ? 'Marking…' : 'Mark all read'}
          </button>
        }
      />

      <div className="flex items-center gap-2">
        {loading ? (
          <Skeleton className="h-6 w-40" />
        ) : (
          <p className="text-[11px] font-medium text-muted-foreground">
            {meta.unreadCount > 0 ? (
              <span className="mr-2 rounded-full bg-primary-500 px-2 py-0.5 text-[10px] font-semibold text-brandInk">
                {meta.unreadCount} unread
              </span>
            ) : null}
            {meta.total} notifications
          </p>
        )}
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(row) => row.id}
        loading={loading}
        error={error}
        emptyTitle="No notifications"
        emptyDescription="Notifications about your requests and work orders will appear here."
        filters={
          <Select value={filter} onChange={(event) => setFilter(event.target.value)} className="h-8 w-auto text-xs">
            <option value="">All notifications</option>
            <option value="unread">Unread only</option>
            <option value="read">Read only</option>
          </Select>
        }
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        limit={meta.limit}
        onPageChange={(page) => void load(page, filter)}
        skeletonRows={6}
        rowClassName={(row) => (row.isRead ? '' : 'bg-primary-500/5')}
      />
    </div>
  );
}
