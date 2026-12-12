'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeftIcon, UserPlusIcon } from 'lucide-react';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';
import { authApi, usersApi } from '@/lib/api/services';
import { getStoredUser } from '@/lib/api/auth';

interface BuildingOption {
  id: string;
  name: string;
  code: string;
}

export default function FacilityManagerNewTechnicianPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [buildingId, setBuildingId] = useState('');
  const [buildings, setBuildings] = useState<BuildingOption[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredUser();
    setBuildingId(stored?.buildingId ?? '');
    authApi
      .getBuildings()
      .then((response) => setBuildings((response.data as BuildingOption[]) ?? []))
      .catch(() => setBuildings([]));
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await usersApi.create({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        role: 'TECHNICIAN',
        ...(buildingId ? { buildingId } : {}),
      });
      router.push('/facility-manager/users');
    } catch (apiError) {
      setError((apiError as { message?: string })?.message ?? 'Could not add the technician.');
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        href="/facility-manager/users"
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="h-3.5 w-3.5" />
        Back to users
      </Link>

      <PageHeader
        title="Add technician"
        description="Create a technician account. The technician gets a password you give them."
      />

      <form onSubmit={submit} className="max-w-xl space-y-4 rounded-xl border border-border bg-surface p-5" noValidate>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="firstName">First name</Label>
            <Input
              id="firstName"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              placeholder="John"
              required
            />
          </div>
          <div>
            <Label htmlFor="lastName">Last name</Label>
            <Input
              id="lastName"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              placeholder="Doe"
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="john.doe@example.com"
            autoComplete="off"
            required
          />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            required
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Use an uppercase letter, a lowercase letter, a number and a special character.
          </p>
        </div>

        <div>
          <Label htmlFor="building">Building</Label>
          <Select
            id="building"
            value={buildingId}
            onChange={(event) => setBuildingId(event.target.value)}
          >
            <option value="">No building</option>
            {buildings.map((building) => (
              <option key={building.id} value={building.id}>
                {building.name}
              </option>
            ))}
          </Select>
        </div>

        {error ? (
          <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </p>
        ) : null}

        <div className="flex items-center gap-2 pt-1">
          <Button type="submit" disabled={saving}>
            <UserPlusIcon className="h-4 w-4" />
            {saving ? 'Adding…' : 'Add technician'}
          </Button>
          <Link
            href="/facility-manager/users"
            className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-[11px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
