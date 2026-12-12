'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2Icon, ImagePlusIcon, PauseCircleIcon, PlayCircleIcon, XIcon } from 'lucide-react';
import { Input, Label, Textarea } from '@/components/ui/field';
import { workOrdersApi } from '@/lib/api/services';
import {
  MAX_IMAGES_PER_UPLOAD,
  fetchImageObjectUrl,
  submissionImagePath,
  validateImage,
} from '@/lib/api/files';
import type { WorkOrder, WorkOrderHoldRequest, WorkOrderSubmission } from '@/lib/api/types';
import { formatDateTime } from '@/lib/fixtrack/format';

function errorMessage(error: unknown) {
  const message = (error as { message?: string | string[] })?.message;
  if (Array.isArray(message)) return message.join(', ');
  return message ?? 'Something went wrong.';
}

function SubmissionImage({ orderId, submissionId, imageId, alt }: {
  orderId: string;
  submissionId: string;
  imageId: string;
  alt: string;
}) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    void fetchImageObjectUrl(submissionImagePath(orderId, submissionId, imageId)).then((next) => {
      if (cancelled) {
        if (next) URL.revokeObjectURL(next);
        return;
      }
      objectUrl = next;
      setUrl(next);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [orderId, submissionId, imageId]);

  if (!url) {
    return <div className="h-20 w-24 animate-pulse rounded-lg bg-surface-inset" />;
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className="h-20 w-24 rounded-lg border border-border object-cover" />;
}

/** The submission history, oldest first, with the manager's decision. */
export function SubmissionHistory({ order }: { order: WorkOrder }) {
  const submissions = order.submissions ?? [];

  if (submissions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-foreground">Completion submissions</h2>
      {submissions.map((submission: WorkOrderSubmission, index) => (
        <div key={submission.id} className="rounded-xl border border-border bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-foreground">
              #{index + 1} {submission.title}
            </p>
            <span className="text-[11px] text-muted-foreground">{formatDateTime(submission.createdAt)}</span>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Submitted by {submission.author.firstName} {submission.author.lastName}
          </p>
          <p className="mt-3 whitespace-pre-wrap text-[13px] leading-6 text-muted-foreground">
            {submission.description}
          </p>

          {submission.images.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {submission.images.map((image) => (
                <SubmissionImage
                  key={image.id}
                  orderId={order.id}
                  submissionId={submission.id}
                  imageId={image.id}
                  alt={image.originalFilename}
                />
              ))}
            </div>
          ) : null}

          {submission.reviews.length > 0 ? (
            <div className="mt-3 space-y-2">
              {submission.reviews.map((review) => (
                <div
                  key={review.id}
                  className={
                    review.decision === 'APPROVED'
                      ? 'rounded-lg border border-success/30 bg-success/10 px-3 py-2'
                      : 'rounded-lg border border-warning/30 bg-warning/10 px-3 py-2'
                  }
                >
                  <p className="text-[11px] font-semibold text-foreground">
                    {review.decision === 'APPROVED' ? 'Approved' : 'Improvements requested'} ·{' '}
                    {review.reviewer.firstName} {review.reviewer.lastName}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-[12px] text-muted-foreground">{review.notes}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

/** The technician's evidence form. At least one image is mandatory. */
function SubmitForm({ order, onDone }: { order: WorkOrder; onDone: (order: WorkOrder) => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<Array<{ file: File; url: string }>>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addImages = (files: FileList | null) => {
    if (!files) return;
    const next: Array<{ file: File; url: string }> = [];
    for (const file of Array.from(files)) {
      const problem = validateImage(file);
      if (problem) {
        setError(problem);
        return;
      }
      if (images.length + next.length >= MAX_IMAGES_PER_UPLOAD) {
        setError(`You can attach at most ${MAX_IMAGES_PER_UPLOAD} images.`);
        break;
      }
      next.push({ file, url: URL.createObjectURL(file) });
    }
    setError(null);
    setImages((current) => [...current, ...next]);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (title.trim().length < 3) {
      setError('Give the completion a short title.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Describe the work you did in at least 10 characters.');
      return;
    }
    if (images.length === 0) {
      setError('At least one completion image is required.');
      return;
    }
    setBusy(true);
    try {
      const response = await workOrdersApi.submit(
        order.id,
        { title: title.trim(), description: description.trim() },
        images.map((image) => image.file),
      );
      images.forEach((image) => URL.revokeObjectURL(image.url));
      onDone(response.data);
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <p className="text-xs text-muted-foreground">
        Describe what you did, what you resolved and anything the manager should know. The facility
        manager reviews it before the job is complete.
      </p>
      <div>
        <Label htmlFor="completion-title">Completion title</Label>
        <Input id="completion-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={150} placeholder="Replaced the mixer body and seals" />
      </div>
      <div>
        <Label htmlFor="completion-description">Completion description</Label>
        <Textarea id="completion-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={5000} placeholder="What you did, what was resolved and what you observed." />
      </div>
      <div>
        <Label htmlFor="completion-images">Completion images</Label>
        <label htmlFor="completion-images" className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted">
          <ImagePlusIcon className="h-4 w-4" />
          Add images
        </label>
        <input
          id="completion-images"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(event) => {
            addImages(event.target.files);
            event.target.value = '';
          }}
        />
        {images.length > 0 ? (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((image) => (
              <li key={image.url} className="relative overflow-hidden rounded-lg border border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt={image.file.name} className="h-20 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(image.url);
                    setImages((current) => current.filter((item) => item.url !== image.url));
                  }}
                  aria-label={`Remove ${image.file.name}`}
                  className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow"
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {error ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p> : null}
      <button type="submit" disabled={busy} className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk transition-colors hover:bg-primary-400 disabled:opacity-60">
        {busy ? 'Submitting…' : 'Submit for review'}
      </button>
    </form>
  );
}

/** Technician actions: accept, submit, and read the manager's feedback. */
export function TechnicianWorkOrderActions({ order, onChanged }: {
  order: WorkOrder;
  onChanged: (order: WorkOrder) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [holdReason, setHoldReason] = useState('');

  const accept = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await workOrdersApi.updateStatus(order.id, 'IN_PROGRESS');
      onChanged(response.data);
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setBusy(false);
    }
  };

  const allReviews = (order.submissions ?? []).flatMap((submission) => submission.reviews);
  const changesRequested = allReviews.filter((review) => review.decision === 'CHANGES_REQUESTED').at(-1);

  const requestHold = async () => {
    if (holdReason.trim().length < 5) {
      setError('Hold reason must be at least 5 characters.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await workOrdersApi.requestHold(order.id, holdReason.trim());
      setHoldReason('');
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {error ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p> : null}

      {order.status === 'ON_HOLD' && order.holdReason ? (
        <div className="rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-foreground">
          On hold by the facility manager: {order.holdReason}
        </div>
      ) : null}

      {order.status === 'ASSIGNED' ? (
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Accept this job to start work.</p>
          <button
            type="button"
            onClick={() => void accept()}
            disabled={busy}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk transition-colors hover:bg-primary-400 disabled:opacity-60"
          >
            <PlayCircleIcon className="h-4 w-4" />
            {busy ? 'Accepting…' : 'Accept work order'}
          </button>
        </div>
      ) : null}

      {order.status === 'IN_PROGRESS' ? (
        <div className="rounded-xl border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-foreground">Submit completed work</h2>
          {changesRequested ? (
            <p className="mt-1 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-[11px] text-foreground">
              The facility manager asked for improvements: {changesRequested.notes}
            </p>
          ) : null}
          <div className="mt-3">
            <SubmitForm order={order} onDone={onChanged} />
          </div>
        </div>
      ) : null}

      {order.status === 'IN_PROGRESS' ? (
        <div className="rounded-xl border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-foreground">Request a hold</h2>
          <p className="mt-1 text-xs text-muted-foreground">Ask the facility manager to put this work on hold. Explain why work cannot continue.</p>
          <div className="mt-3">
            <Label htmlFor="hold-request-reason">Hold reason</Label>
            <Textarea id="hold-request-reason" value={holdReason} onChange={(event) => setHoldReason(event.target.value)} maxLength={2000} />
          </div>
          <button
            type="button"
            onClick={() => void requestHold()}
            disabled={busy}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
          >
            <PauseCircleIcon className="h-4 w-4" />
            {busy ? 'Requesting…' : 'Request hold'}
          </button>
        </div>
      ) : null}

      {order.status === 'WAITING_FOR_REVIEW' ? (
        <div className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs text-muted-foreground">
          Your submission is waiting for the facility manager&rsquo;s review.
        </div>
      ) : null}
    </div>
  );
}

/** Facility manager actions: pause, resume, approve or ask for improvements. */
export function ManagerWorkOrderActions({ order, onChanged }: {
  order: WorkOrder;
  onChanged: (order: WorkOrder) => void;
}) {
  const [notes, setNotes] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [holdRequests, setHoldRequests] = useState<WorkOrderHoldRequest[]>([]);

  useEffect(() => {
    let cancelled = false;
    workOrdersApi
      .getHoldRequests(order.id)
      .then((response) => {
        if (!cancelled) setHoldRequests(response.data ?? []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [order.id, order.status]);

  const run = async (action: () => Promise<WorkOrder>) => {
    setBusy(true);
    setError(null);
    try {
      onChanged(await action());
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setBusy(false);
    }
  };

  const isTerminal = order.status === 'COMPLETED' || order.status === 'CANCELLED';

  const approveHold = async (requestId: string) => {
    setBusy(true);
    setError(null);
    try {
      const response = await workOrdersApi.approveHoldRequest(order.id, requestId, reviewNotes);
      onChanged(response.data);
      setHoldRequests((current) =>
        current.map((request) =>
          request.id === requestId ? { ...request, status: 'APPROVED' } : request,
        ),
      );
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setBusy(false);
    }
  };

  const rejectHold = async (requestId: string) => {
    setBusy(true);
    setError(null);
    try {
      await workOrdersApi.rejectHoldRequest(order.id, requestId, reviewNotes);
      setHoldRequests((current) =>
        current.map((request) =>
          request.id === requestId ? { ...request, status: 'REJECTED' } : request,
        ),
      );
    } catch (apiError) {
      setError(errorMessage(apiError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {error ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p> : null}

      {order.status === 'WAITING_FOR_REVIEW' ? (
        <div className="rounded-xl border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-foreground">Review the completed work</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Approve the completion, or ask the technician for improvements. Notes are required either way.
          </p>
          <div className="mt-3">
            <Label htmlFor="review-notes">Review notes</Label>
            <Textarea
              id="review-notes"
              value={reviewNotes}
              onChange={(event) => setReviewNotes(event.target.value)}
              maxLength={5000}
              placeholder="What you checked, or what still needs work."
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void run(() => workOrdersApi.review(order.id, { decision: 'APPROVED', notes: reviewNotes }).then((r) => r.data))}
              className="inline-flex items-center gap-2 rounded-lg bg-success px-3 py-2 text-xs font-medium text-brandInk transition-colors hover:opacity-90 disabled:opacity-60"
            >
              <CheckCircle2Icon className="h-4 w-4" />
              Approve completion
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void run(() => workOrdersApi.review(order.id, { decision: 'CHANGES_REQUESTED', notes: reviewNotes }).then((r) => r.data))}
              className="inline-flex items-center gap-2 rounded-lg border border-warning bg-warning/10 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-warning/20 disabled:opacity-60"
            >
              Request improvements
            </button>
          </div>
        </div>
      ) : null}

      {holdRequests.some((request) => request.status === 'PENDING') ? (
        <div className="rounded-xl border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-foreground">Pending hold requests</h2>
          <p className="mt-1 text-xs text-muted-foreground">A technician asked for this work to be put on hold. Review the reason and decide.</p>
          <div className="mt-3 space-y-3">
            {holdRequests
              .filter((request) => request.status === 'PENDING')
              .map((request) => (
                <div key={request.id} className="rounded-lg border border-border bg-surface-inset px-3 py-3">
                  <p className="text-[11px] font-medium text-foreground">
                    {request.requestedBy?.firstName} {request.requestedBy?.lastName}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-[12px] text-muted-foreground">{request.reason}</p>
                  <div className="mt-2">
                    <Label htmlFor="hold-decision-notes">Decision notes</Label>
                    <Textarea id="hold-decision-notes" value={reviewNotes} onChange={(event) => setReviewNotes(event.target.value)} maxLength={2000} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void approveHold(request.id)}
                      className="inline-flex items-center gap-2 rounded-lg bg-warning px-3 py-2 text-xs font-medium text-brandInk transition-colors hover:opacity-90 disabled:opacity-60"
                    >
                      <PauseCircleIcon className="h-4 w-4" />
                      Approve hold
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void rejectHold(request.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      ) : null}

      {order.status === 'ON_HOLD' ? (
        <div className="rounded-xl border border-border bg-surface p-4">
          <h2 className="text-sm font-semibold text-foreground">On hold</h2>
          <p className="mt-1 text-xs text-muted-foreground">Reason: {order.holdReason ?? 'not recorded'}</p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void run(() => workOrdersApi.resume(order.id).then((r) => r.data))}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk transition-colors hover:bg-primary-400 disabled:opacity-60"
          >
            <PlayCircleIcon className="h-4 w-4" />
            Resume work
          </button>
        </div>
      ) : null}
    </div>
  );
}
