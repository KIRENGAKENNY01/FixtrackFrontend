'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { EyeIcon, MessageSquareIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { DataTable, type Column } from '@/components/app/data-table';
import { PriorityBadge, RequestStatusBadge } from '@/components/app/badges';
import { ConfirmDialog, Modal } from '@/components/app/modal';
import { Input, Label, Select, Textarea } from '@/components/ui/field';
import { maintenanceRequestsApi } from '@/lib/api/services';
import type {
  MaintenanceCategory,
  MaintenancePriority,
  MaintenanceRequest,
  MaintenanceStatus,
  RequestComment,
} from '@/lib/api/types';
import { categoryLabels } from '@/lib/fixtrack/format';
import { formatDate } from '@/lib/fixtrack/format';

const statuses: MaintenanceStatus[] = ['OPEN', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'CLOSED'];
const priorities: MaintenancePriority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const categories = Object.keys(categoryLabels) as MaintenanceCategory[];

const EDITABLE: MaintenanceStatus[] = ['OPEN', 'ON_HOLD'];

function errorMessage(error: unknown) {
  const message = (error as { message?: string | string[] })?.message;
  if (Array.isArray(message)) return message.join(', ');
  return message ?? 'Something went wrong.';
}

export default function RequesterMaintenanceRequestsPage() {
  const [rows, setRows] = useState<MaintenanceRequest[]>([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('');
  const [search, setSearch] = useState('');

  const [editing, setEditing] = useState<MaintenanceRequest | null>(null);
  const [commentFor, setCommentFor] = useState<MaintenanceRequest | null>(null);
  const [deleteFor, setDeleteFor] = useState<MaintenanceRequest | null>(null);

  const load = useCallback(async (page: number, nextStatus: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await maintenanceRequestsApi.getAll({
        page,
        limit: 10,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        ...(nextStatus ? { status: nextStatus } : {}),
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
    void load(1, status);
  }, [load, status]);

  const visibleRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(
      (row) =>
        row.title.toLowerCase().includes(term) ||
        row.description.toLowerCase().includes(term) ||
        row.category.toLowerCase().includes(term),
    );
  }, [rows, search]);

  const columns: Column<MaintenanceRequest>[] = [
    {
      key: 'title',
      header: 'Title',
      render: (row) => <span className="font-medium">{row.title}</span>,
    },
    {
      key: 'description',
      header: 'Description',
      render: (row) => (
        <span className="line-clamp-1 max-w-[220px] text-muted-foreground">{row.description}</span>
      ),
    },
    { key: 'category', header: 'Category', render: (row) => categoryLabels[row.category] ?? row.category },
    { key: 'priority', header: 'Priority', render: (row) => <PriorityBadge priority={row.priority} /> },
    {
      key: 'comment',
      header: 'Comment',
      render: (row) => (
        <button
          type="button"
          onClick={() => setCommentFor(row)}
          aria-label="View comments"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <MessageSquareIcon className="h-4 w-4" />
        </button>
      ),
    },
    { key: 'status', header: 'Status', render: (row) => <RequestStatusBadge status={row.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!EDITABLE.includes(row.status)}
            onClick={() => setEditing(row)}
            aria-label="Update request"
            title={EDITABLE.includes(row.status) ? 'Update request' : 'This request can no longer be edited'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          <Link
            href={`/requester/maintenance-requests/${row.id}`}
            aria-label="View request"
            title="View request"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <EyeIcon className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteFor(row)}
            aria-label="Delete request"
            title="Delete request"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-danger"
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
        title="My maintenance requests"
        description="Every request you have submitted and its current state."
        actions={
          <Link
            href="/requester/maintenance-requests/new"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary-500 px-3 text-xs font-medium text-brandInk transition-colors hover:bg-primary-400"
          >
            <PlusIcon className="h-4 w-4" />
            New request
          </Link>
        }
      />

      <DataTable
        columns={columns}
        rows={visibleRows}
        rowKey={(row) => row.id}
        loading={loading}
        error={error}
        emptyTitle="No maintenance requests yet"
        emptyDescription="Submit your first request to start tracking progress."
        search={{ value: search, onChange: setSearch, placeholder: 'Search your requests…' }}
        filters={
          <Select value={status} onChange={(event) => setStatus(event.target.value)} className="h-8 w-auto text-xs">
            <option value="">All statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item.toLowerCase().replace(/_/g, ' ')}
              </option>
            ))}
          </Select>
        }
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        limit={meta.limit}
        onPageChange={(page) => void load(page, status)}
        skeletonRows={6}
      />


      {editing ? (
        <EditRequestModal
          request={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            void load(meta.page, status);
          }}
        />
      ) : null}

      {commentFor ? (
        <CommentModal request={commentFor} onClose={() => setCommentFor(null)} />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteFor)}
        title="Delete request"
        message="Delete this maintenance request? Only open requests without work orders can be deleted."
        confirmLabel="Delete"
        onConfirm={async () => {
          if (!deleteFor) return;
          try {
            await maintenanceRequestsApi.delete(deleteFor.id);
            setDeleteFor(null);
            void load(meta.page, status);
          } catch (apiError) {
            setError(errorMessage(apiError));
            setDeleteFor(null);
          }
        }}
        onClose={() => setDeleteFor(null)}
      />
    </div>
  );
}

function EditRequestModal({
  request,
  onClose,
  onSaved,
}: {
  request: MaintenanceRequest;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(request.title);
  const [description, setDescription] = useState(request.description);
  const [category, setCategory] = useState<MaintenanceCategory>(request.category);
  const [priority, setPriority] = useState<MaintenancePriority>(request.priority);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await maintenanceRequestsApi.update(request.id, { title, description, category, priority });
      onSaved();
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Update request" description={request.title}>
      <div className="space-y-4">
        <div>
          <Label htmlFor="edit-title">Title</Label>
          <Input id="edit-title" value={title} onChange={(event) => setTitle(event.target.value)} />
        </div>
        <div>
          <Label htmlFor="edit-description">Description</Label>
          <Textarea id="edit-description" value={description} onChange={(event) => setDescription(event.target.value)} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="edit-category">Category</Label>
            <Select id="edit-category" value={category} onChange={(event) => setCategory(event.target.value as MaintenanceCategory)}>
              {categories.map((item) => (
                <option key={item} value={item}>{categoryLabels[item]}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="edit-priority">Priority</Label>
            <Select id="edit-priority" value={priority} onChange={(event) => setPriority(event.target.value as MaintenancePriority)}>
              {priorities.map((item) => (
                <option key={item} value={item}>{item.toLowerCase()}</option>
              ))}
            </Select>
          </div>
        </div>
        {error ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground hover:bg-muted">Cancel</button>
          <button type="button" disabled={busy} onClick={submit} className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk hover:bg-primary-400 disabled:opacity-60">
            {busy ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function CommentModal({ request, onClose }: { request: MaintenanceRequest; onClose: () => void }) {
  const [comments, setComments] = useState<RequestComment[]>([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    maintenanceRequestsApi
      .getComments(request.id)
      .then((response) => {
        if (!cancelled) setComments(response.data ?? []);
      })
      .catch((apiError) => {
        if (!cancelled) setError(errorMessage(apiError));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [request.id]);

  const send = async () => {
    if (!body.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const response = await maintenanceRequestsApi.addComment(request.id, body.trim());
      setComments((current) => [...current, response.data]);
      setBody('');
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Comments" description={request.title}>
      <div className="space-y-4">
        {loading ? <p className="text-sm text-muted-foreground">Loading comments…</p> : null}
        {!loading && comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No comments yet.</p>
        ) : null}
        <ul className="space-y-3">
          {comments.map((comment) => (
            <li key={comment.id} className="rounded-lg bg-surface-inset px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12px] font-medium text-foreground">
                  {comment.author?.firstName} {comment.author?.lastName}
                </p>
                <span className="text-[11px] text-muted-foreground">{formatDate(comment.createdAt)}</span>
              </div>
              <p className="mt-1 whitespace-pre-wrap break-words text-[13px] leading-6 text-muted-foreground">
                {comment.body}
              </p>
            </li>
          ))}
        </ul>
        {error ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p> : null}
        <div>
          <Label htmlFor="comment-body">Add a comment</Label>
          <Textarea id="comment-body" value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a reply…" />
          <div className="mt-2 flex justify-end">
            <button type="button" disabled={busy || !body.trim()} onClick={send} className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk hover:bg-primary-400 disabled:opacity-60">
              {busy ? 'Sending…' : 'Send'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
