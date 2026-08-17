import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { Permission } from '@coaching/shared';

const permissionGroups = ['students', 'courses', 'batches', 'teachers', 'enrollments', 'attendance', 'payments', 'expenses', 'exams', 'reports', 'settings', 'users', 'general'];

export function Permissions() {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState<Permission | null>(null);
  const [formErrors, setFormErrors] = useState<{ name?: string; slug?: string }>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const slugFromName = (name: string) => name.toLowerCase().replace(/\s+[a-z]/g, s => s[0] + s[1].toUpperCase()).replace(/\s+/g, '-');

  const [form, setForm] = useState({ name: '', slug: '', description: '', group: 'general' });

  useEffect(() => { loadPermissions(); }, []);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadPermissions = async () => {
    setLoading(true);
    try {
      const res = await api.getPermissions();
      const data = arr(res.data?.permissions ?? res.data ?? []);
      setPermissions(Array.isArray(data) ? data : []);
    } catch {
      showToast('error', 'Failed to load permissions.');
      setPermissions([]);
    } finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof formErrors = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.slug.trim()) errs.slug = 'Slug is required.';
    else if (!/^[a-z0-9-]+$/.test(form.slug)) errs.slug = 'Slug must be lowercase letters, numbers, and hyphens.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (permission?: Permission) => {
    setFormErrors({});
    if (permission) {
      setIsEditing(true); setSelectedPermission(permission);
      setForm({ name: permission.name, slug: permission.slug, description: permission.description || '', group: permission.group || 'general' });
    } else {
      setIsEditing(false); setSelectedPermission(null);
      setForm({ name: '', slug: '', description: '', group: 'general' });
    }
    setDialogVisible(true);
  };

  const savePermission = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (isEditing && selectedPermission) {
        await api.updatePermission(selectedPermission.id, form);
        showToast('success', 'Permission updated.');
      } else {
        await api.createPermission(form);
        showToast('success', 'Permission created.');
      }
      setDialogVisible(false);
      loadPermissions();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || Object.values(err.response?.data?.errors ?? {}).flat()[0] || 'Failed to save permission.');
    } finally { setSaving(false); }
  };

  const confirmDelete = (permission: Permission) => {
    if (!window.confirm(`Delete permission "${permission.name}"?`)) return;
    (async () => {
      try { await api.deletePermission(permission.id); showToast('success', 'Permission deleted.'); loadPermissions(); }
      catch { showToast('error', 'Failed to delete permission.'); }
    })();
  };

  const groupOptions = permissionGroups.map(g => ({ label: g.charAt(0).toUpperCase() + g.slice(1), value: g }));

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Permissions</h2><p className="text-gray-500">Manage granular system permissions</p></div>
        <Button label="Add Permission" icon="pi pi-plus" onClick={() => openDialog()} />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={permissions} loading={loading} paginator rows={15} stripedRows tableStyle={{ minWidth: '60rem' }} emptyMessage="No permissions found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="name" header="Name" sortable />
          <Column field="slug" header="Slug" body={(r: Permission) => <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{r.slug}</code>} />
          <Column header="Group" body={(r: Permission) => <Tag value={r.group} severity="secondary" />} style={{ width: '130px' }} />
          <Column field="description" header="Description" body={(r: Permission) => r.description || '—'} />
          <Column header="Actions" style={{ width: '110px' }} body={(r: Permission) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Permission' : 'Add Permission'} modal style={{ width: '480px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); savePermission(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Name *</label>
            <InputText value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: slugFromName(e.target.value) })} className={`w-full ${formErrors.name ? 'p-invalid' : ''}`} />
            {formErrors.name && <small className="text-red-500 block">{formErrors.name}</small>}
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Slug *</label><InputText value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} className={`w-full ${formErrors.slug ? 'p-invalid' : ''}`} />
            {formErrors.slug && <small className="text-red-500 block">{formErrors.slug}</small>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Group</label>
              <InputText value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value.toLowerCase().replace(/\s+/g, '-') })} className="w-full" />
            </div>
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Description</label><InputTextarea value={form.description} onChange={(e: any) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full" /></div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}