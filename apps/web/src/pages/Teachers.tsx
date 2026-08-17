import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { Teacher } from '@coaching/shared';

const roleOptions = ['Teacher', 'Staff', 'Admin'];

export function Teachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [form, setForm] = useState({
    name: '', phone: '', email: '', qualification: '', role: 'Teacher', institution: '', address: ''
  });

  useEffect(() => { loadTeachers(); }, []);

  const loadTeachers = async () => {
    setLoading(true);
    try {
      const res = await api.getTeachers();
      setTeachers(Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : []);
    } catch { showToast('error', 'Failed to load teachers.'); setTeachers([]); }
    finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.phone.trim()) errs.phone = 'Phone is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (teacher?: Teacher) => {
    setErrors({});
    if (teacher) {
      setIsEditing(true); setSelectedTeacher(teacher);
      setForm({
        name: teacher.name, phone: teacher.phone || '', email: teacher.email || '',
        qualification: teacher.qualification || '', role: (teacher as any).role || 'Teacher',
        institution: (teacher as any).institution || '', address: (teacher as any).address || ''
      });
    } else {
      setIsEditing(false); setSelectedTeacher(null);
      setForm({ name: '', phone: '', email: '', qualification: '', role: 'Teacher', institution: '', address: '' });
    }
    setDialogVisible(true);
  };

  const saveTeacher = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (isEditing && selectedTeacher) { await api.updateTeacher(selectedTeacher.id, form); showToast('success', 'Teacher updated.'); }
      else { await api.createTeacher(form); showToast('success', 'Teacher created.'); }
      setDialogVisible(false); loadTeachers();
    } catch (err: any) { showToast('error', err.response?.data?.message || Object.values(err.response?.data?.errors ?? {}).flat()[0] || 'Failed to save teacher.'); }
    finally { setSaving(false); }
  };

  const confirmDelete = (teacher: Teacher) => {
    if (!window.confirm(`Delete "${teacher.name}"?`)) return;
    (async () => {
      try { await api.deleteTeacher(teacher.id); showToast('success', 'Teacher deleted.'); loadTeachers(); }
      catch { showToast('error', 'Failed to delete teacher.'); }
    })();
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Teachers</h2><p className="text-gray-500">Manage teacher records</p></div>
        <Button label="Add Teacher" icon="pi pi-plus" onClick={() => openDialog()} />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={teachers} loading={loading} paginator rows={10} stripedRows emptyMessage="No teachers found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="name" header="Name" sortable />
          <Column field="phone" header="Phone" />
          <Column field="email" header="Email" body={(r: Teacher) => r.email || '—'} />
          <Column field="qualification" header="Qualification" />
          <Column body={(r: Teacher) => <Tag value={(r as any).role || 'Teacher'} /> } header="Role" />
          <Column header="Status" style={{ width: '100px' }} body={(r: Teacher) => (
            <Tag value={r.is_active !== false ? 'Active' : 'Inactive'} severity={r.is_active !== false ? 'success' : 'secondary'} />
          )} />
          <Column header="Actions" style={{ width: '110px' }} body={(r: Teacher) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Teacher' : 'Add Teacher'} modal style={{ width: '520px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveTeacher(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Name *</label><InputText value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`w-full ${errors.name ? 'p-invalid' : ''}`} />{errors.name && <small className="text-red-500 block">{errors.name}</small>}</div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Phone *</label><InputText value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={`w-full ${errors.phone ? 'p-invalid' : ''}`} />{errors.phone && <small className="text-red-500 block">{errors.phone}</small>}</div>
            <div><label className="font-medium text-slate-700 text-sm">Email</label><InputText type="email" value={form.email} onChange={(e: any) => setForm({ ...form, email: e.target.value })} className="w-full" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Qualification</label><InputText value={form.qualification} onChange={(e: any) => setForm({ ...form, qualification: e.target.value })} className="w-full" /></div>
            <div><label className="font-medium text-slate-700 text-sm">Role</label><Dropdown value={form.role} onChange={(e) => setForm({ ...form, role: e.value })} options={roleOptions} className="w-full" /></div>
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Institution</label><InputText value={form.institution} onChange={(e: any) => setForm({ ...form, institution: e.target.value })} className="w-full" /></div>
          <div><label className="font-medium text-slate-700 text-sm">Address</label><InputTextarea value={form.address} onChange={(e: any) => setForm({ ...form, address: e.target.value })} rows={2} className="w-full" /></div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}