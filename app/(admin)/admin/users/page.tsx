'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { EyeIcon } from 'lucide-react';
import { Table, TableHeader, TableRow, TableCell, TableBody } from '@/components/shared/ui/table';
import { Button } from '@/components/ui/button';
import { Modal, Field } from '@/components/app/modal';
import { Input, Label, Select } from '@/components/ui/field';
import { PasswordInput } from '@/components/ui/password-input';
import { PhoneNumberInput } from '@/components/ui/phone-number-input';
import type { Building, PublicUser, UserRole } from '@/lib/api/types';
import { buildingsApi, usersApi } from '@/lib/api/services';
import { cn } from '@/lib/utils';

const creatableRoles: UserRole[] = ['ADMIN', 'FACILITY_MANAGER', 'TECHNICIAN'];

function errorMessage(error: unknown) {
  const message = (error as { message?: string | string[] })?.message;
  if (Array.isArray(message)) return message.join(', ');
  return message ?? 'Something went wrong.';
}

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  password: '',
  role: 'TECHNICIAN' as UserRole,
  buildingId: '',
};

export default function AdminUsersPage() {
  const [allUsers, setAllUsers] = useState<PublicUser[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [editing, setEditing] = useState<PublicUser | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editError, setEditError] = useState<string | null>(null);

  const loadUsers = async () => {
    try {
      const response = await usersApi.getAll({ limit: 100 });
      setAllUsers(response.data.data ?? []);
    } catch (apiError) {
      setListError(errorMessage(apiError));
      setAllUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
    buildingsApi
      .getAll()
      .then((response) => setBuildings(response.data ?? []))
      .catch(() => setBuildings([]));
  }, []);

  const createUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      await usersApi.create({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        ...(form.phoneNumber.trim() ? { phoneNumber: form.phoneNumber.trim() } : {}),
        ...(form.buildingId ? { buildingId: form.buildingId } : {}),
      });
      setAddOpen(false);
      setForm(emptyForm);
      await loadUsers();
    } catch (apiError) {
      setFormError(errorMessage(apiError));
    } finally {
      setSaving(false);
    }
  };

  const openEdit = async (user: PublicUser) => {
    setEditing(user);
    setEditOpen(true);
    setEditLoading(true);
    setEditError(null);
    try {
      const response = await usersApi.getById(user.id);
      const full = response.data;
      setEditing(full);
      setEditForm({
        firstName: full.firstName,
        lastName: full.lastName,
        email: full.email,
        phoneNumber: full.phoneNumber ?? '',
        password: '',
        role: full.role,
        buildingId: full.buildingId ?? '',
      });
    } catch (apiError) {
      setEditError(errorMessage(apiError));
    } finally {
      setEditLoading(false);
    }
  };

  const updateUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    setEditError(null);
    setSaving(true);
    try {
      await usersApi.update(editing.id, {
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        email: editForm.email.trim(),
        phoneNumber: editForm.phoneNumber.trim() ? editForm.phoneNumber.trim() : null,
        role: editForm.role,
        buildingId: editForm.buildingId ? editForm.buildingId : null,
      });
      setEditOpen(false);
      setEditing(null);
      await loadUsers();
    } catch (apiError) {
      setEditError(errorMessage(apiError));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex h-96 items-center justify-center">Loading users...</div>;

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Users Management</h2>
        <Button
          onClick={() => {
            setForm(emptyForm);
            setFormError(null);
            setAddOpen(true);
          }}
          className="flex items-center gap-2"
        >
          Add new user
        </Button>
      </div>

      {listError ? (
        <p className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{listError}</p>
      ) : null}

      <Table>
        <TableHeader>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Role</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {allUsers.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                {user.firstName} {user.lastName}
              </TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <span className={cn(
                  'rounded px-2 py-1 text-[10px] font-medium ',
                  user.role === 'ADMIN' ? 'bg-primary-100 text-primary-800' :
                  user.role === 'FACILITY_MANAGER' ? 'bg-secondary-100 text-secondary-800' :
                  user.role === 'TECHNICIAN' ? 'bg-tertiary-100 text-tertiary-800' :
                  'bg-success-100 text-success-800',
                )}>
                  {user.role}
                </span>
              </TableCell>
              <TableCell className="capitalize">{user.status.toLowerCase().replace(/_/g, ' ')}</TableCell>
              <TableCell>
                <Link href={`/admin/users/${user.id}`} aria-label={`View ${user.firstName} ${user.lastName}`} title="View user details" className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
                  <EyeIcon className="h-4 w-4" />
                </Link>
                <Button size="sm" className="px-3 py-1.5 text-[10px]" onClick={() => void openEdit(user)}>
                  Edit
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {allUsers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5}>No users found.</TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add new user" description="Create an administrator, facility manager or technician.">
        <form onSubmit={createUser} className="space-y-3" noValidate>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="new-first">First name</Label>
              <Input id="new-first" value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} required maxLength={100} />
            </div>
            <div>
              <Label htmlFor="new-last">Last name</Label>
              <Input id="new-last" value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} required maxLength={100} />
            </div>
          </div>
          <div>
            <Label htmlFor="new-email">Email</Label>
            <Input id="new-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="new-phone">Phone (optional)</Label>
              <PhoneNumberInput id="new-phone" value={form.phoneNumber} onChange={(phoneNumber) => setForm({ ...form, phoneNumber })} />
            </div>
            <div>
              <Label htmlFor="new-password">Password</Label>
              <PasswordInput id="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="new-role">Role</Label>
              <Select id="new-role" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as UserRole })}>
                {creatableRoles.map((role) => (
                  <option key={role} value={role}>{role.toLowerCase().replace(/_/g, ' ')}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="new-building">Building</Label>
              <Select id="new-building" value={form.buildingId} onChange={(event) => setForm({ ...form, buildingId: event.target.value })}>
                <option value="">No building</option>
                {buildings.map((building) => (
                  <option key={building.id} value={building.id}>{building.name}</option>
                ))}
              </Select>
            </div>
          </div>
          {formError ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{formError}</p> : null}
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setAddOpen(false)} className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk disabled:opacity-60">
              {saving ? 'Creating…' : 'Create user'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={editing ? `Edit ${editing.firstName} ${editing.lastName}` : 'Edit user'}>
        {editLoading ? (
          <p className="text-xs text-muted-foreground">Loading the account…</p>
        ) : (
          <form onSubmit={updateUser} className="space-y-3" noValidate>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="edit-first">First name</Label>
                <Input id="edit-first" value={editForm.firstName} onChange={(event) => setEditForm({ ...editForm, firstName: event.target.value })} required maxLength={100} />
              </div>
              <div>
                <Label htmlFor="edit-last">Last name</Label>
                <Input id="edit-last" value={editForm.lastName} onChange={(event) => setEditForm({ ...editForm, lastName: event.target.value })} required maxLength={100} />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-email">Email</Label>
              <Input id="edit-email" type="email" value={editForm.email} onChange={(event) => setEditForm({ ...editForm, email: event.target.value })} required />
            </div>
            <div>
              <Label htmlFor="edit-phone">Phone</Label>
              <PhoneNumberInput id="edit-phone" value={editForm.phoneNumber} onChange={(phoneNumber) => setEditForm({ ...editForm, phoneNumber })} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="edit-role">Role</Label>
                <Select id="edit-role" value={editForm.role} onChange={(event) => setEditForm({ ...editForm, role: event.target.value as UserRole })}>
                  {(['ADMIN', 'FACILITY_MANAGER', 'TECHNICIAN', 'REQUESTER'] as UserRole[]).map((role) => (
                    <option key={role} value={role}>{role.toLowerCase().replace(/_/g, ' ')}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-building">Building</Label>
                <Select id="edit-building" value={editForm.buildingId} onChange={(event) => setEditForm({ ...editForm, buildingId: event.target.value })}>
                  <option value="">No building</option>
                  {buildings.map((building) => (
                    <option key={building.id} value={building.id}>{building.name}</option>
                  ))}
                </Select>
              </div>
            </div>
            <Field label="Account status">
              <span className="capitalize text-muted-foreground">{editing?.status.toLowerCase().replace(/_/g, ' ')}</span>
            </Field>
            {editError ? <p className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{editError}</p> : null}
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setEditOpen(false)} className="rounded-lg border border-border bg-surface-inset px-3 py-2 text-xs font-medium">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-primary-500 px-3 py-2 text-xs font-medium text-brandInk disabled:opacity-60">
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
