import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputSwitch } from 'primereact/inputswitch';
import { Checkbox } from 'primereact/checkbox';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { Role, Permission } from '@coaching/shared';

interface RoleForm {
  name: string;
  slug: string;
  description: string;
  is_default: boolean;
  permission_ids: number[];
}

export function Roles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [formErrors, setFormErrors] = useState<{ name?: string; slug?: string }>({});
  const [allPermissions, setAllPermissions] = useState<Record<string, Permission[]>>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [form, setForm] = useState<RoleForm>({
    name: '', slug: '', description: '', is_default: false, permission_ids: [],
  });

  useEffect(() => { loadData(); }, []);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadData = async () => {
    setLoading(true);
    try {
      const [rRes, pRes] = await Promise.all([api.getRoles(), api.getPermissions()]);
      const perms = arr(pRes.data?.permissions ?? pRes.data);
      setPermissions(perms);
      setAllPermissions(
        perms.reduce((acc: Record<string, Permission[]>, p: Permission) => {
          const g = p.group || 'general';
          if (!acc[g]) acc[g] = [];
          acc[g].push(p);
          return acc;
        }, {})
      );
      const roleData = rRes.data?.data ?? rRes.data ?? [];
      setRoles(Array.isArray(roleData) ? roleData : []);
    } catch {
      showToast('error', 'Failed to load data.');
      setRoles([]);
    } finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof formErrors = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.slug.trim()) errs.slug = 'Slug is required.';
    else if (!/^[a-z0-9-]+$/.test(form.slug)) errs.slug = 'Slug must be lowercase letters, numbers, and hyphens only.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (role?: Role) => {
    setFormErrors({});
    if (role) {
      setIsEditing(true); setSelectedRole(role);
      setForm({
        name: role.name,
        slug: role.slug,
        description: role.description || '',
        is_default: role.is_default ?? false,
        permission_ids: role.permissions?.map(p => p.id) ?? [],
      });
    } else {
      setIsEditing(false); setSelectedRole(null);
      setForm({ name: '', slug: '', description: '', is_default: false, permission_ids: [] });
    }
    setDialogVisible(true);
  };

  const saveRole = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { ...form };
      if (isEditing && selectedRole) {
        await api.updateRole(selectedRole.id, payload);
        showToast('success', 'Role updated.');
      } else {
        await api.createRole(payload);
        showToast('success', 'Role created.');
      }
      setDialogVisible(false);
      loadData();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || Object.values(err.response?.data?.errors ?? {}).flat()[0] || 'Failed to save role.');
    } finally { setSaving(false); }
  };

  const confirmDelete = (role: Role) => {
    if (!window.confirm(`Delete role "${role.name}"?`)) return;
    (async () => {
      try { await api.deleteRole(role.id); showToast('success', 'Role deleted.'); loadData(); }
      catch (err: any) { showToast('error', err.response?.data?.message || 'Failed to delete role.'); }
    })();
  };

  const togglePerm = (id: number) => {
    setForm(f => ({
      ...f,
      permission_ids: f.permission_ids.includes(id)
        ? f.permission_ids.filter(p => p !== id)
        : [...f.permission_ids, id],
    }));
  };

  const permBody = (r: Role) => {
    const count = r.permissions?.length ?? 0;
    return <Tag value={`${count} permissions`} severity="info" />;
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Roles</h2><p className="text-gray-500">Manage roles and permissions</p></div>
        <Button label="Add Role" icon="pi pi-plus" onClick={() => openDialog()} />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={roles} loading={loading} paginator rows={10} stripedRows tableStyle={{ minWidth: '55rem' }} emptyMessage="No roles found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="name" header="Name" sortable />
          <Column field="slug" header="Slug" />
          <Column field="description" header="Description" body={(r: Role) => r.description || '—'} />
          <Column header="Permissions" body={permBody} />
          <Column header="Default" body={(r: Role) => r.is_default ? <Tag value="Yes" severity="success" /> : <Tag value="No" severity="secondary" />} style={{ width: '90px' }} />
          <Column header="Actions" style={{ width: '110px' }} body={(r: Role) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" disabled={r.is_default} onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Role' : 'Add Role'} modal style={{ width: '600px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveRole(); }} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Name *</label><InputText value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`w-full ${formErrors.name ? 'p-invalid' : ''}`} />
              {formErrors.name && <small className="text-red-500 block">{formErrors.name}</small>}</div>
            <div><label className="font-medium text-slate-700 text-sm">Slug *</label><InputText value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} className={`w-full ${formErrors.slug ? 'p-invalid' : ''}`} />
              {formErrors.slug && <small className="text-red-500 block">{formErrors.slug}</small>}</div>
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Description</label><InputTextarea value={form.description} onChange={(e: any) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full" /></div>
          <div><label className="font-medium text-slate-700 text-sm">Permissions</label>
            <div className="mt-2 border rounded p-3 max-h-64 overflow-y-auto space-y-4">
              {Object.entries(allPermissions).map(([group, perms]) => (
                <div key={group}>
                  <div className="text-xs font-semibold text-slate-500 uppercase mb-1">{group}</div>
                  <div className="flex flex-wrap gap-2">
                    {perms.map((p: Permission) => (
                      <label key={p.id} className={`flex items-center gap-1.5 text-sm px-2 py-1 rounded cursor-pointer border ${form.permission_ids.includes(p.id) ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <Checkbox checked={form.permission_ids.includes(p.id)} onChange={() => togglePerm(p.id)} />
                        <span className="text-slate-700">{p.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}