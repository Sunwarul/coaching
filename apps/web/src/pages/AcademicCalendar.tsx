import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { AcademicCalendar } from '@coaching/shared';

const typeOptions = [
  { label: 'Holiday', value: 'holiday' },
  { label: 'Event', value: 'event' },
  { label: 'Exam', value: 'exam' },
  { label: 'Meeting', value: 'meeting' },
  { label: 'Admission', value: 'admission' },
  { label: 'Other', value: 'other' },
];

export function AcademicCalendar_() {
  const [events, setEvents] = useState<AcademicCalendar[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selected, setSelected] = useState<AcademicCalendar | null>(null);
  const [formErrors, setFormErrors] = useState<{ date?: string; title?: string }>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [year, setYear] = useState(new Date().getFullYear());
  const [form, setForm] = useState({
    date: new Date() as Date, title: '', type: 'holiday' as string, description: '', is_recurring: false,
  });

  useEffect(() => { loadEvents(); }, [year]);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadEvents = async () => {
    setLoading(true);
    try {
      const res = await api.getAcademicCalendars({ year });
      setEvents(arr(res.data?.data ?? res.data));
    } catch { showToast('error', 'Failed to load events.'); setEvents([]); }
    finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof formErrors = {};
    if (!form.date) errs.date = 'Date is required.';
    if (!form.title.trim()) errs.title = 'Title is required.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (e?: AcademicCalendar) => {
    setFormErrors({});
    if (e) {
      setIsEditing(true); setSelected(e);
      setForm({ date: new Date(e.date), title: e.title, type: e.type || 'holiday', description: e.description || '', is_recurring: e.is_recurring });
    } else {
      setIsEditing(false); setSelected(null);
      setForm({ date: new Date(), title: '', type: 'holiday', description: '', is_recurring: false });
    }
    setDialogVisible(true);
  };

  const saveEvent = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { ...form, date: new Date(form.date).toISOString().split('T')[0] };
      if (isEditing && selected) {
        await api.updateAcademicCalendar(selected.id, payload);
        showToast('success', 'Event updated.');
      } else {
        await api.createAcademicCalendar(payload);
        showToast('success', 'Event created.');
      }
      setDialogVisible(false); loadEvents();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Failed to save.');
    } finally { setSaving(false); }
  };

  const confirmDelete = (e: AcademicCalendar) => {
    if (!window.confirm(`Delete "${e.title}"?`)) return;
    (async () => {
      try { await api.deleteAcademicCalendar(e.id); showToast('success', 'Event deleted.'); loadEvents(); }
      catch { showToast('error', 'Failed to delete.'); }
    })();
  };

  const typeColors: Record<string, string> = {
    holiday: 'warning', event: 'info', exam: 'danger', meeting: 'secondary', admission: 'success', other: 'contrast',
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <div><h2 className="text-2xl font-bold text-gray-800">Academic Calendar</h2><p className="text-gray-500">Manage holidays, events, and important dates</p></div>
        <div className="flex gap-2 items-center">
          <Button label="Prev" icon="pi pi-chevron-left" text onClick={() => setYear(y => y - 1)} />
          <span className="font-bold text-lg px-3">{year}</span>
          <Button label="Next" icon="pi pi-chevron-right" text onClick={() => setYear(y => y + 1)} />
          <Button label="Today" text onClick={() => setYear(new Date().getFullYear())} />
          <Button label="Add Event" icon="pi pi-plus" onClick={() => openDialog()} />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={events} loading={loading} paginator rows={15} stripedRows tableStyle={{ minWidth: '55rem' }} emptyMessage="No events for this year.">
          <Column field="date" header="Date" sortable body={(r: AcademicCalendar) => new Date(r.date).toLocaleDateString('en-GB', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })} style={{ width: '200px' }} />
          <Column field="title" header="Title" sortable />
          <Column field="type" header="Type" body={(r: AcademicCalendar) => <Tag value={r.type ? r.type.charAt(0).toUpperCase() + r.type.slice(1) : 'Other'} severity={(typeColors[r.type || 'other']) as any} />} style={{ width: '120px' }} />
          <Column field="description" header="Description" body={(r: AcademicCalendar) => r.description || '—'} />
          <Column header="Recurring" body={(r: AcademicCalendar) => r.is_recurring ? <Tag value="Yes" severity="info" /> : <Tag value="No" severity="secondary" />} style={{ width: '100px' }} />
          <Column header="Actions" style={{ width: '110px' }} body={(r: AcademicCalendar) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Event' : 'Add Event'} modal style={{ width: '480px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveEvent(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Date *</label>
            <Calendar value={form.date} onChange={(e) => setForm({ ...form, date: e.value as Date })} dateFormat="yy-mm-dd" showIcon className={`w-full ${formErrors.date ? 'p-invalid' : ''}`} />
            {formErrors.date && <small className="text-red-500 block">{formErrors.date}</small>}
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Title *</label>
            <InputText value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={`w-full ${formErrors.title ? 'p-invalid' : ''}`} />
            {formErrors.title && <small className="text-red-500 block">{formErrors.title}</small>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Type</label>
              <Dropdown value={form.type} onChange={(e) => setForm({ ...form, type: e.value })} options={typeOptions} className="w-full" />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.is_recurring} onChange={(e) => setForm({ ...form, is_recurring: e.target.checked })} className="w-4 h-4" />
                <span className="font-medium text-slate-700">Recurring yearly</span>
              </label>
            </div>
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Description</label>
            <InputTextarea value={form.description} onChange={(e: any) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full" />
          </div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}