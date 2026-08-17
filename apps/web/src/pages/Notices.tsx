import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { Notice } from '@coaching/shared';

const categoryOptions = [
  { label: 'General', value: 'general' },
  { label: 'Academic', value: 'academic' },
  { label: 'Administrative', value: 'administrative' },
  { label: 'Event', value: 'event' },
];

const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';

export function Notices() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [formErrors, setFormErrors] = useState<{ title?: string; content?: string }>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [form, setForm] = useState({
    title: '', content: '', category: 'general' as string,
    is_sticky: false, expires_at: null as Date | null,
  });

  useEffect(() => { loadNotices(); }, []);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadNotices = async () => {
    setLoading(true);
    try {
      const res = await api.getNotices();
      setNotices(arr(res.data?.data ?? res.data));
    } catch { showToast('error', 'Failed to load notices.'); setNotices([]); }
    finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof formErrors = {};
    if (!form.title.trim()) errs.title = 'Title is required.';
    if (!form.content.trim()) errs.content = 'Content is required.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (notice?: Notice) => {
    setFormErrors({});
    if (notice) {
      setIsEditing(true); setSelectedNotice(notice);
      setForm({
        title: notice.title, content: notice.content,
        category: notice.category || 'general',
        is_sticky: notice.is_sticky,
        expires_at: notice.expires_at ? new Date(notice.expires_at) : null,
      });
    } else {
      setIsEditing(false); setSelectedNotice(null);
      setForm({ title: '', content: '', category: 'general', is_sticky: false, expires_at: null });
    }
    setDialogVisible(true);
  };

  const saveNotice = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        category: form.category as Notice['category'],
        expires_at: form.expires_at ? form.expires_at.toISOString().split('T')[0] : undefined,
      };
      if (isEditing && selectedNotice) {
        await api.updateNotice(selectedNotice.id, payload);
        showToast('success', 'Notice updated.');
      } else {
        await api.createNotice(payload);
        showToast('success', 'Notice published.');
      }
      setDialogVisible(false); loadNotices();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to save notice.');
    } finally { setSaving(false); }
  };

  const confirmDelete = (notice: Notice) => {
    if (!window.confirm(`Delete notice "${notice.title}"?`)) return;
    (async () => {
      try { await api.deleteNotice(notice.id); showToast('success', 'Notice deleted.'); loadNotices(); }
      catch { showToast('error', 'Failed to delete notice.'); }
    })();
  };

  const categoryBody = (r: Notice) => (
    <Tag value={capitalize(r.category || 'general')} severity="info" />
  );

  const statusBody = (r: Notice) => (
    <div className="flex gap-1 flex-wrap">
      {r.is_sticky && <Tag value="Sticky" severity="warning" />}
      <Tag value={r.is_active ? 'Active' : 'Inactive'} severity={r.is_active ? 'success' : 'secondary'} />
    </div>
  );

  const dateBody = (r: Notice) => r.created_at
    ? new Date(r.created_at).toLocaleDateString('en-GB')
    : '—';

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Notices</h2><p className="text-gray-500">Manage system notices and announcements</p></div>
        <Button label="Post Notice" icon="pi pi-plus" onClick={() => openDialog()} />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={notices} loading={loading} paginator rows={10} stripedRows tableStyle={{ minWidth: '60rem' }} emptyMessage="No notices found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="title" header="Title" sortable body={(r: Notice) => (
            <div>
              <span className="font-medium">{r.title}</span>
              {r.is_sticky && <i className="pi pi-star-fill text-yellow-500 ml-1 text-xs" />}
            </div>
          )} />
          <Column header="Category" body={categoryBody} style={{ width: '140px' }} />
          <Column header="Status" body={statusBody} style={{ width: '140px' }} />
          <Column header="Posted" body={dateBody} style={{ width: '120px' }} />
          <Column field="expires_at" header="Expires" body={(r: Notice) => r.expires_at ? new Date(r.expires_at).toLocaleDateString('en-GB') : 'Never'} style={{ width: '120px' }} />
          <Column header="Actions" style={{ width: '110px' }} body={(r: Notice) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Notice' : 'Post Notice'} modal style={{ width: '560px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveNotice(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Title *</label>
            <InputText value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={`w-full ${formErrors.title ? 'p-invalid' : ''}`} />
            {formErrors.title && <small className="text-red-500 block">{formErrors.title}</small>}
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Content *</label>
            <InputTextarea value={form.content} onChange={(e: any) => setForm({ ...form, content: e.target.value })} rows={4} className={`w-full ${formErrors.content ? 'p-invalid' : ''}`} />
            {formErrors.content && <small className="text-red-500 block">{formErrors.content}</small>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Category</label>
              <Dropdown value={form.category} onChange={(e) => setForm({ ...form, category: e.value })} options={categoryOptions} className="w-full" />
            </div>
            <div><label className="font-medium text-slate-700 text-sm">Expires On</label>
              <Calendar value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.value })} dateFormat="yy-mm-dd" showIcon className="w-full" />
            </div>
          </div>
          <div className="flex gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_sticky} onChange={(e) => setForm({ ...form, is_sticky: e.target.checked })} className="w-4 h-4" />
              <span className="font-medium text-slate-700">Pin as sticky</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}