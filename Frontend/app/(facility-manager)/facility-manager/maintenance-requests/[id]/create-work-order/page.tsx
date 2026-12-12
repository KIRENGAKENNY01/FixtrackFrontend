'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { Input, Label, Select, Textarea } from '@/components/ui/field';
import { FormSkeleton } from '@/components/app/skeletons';
import { maintenanceRequestsApi, workOrdersApi } from '@/lib/api/services';
import type { MaintenancePriority, MaintenanceRequest, TechnicianWorkload } from '@/lib/api/types';
import { categoryLabels } from '@/lib/fixtrack/format';

const priorities: MaintenancePriority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

function toIso(value: string) {
  return value ? new Date(value).toISOString() : undefined;
}

export default function CreateWorkOrderPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const requestId = params.id;

  const [request, setRequest] = useState<MaintenanceRequest | null>(null);
  const [technicians, setTechnicians] = useState<TechnicianWorkload[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [priority, setPriority] = useState<MaintenancePriority>('MEDIUM');
  const [scheduledStartDate, setScheduledStartDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [technicianId, setTechnicianId] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [requestRes, techRes] = await Promise.all([
          maintenanceRequestsApi.getById(requestId),
          workOrdersApi.getTechnicians(),
        ]);
        if (cancelled) return;
        const data = requestRes.data;
        setRequest(data);
        setTitle(data.title);
        setDescription(data.description);
        setPriority(data.priority);
        setTechnicians(techRes.data ?? []);
      } catch (apiError) {
        if (cancelled) return;
        setError((apiError as { message?: string })?.message ?? 'Could not load the maintenance request.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [requestId]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (description.trim().length < 10) {
      setFormError('The description must be at least 10 characters.');
      return;
    }
    if (instructions.trim().length < 5) {
      setFormError('The instructions must be at least 5 characters.');
      return;
    }
    setBusy(true);
    try {
      await workOrdersApi.create({
        maintenanceRequestId: requestId,
        title: title.trim(),
        description: description.trim(),
        instructions: instructions.trim(),
        priority,
        ...(scheduledStartDate ? { scheduledStartDate: toIso(scheduledStartDate) } : {}),
        ...(deadline ? { deadline: toIso(deadline) } : {}),
        ...(technicianId ? { technicianId } : {}),
      });
      router.push('/facility-manager/work-orders');
    } catch (apiError) {
      const message = (apiError as { message?: string | string[] })?.message;
      setFormError(Array.isArray(message) ? message.join(', ') : message ?? 'Could not create the work order.');
      setBusy(false);
    }
  };

  if (loading) return <FormSkeleton />;

  if (error || !request) {
    return (
      <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
        {error ?? 'Maintenance request not found.'}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Create work order"
        description={`From request: ${request.title}`}
        actions={
          <Link href="/facility-manager/maintenance-requests" className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface-inset px-3 text-xs font-medium text-foreground hover:bg-muted">
            <ArrowLeftIcon className="h-4 w-4" />
            Back
          </Link>
        }
      />

      <div className="rounded-xl border border-border bg-surface p-4 text-sm">
        <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Maintenance request</p>
        <p className="mt-1 font-medium text-foreground">{request.title}</p>
        <p className="text-xs text-muted-foreground">
          {request.building?.name} · {categoryLabels[request.category]} · reported by {request.createdBy?.firstName} {request.createdBy?.lastName}
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4 rounded-xl border border-border bg-surface p-5" noValidate>
        <div>
          <Label htmlFor="title">Work order title</Label>
          <Input id="title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={150} />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" value={description} onChange={(event) => setDescription(event.target.value)} />
        </div>
        <div>
          <Label htmlFor="instructions">Instructions</Label>
          <Textarea id="instructions" value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="What the technician must do, and any safety steps." />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="priority">Priority</Label>
            <Select id="priority" value={priority} onChange={(event) => setPriority(event.target.value as MaintenancePriority)}>
              {priorities.map((item) => (
                <option key={item} value={item}>{item.toLowerCase()}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="technician">Technician</Label>
            <Select id="technician" value={technicianId} onChange={(event) => setTechnicianId(event.target.value)}>
              <option value="">Unassigned</option>
              {technicians.map((tech) => (
                <option key={tech.technicianId} value={tech.technicianId}>
                  {tech.firstName} {tech.lastName} · {tech.activeWorkOrders} active
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="start">Scheduled start</Label>
            <Input id="start" type="datetime-local" value={scheduledStartDate} onChange={(event) => setScheduledStartDate(event.target.value)} />
          </div>
          <div>
            <Label htmlFor="deadline">Deadline</Label>
            <Input id="deadline" type="datetime-local" value={deadline} onChange={(event) => setDeadline(event.target.value)} />
          </div>
        </div>

        {formError ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{formError}</p> : null}

        <div className="flex justify-end gap-2 pt-1">
          <Link href="/facility-manager/maintenance-requests" className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground hover:bg-muted">
            Cancel
          </Link>
          <button type="submit" disabled={busy} className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk hover:bg-primary-400 disabled:opacity-60">
            {busy ? 'Creating…' : 'Create work order'}
          </button>
        </div>
      </form>
    </div>
  );
}
