import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { Schedule, Batch, Subject, Teacher } from '@coaching/shared';

const dayOptions = [
  { label: 'Saturday', value: 'saturday' }, { label: 'Sunday', value: 'sunday' },
  { label: 'Monday', value: 'monday' }, { label: 'Tuesday', value: 'tuesday' },
  { label: 'Wednesday', value: 'wednesday' }, { label: 'Thursday', value: 'thursday' },
  { label: 'Friday', value: 'friday' },
];
const dayLabel: Record<string, string> = { saturday: 'Sat', sunday: 'Sun', monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu', friday: 'Fri' };

export function Schedules() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [batches, setBatches] = useState<{ id: number; name: string }[]>([]);
  const [subjects, setSubjects] = useState<{ id: number; name: string }[]>([]);
  const [teachers, setTeachers] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selected, setSelected] = useState<Schedule | null>(null);
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [filterBatch, setFilterBatch] = useState<number | null>(null);
  const [filterDay, setFilterDay] = useState('');
  const [form, setForm] = useState({ batch_id: null as number | null, subject_id: null as number | null, teacher_id: null as number | null, day: 'monday' as string, start_time: '', end_time: '', room: '' });

  useEffect(() => { loadSchedule(); loadLookups(); }, [filterBatch, filterDay]);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filterBatch) params.batch_id = filterBatch;
      if (filterDay) params.day = filterDay;
      const res = await api.getSchedules(params);
      setSchedules(arr(res.data?.data ?? res.data));
    } catch { showToast('error', 'Failed to load schedule.'); setSchedules([]); }
    finally { setLoading(false); }
  };

  const loadLookups = async () => {
    try {
      const [bRes, sRes, tRes] = await Promise.all([
        api.getBatches({ per_page: 500 }),
        api.getSubjects({ per_page: 500 }),
        api.getTeachers({ per_page: 500 }),
      ]);
      setBatches(arr(bRes.data?.data ?? bRes.data).map((x: any) => ({ id: x.id, name: `${x.name} ${x.course?.name ? `(${x.course.name})` : ''}` })));
      setSubjects(arr(sRes.data?.data ?? sRes.data).map((x: any) => ({ id: x.id, name: x.name })));
      setTeachers(arr(tRes.data?.data ?? tRes.data).map((x: any) => ({ id: x.id, name: x.name })));
    } catch { /* non-critical */ }
  };

  const openDialog = (s?: Schedule) => {
    if (s) {
      setIsEditing(true); setSelected(s);
      setForm({ batch_id: s.batch_id, subject_id: s.subject_id, teacher_id: s.teacher_id || null, day: s.day, start_time: s.start_time, end_time: s.end_time, room: s.room || '' });
    } else {
      setIsEditing(false); setSelected(null);
      setForm({ batch_id: null, subject_id: null, teacher_id: null, day: 'monday', start_time: '', end_time: '', room: '' });
    }
    setDialogVisible(true);
  };

  const saveSchedule = async () => {
    if (!form.batch_id || !form.subject_id || !form.day || !form.start_time || !form.end_time) {
      showToast('error', 'Batch, subject, day, and time are required.'); return;
    }
    setSaving(true);
    try {
      const payload = { ...form, teacher_id: form.teacher_id || undefined };
      if (isEditing && selected) {
        await api.updateSchedule(selected.id, payload as any);
        showToast('success', 'Schedule updated.');
      } else {
        await api.createSchedule(payload as any);
        showToast('success', 'Schedule created.');
      }
      setDialogVisible(false); loadSchedule();
    } catch (err: any) { showToast('error', err.response?.data?.message || 'Failed to save.'); }
    finally { setSaving(false); }
  };

  const confirmDelete = (s: Schedule) => {
    if (!window.confirm('Delete this slot?')) return;
    (async () => {
      try { await api.deleteSchedule(s.id); showToast('success', 'Deleted.'); loadSchedule(); }
      catch { showToast('error', 'Failed to delete.'); }
    })();
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
        <div><h2 className="text-2xl font-bold text-gray-800">Class Schedule</h2><p className="text-gray-500">Manage weekly timetable slots</p></div>
        <Button label="Add Slot" icon="pi pi-plus" onClick={() => openDialog()} />
      </div>
      <div className="flex gap-3 mb-4 flex-wrap">
        <Dropdown value={filterBatch} onChange={(e) => setFilterBatch(e.value)} options={[{ label: 'All Batches', value: null }, ...batches]} optionLabel="name" optionValue="id" placeholder="Filter by batch" className="text-sm" />
        <Dropdown value={filterDay} onChange={(e) => setFilterDay(e.value)} options={[{ label: 'All Days', value: '' }, ...dayOptions]} placeholder="Filter by day" className="text-sm" />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={schedules} loading={loading} stripedRows tableStyle={{ minWidth: '60rem' }} emptyMessage="No schedule slots found.">
          <Column header="Day" body={(r: Schedule) => <Tag value={dayLabel[r.day] || r.day} severity="info" />} style={{ width: '90px' }} />
          <Column field="start_time" header="Start" sortable body={(r: Schedule) => r.start_time?.substring(0, 5)} style={{ width: '80px' }} />
          <Column field="end_time" header="End" sortable body={(r: Schedule) => r.end_time?.substring(0, 5)} style={{ width: '80px' }} />
          <Column header="Batch" body={(r: Schedule) => <div><div className="font-medium">{r.batch?.name || `Batch #${r.batch_id}`}</div><div className="text-xs text-gray-500">{r.batch?.course?.name || ''}</div></div>} />
          <Column header="Subject" body={(r: Schedule) => r.subject?.name || `Subject #${r.subject_id}`} />
          <Column header="Teacher" body={(r: Schedule) => r.teacher?.name || <span className="text-gray-400 text-xs">Unassigned</span>} />
          <Column field="room" header="Room" body={(r: Schedule) => r.room || '—'} style={{ width: '100px' }} />
          <Column header="Actions" style={{ width: '110px' }} body={(r: Schedule) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Slot' : 'Add Slot'} modal style={{ width: '520px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveSchedule(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-sm text-slate-700">Batch *</label>
            <Dropdown value={form.batch_id} onChange={(e) => setForm({ ...form, batch_id: e.value })} options={batches} optionLabel="name" optionValue="id" placeholder="Select batch" className="w-full" />
          </div>
          <div><label className="font-medium text-sm text-slate-700">Subject *</label>
            <Dropdown value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: e.value })} options={subjects} optionLabel="name" optionValue="id" placeholder="Select subject" className="w-full" />
          </div>
          <div><label className="font-medium text-sm text-slate-700">Teacher</label>
            <Dropdown value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.value })} options={[{ id: null, name: 'Unassigned' }, ...teachers]} optionLabel="name" optionValue="id" placeholder="Select teacher" className="w-full" showClear />
          </div>
          <div>
            <label className="font-medium text-sm text-slate-700">Day *</label>
            <Dropdown value={form.day} onChange={(e) => setForm({ ...form, day: e.value })} options={dayOptions} className="w-full" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="font-medium text-sm text-slate-700">Start Time *</label>
              <InputText type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="w-full" />
            </div>
            <div><label className="font-medium text-sm text-slate-700">End Time *</label>
              <InputText type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="w-full" />
            </div>
            <div><label className="font-medium text-sm text-slate-700">Room</label>
              <InputText value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="101" className="w-full" />
            </div>
          </div>
          <div className="flex justify-end gap-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}