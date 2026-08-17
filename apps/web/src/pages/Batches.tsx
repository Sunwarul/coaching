import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputNumber } from 'primereact/inputnumber';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api, { usePermission } from '@coaching/shared';
import type { Batch, Course, Teacher } from '@coaching/shared';

const toDateStr = (d: Date | null) => d ? d.toISOString().split('T')[0] : undefined;

export function Batches() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [studentsDialogVisible, setStudentsDialogVisible] = useState(false);
  const [transferDialogVisible, setTransferDialogVisible] = useState(false);
  const [transferBatch, setTransferBatch] = useState<Batch | null>(null);
  const [transferTargetId, setTransferTargetId] = useState<number | null>(null);
  const [transferSourceBatches, setTransferSourceBatches] = useState<Batch[]>([]);
  const [transferring, setTransferring] = useState(false);
  const [mergeDialogVisible, setMergeDialogVisible] = useState(false);
  const [mergeBatch, setMergeBatch] = useState<Batch | null>(null);
  const [mergeTargetId, setMergeTargetId] = useState<number | null>(null);
  const [merging, setMerging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [batchStudents, setBatchStudents] = useState<any[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; course_id?: string }>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const can = usePermission();
  const [form, setForm] = useState({
    name: '', course_id: null as number | null, teacher_id: null as number | null,
    shift: null as string | null, start_date: null as Date | null,
    start_time: '', end_time: '', seat_limit: 30
  });

  const shiftOptions = ['Morning', 'Evening', 'Afternoon', 'Night'];

  useEffect(() => { loadData(); }, []);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadData = async () => {
    setLoading(true);
    try {
      const [bRes, cRes, tRes] = await Promise.all([api.getBatches(), api.getCourses(), api.getTeachers()]);
      setBatches(arr(bRes.data?.data ?? bRes.data));
      setCourses(arr(cRes.data?.data ?? cRes.data));
      setTeachers(arr(tRes.data?.data ?? tRes.data));
    } catch { showToast('error', 'Failed to load data.'); }
    finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.course_id) errs.course_id = 'Course is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (batch?: Batch) => {
    setErrors({});
    if (batch) {
      setIsEditing(true); setSelectedBatch(batch);
      setForm({
        name: batch.name, course_id: batch.course_id, teacher_id: batch.teacher_id || null,
        shift: batch.shift || null, start_date: batch.start_date ? new Date(batch.start_date) : null,
        start_time: batch.start_time || '', end_time: batch.end_time || '', seat_limit: batch.seat_limit ?? 30
      });
    } else {
      setIsEditing(false); setSelectedBatch(null);
      setForm({ name: '', course_id: null, teacher_id: null, shift: null, start_date: null, start_time: '', end_time: '', seat_limit: 30 });
    }
    setDialogVisible(true);
  };

  const saveBatch = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const data = {
        name: form.name, course_id: form.course_id, teacher_id: form.teacher_id || undefined,
        shift: form.shift || undefined, start_date: toDateStr(form.start_date),
        start_time: form.start_time || undefined, end_time: form.end_time || undefined,
        seat_limit: form.seat_limit || undefined,
      };
      if (isEditing && selectedBatch) { await api.updateBatch(selectedBatch.id, data); showToast('success', 'Batch updated.'); }
      else { await api.createBatch(data); showToast('success', 'Batch created.'); }
      setDialogVisible(false); loadData();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || Object.values(err.response?.data?.errors ?? {}).flat()[0] || 'Failed to save batch.');
    } finally { setSaving(false); }
  };

  const viewStudents = async (batch: Batch) => {
    setSelectedBatch(batch); setLoadingStudents(true); setStudentsDialogVisible(true);
    try {
      const res = await api.getBatchStudents(batch.id);
      const data = res.data?.data ?? res.data ?? [];
      setBatchStudents(arr(data));
    } catch { showToast('error', 'Failed to load students.'); setBatchStudents([]); }
    finally { setLoadingStudents(false); }
  };

  const confirmDelete = (batch: Batch) => {
    if (!window.confirm(`Delete "${batch.name}"? This cannot be undone.`)) return;
    (async () => {
      try { await api.deleteBatch(batch.id); showToast('success', 'Batch deleted.'); loadData(); }
      catch { showToast('error', 'Failed to delete batch.'); }
    })();
  };

  const openTransferDialog = (batch: Batch) => {
    setTransferBatch(batch);
    setTransferTargetId(null);
    setTransferSourceBatches(batches.filter(b => b.id !== batch.id));
    setTransferDialogVisible(true);
  };

  const handleTransfer = async () => {
    if (!transferBatch || !transferTargetId) { showToast('error', 'Select a target batch.'); return; }
    setTransferring(true);
    try {
      await api.transferBatch(transferBatch.id, { target_batch_id: transferTargetId });
      showToast('success', `${transferBatch.name} cleared — students moved to target batch.`);
      setTransferDialogVisible(false);
      loadData();
    } catch (err: any) { showToast('error', err.response?.data?.message || 'Transfer failed.'); }
    finally { setTransferring(false); }
  };

  const openMergeDialog = (batch: Batch) => {
    setMergeBatch(batch);
    setMergeTargetId(null);
    setTransferSourceBatches(batches.filter(b => b.id !== batch.id));
    setMergeDialogVisible(true);
  };

  const handleMerge = async () => {
    if (!mergeBatch || !mergeTargetId) { showToast('error', 'Select a target batch.'); return; }
    if (!window.confirm(`Merge "${mergeBatch.name}" into the target? "${mergeBatch.name}" will be deleted.`)) return;
    setMerging(true);
    try {
      await api.mergeBatch(mergeBatch.id, { target_batch_id: mergeTargetId });
      showToast('success', `Batch "${mergeBatch.name}" merged successfully.`);
      setMergeDialogVisible(false);
      loadData();
    } catch (err: any) { showToast('error', err.response?.data?.message || 'Merge failed.'); }
    finally { setMerging(false); }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Batches</h2><p className="text-gray-500">Manage batch schedules</p></div>
        <Button label="Add Batch" icon="pi pi-plus" onClick={() => openDialog()} />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={batches} loading={loading} paginator rows={10} stripedRows tableStyle={{ minWidth: '60rem' }} emptyMessage="No batches found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="name" header="Name" sortable />
          <Column body={(r: Batch) => r.course?.name || '—'} header="Course" sortable />
          <Column body={(r: Batch) => r.teacher?.name || '—'} header="Teacher" />
          <Column field="batch_code" header="Batch Code" />
          <Column field="shift" header="Shift" />
          <Column field="start_date" header="Start Date" />
          <Column body={(r: Batch) => `${r.current_seats ?? 0}/${r.seat_limit ?? 30}`} header="Seats" />
          <Column header="Status" style={{ width: '100px' }} body={(r: Batch) => (
            <Tag value={r.is_active ? 'Active' : 'Inactive'} severity={r.is_active ? 'success' : 'secondary'} />
          )} />
          <Column header="Actions" style={{ width: '190px' }} body={(r: Batch) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-users" rounded text severity="help" size="small" onClick={() => viewStudents(r)} />
              {can && <Button icon="pi pi-arrow-right-arrow-left" rounded text severity="warning" size="small" onClick={() => openTransferDialog(r)} title="Transfer students" />}
              {can && <Button icon="pi pi-arrow-down-arrow-up" rounded text severity="secondary" size="small" onClick={() => openMergeDialog(r)} title="Merge into another batch" />}
              {can && <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />}
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Batch' : 'Add Batch'} modal style={{ width: '520px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveBatch(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Name *</label><InputText value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`w-full ${errors.name ? 'p-invalid' : ''}`} />{errors.name && <small className="text-red-500 block">{errors.name}</small>}</div>
          <div><label className="font-medium text-slate-700 text-sm">Course *</label><Dropdown value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.value })} options={courses} optionLabel="name" optionValue="id" placeholder="Select Course" className={`w-full ${errors.course_id ? 'p-invalid' : ''}`} />{errors.course_id && <small className="text-red-500 block">{errors.course_id}</small>}</div>
          <div><label className="font-medium text-slate-700 text-sm">Teacher</label><Dropdown value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.value })} options={teachers} optionLabel="name" optionValue="id" placeholder="Select Teacher" className="w-full" showClear /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Shift</label><Dropdown value={form.shift} onChange={(e) => setForm({ ...form, shift: e.value })} options={shiftOptions} placeholder="Select Shift" className="w-full" showClear /></div>
            <div><label className="font-medium text-slate-700 text-sm">Start Date</label><Calendar value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.value as Date })} dateFormat="yy-mm-dd" showIcon className="w-full" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Start Time</label><InputText value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="w-full" placeholder="09:00" /></div>
            <div><label className="font-medium text-slate-700 text-sm">End Time</label><InputText value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="w-full" placeholder="11:00" /></div>
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Seat Limit</label><InputNumber value={form.seat_limit} onChange={(e) => setForm({ ...form, seat_limit: e.value ?? 30 })} className="w-full" min={1} /></div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
      <Dialog visible={studentsDialogVisible} header={`Students — ${selectedBatch?.name}`} modal style={{ width: '600px' }} onHide={() => setStudentsDialogVisible(false)}>
        {loadingStudents ? <div className="text-center py-8"><i className="pi pi-spin pi-spinner text-2xl"></i></div>
          : batchStudents.length ? (
            <DataTable value={batchStudents} stripedRows>
              <Column field="name" header="Name" />
              <Column field="phone" header="Phone" />
              <Column field="email" header="Email" body={(r: any) => r.email || '—'} />
            </DataTable>
          ) : <p className="text-center py-8 text-gray-400">No students enrolled.</p>
        }
      </Dialog>
      <Dialog visible={transferDialogVisible} header={`Transfer Students from "${transferBatch?.name}"`} modal style={{ width: '420px' }} onHide={() => setTransferDialogVisible(false)}>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-slate-600">This will move <strong>all {batchStudents.length || transferBatch?.current_seats}</strong> enrolled students to the target batch. No fees will be changed.</p>
          <div>
            <label className="font-medium text-sm text-slate-700">Target Batch *</label>
            <Dropdown value={transferTargetId} onChange={e => setTransferTargetId(e.value)} options={transferSourceBatches} optionLabel="name" optionValue="id" placeholder="Select target batch" className="w-full" filter />
          </div>
          <div className="flex justify-end gap-2">
            <Button label="Cancel" text onClick={() => setTransferDialogVisible(false)} />
            <Button label="Transfer All" icon="pi pi-arrow-right-arrow-left" severity="warning" loading={transferring} onClick={handleTransfer} />
          </div>
        </div>
      </Dialog>
      <Dialog visible={mergeDialogVisible} header={`Merge "${mergeBatch?.name}" Into Another Batch`} modal style={{ width: '420px' }} onHide={() => setMergeDialogVisible(false)}>
        <div className="flex flex-col gap-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
            <strong>Warning:</strong> The batch <strong>"{mergeBatch?.name}"</strong> will be permanently deleted after merging. Students will be moved to the target batch with their existing fees unchanged.
          </div>
          <div>
            <label className="font-medium text-sm text-slate-700">Target Batch *</label>
            <Dropdown value={mergeTargetId} onChange={e => setMergeTargetId(e.value)} options={transferSourceBatches} optionLabel="name" optionValue="id" placeholder="Select target batch" className="w-full" filter />
          </div>
          <div className="flex justify-end gap-2">
            <Button label="Cancel" text onClick={() => setMergeDialogVisible(false)} />
            <Button label="Merge Batch" icon="pi pi-arrow-down-arrow-up" severity="danger" loading={merging} onClick={handleMerge} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}