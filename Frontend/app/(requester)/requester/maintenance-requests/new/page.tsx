'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeftIcon, ImagePlusIcon, XIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { Input, Label, Select, Textarea } from '@/components/ui/field';
import { maintenanceRequestsApi } from '@/lib/api/services';
import { getStoredUser } from '@/lib/api/auth';
import { categoryLabels } from '@/lib/fixtrack/format';
import {
  MAX_IMAGES_PER_UPLOAD,
  validateImage,
} from '@/lib/api/files';
import type { MaintenanceCategory, MaintenancePriority } from '@/lib/api/types';

const categories = Object.keys(categoryLabels) as MaintenanceCategory[];
const priorities: MaintenancePriority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export default function NewMaintenanceRequestPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<MaintenanceCategory>('PLUMBING');
  const [priority, setPriority] = useState<MaintenancePriority>('MEDIUM');
  const [images, setImages] = useState<Array<{ file: File; url: string }>>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The building comes from the account: the form never lets a requester pick
  // one, and the API ignores any building id on this route for a requester.
  useEffect(() => {
    const user = getStoredUser();
    if (!user) return;
    if (!user.buildingId) {
      setError('Your account is not linked to a building yet. Ask an administrator to assign you to one.');
      return;
    }
  }, []);

  const addImages = (files: FileList | null) => {
    if (!files) return;
    const next: Array<{ file: File; url: string }> = [];
    const problems: string[] = [];

    for (const file of Array.from(files)) {
      const problem = validateImage(file);
      if (problem) {
        problems.push(problem);
        continue;
      }
      if (images.length + next.length >= MAX_IMAGES_PER_UPLOAD) {
        problems.push(`You can attach at most ${MAX_IMAGES_PER_UPLOAD} images.`);
        break;
      }
      next.push({ file, url: URL.createObjectURL(file) });
    }

    if (problems.length > 0) setError(problems[0]);
    else setError(null);
    setImages((current) => [...current, ...next]);
  };

  const removeImage = (url: string) => {
    URL.revokeObjectURL(url);
    setImages((current) => current.filter((image) => image.url !== url));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (title.trim().length < 3) {
      setError('The title must be at least 3 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('The description must be at least 10 characters.');
      return;
    }
    setBusy(true);
    try {
      const response = await maintenanceRequestsApi.create({
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
      });

      // The request exists now; its images are attached to it. A failed upload
      // does not undo the report, so the requester is told which part failed.
      if (images.length > 0) {
        try {
          await maintenanceRequestsApi.addImages(
            response.data.id,
            images.map((image) => image.file),
          );
        } catch {
          setError('The request was submitted, but the images could not be uploaded.');
          setBusy(false);
          images.forEach((image) => URL.revokeObjectURL(image.url));
          return;
        }
      }

      images.forEach((image) => URL.revokeObjectURL(image.url));
      router.push(`/requester/maintenance-requests/${response.data.id}`);
    } catch (apiError) {
      const message = (apiError as { message?: string | string[] })?.message;
      setError(Array.isArray(message) ? message.join(', ') : message ?? 'Could not submit the request.');
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="New maintenance request"
        description="Report a problem and a facility manager will triage it."
        actions={
          <Link
            href="/requester/maintenance-requests"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-surface-inset px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back
          </Link>
        }
      />

      <form onSubmit={submit} className="space-y-4 rounded-xl border border-border bg-surface p-5" noValidate>
        <div>
          <Label htmlFor="title">Title</Label>
          <Input id="title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Leaking pipe in the kitchen" maxLength={150} />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the problem, its location and how urgent it is." maxLength={5000} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="category">Category</Label>
            <Select id="category" value={category} onChange={(event) => setCategory(event.target.value as MaintenanceCategory)}>
              {categories.map((item) => (
                <option key={item} value={item}>{categoryLabels[item]}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="priority">Priority</Label>
            <Select id="priority" value={priority} onChange={(event) => setPriority(event.target.value as MaintenancePriority)}>
              {priorities.map((item) => (
                <option key={item} value={item}>{item.toLowerCase()}</option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="images">Photos</Label>
          <p className="mb-2 text-[11px] text-muted-foreground">
            Attach up to {MAX_IMAGES_PER_UPLOAD} JPEG, PNG or WebP images of 5 MB or less. The request goes to your assigned building.
          </p>
          <label
            htmlFor="images"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ImagePlusIcon className="h-4 w-4" />
            Add images
          </label>
          <input
            id="images"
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
                  <img src={image.url} alt={image.file.name} className="h-24 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(image.url)}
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

        {error ? (
          <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>
        ) : null}

        <div className="flex justify-end gap-2 pt-1">
          <Link href="/requester/maintenance-requests" className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground hover:bg-muted">
            Cancel
          </Link>
          <button type="submit" disabled={busy} className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk transition-colors hover:bg-primary-400 disabled:opacity-60">
            {busy ? 'Submitting…' : 'Submit request'}
          </button>
        </div>
      </form>
    </div>
  );
}
