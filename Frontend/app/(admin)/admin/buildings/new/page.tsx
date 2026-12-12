'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeftIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { Input, Label, Select } from '@/components/ui/field';
import { buildingsApi, usersApi } from '@/lib/api/services';
import type { PublicUser } from '@/lib/api/types';

export default function AdminNewBuildingPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [code, setCode] = useState('');
  const [managerId, setManagerId] = useState('');
  const [managers, setManagers] = useState<PublicUser[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    usersApi
      .getAll({ role: 'FACILITY_MANAGER', status: 'ACTIVE', limit: 100 })
      .then((response) => setManagers(response.data.data ?? []))
      .catch(() => setManagers([]));
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await buildingsApi.create({
        name: name.trim(),
        code: code.trim().toUpperCase(),
        ...(address.trim() ? { address: address.trim() } : {}),
        ...(managerId ? { managerId } : {}),
      });
      router.push('/admin/buildings');
    } catch (apiError) {
      const message = (apiError as { message?: string | string[] })?.message;
      setError(Array.isArray(message) ? message.join(', ') : message ?? 'Could not create the building.');
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Link
        href="/admin/buildings"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        Back to buildings
      </Link>

      <PageHeader title="Add building" description="Create a building and optionally name its facility manager." />

      <form onSubmit={submit} className="space-y-4 rounded-xl border border-border bg-surface p-5" noValidate>
        <div>
          <Label htmlFor="name">Building name</Label>
          <Input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Maple Tower"
            maxLength={150}
            required
          />
        </div>

        <div>
          <Label htmlFor="code">Building code</Label>
          <Input
            id="code"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="MPL"
            maxLength={20}
            required
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            2 to 20 characters: letters, numbers, hyphens or underscores.
          </p>
        </div>

        <div>
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="12 Maple Street"
            maxLength={255}
          />
        </div>

        <div>
          <Label htmlFor="manager">Facility manager</Label>
          <Select id="manager" value={managerId} onChange={(event) => setManagerId(event.target.value)}>
            <option value="">No manager</option>
            {managers.map((manager) => (
              <option key={manager.id} value={manager.id}>
                {manager.firstName} {manager.lastName} · {manager.email}
              </option>
            ))}
          </Select>
        </div>

        {error ? (
          <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>
        ) : null}

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk transition-colors hover:bg-primary-400 disabled:opacity-60"
          >
            {saving ? 'Adding…' : 'Add building'}
          </button>
          <Link
            href="/admin/buildings"
            className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
