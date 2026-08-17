import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputNumber } from 'primereact/inputnumber';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { Enrollment, Student, Batch } from '@coaching/shared';

const capitalize = (s: string | undefined) => s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Active';
const getSeverity = (s: string | undefined) => ({ active: 'success', inactive: 'secondary', completed: 'info', cancelled: 'danger' }[s || 'active'] || 'secondary') as any;

export function Enrollments() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const [errors, setErrors] = useState<{ student_id?: string; batch_id?: string; monthly_fee?: string }>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) => toastRef.current?.show({ severity, detail, life: 4000 });

  const [filterBatchId, setFilterBatchId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  const [form, setForm] = useState({ student_id: null as number | null, batch_id: null as number | null, enrollment_date: new Date(), monthly_fee: 0, status: 'active' });
  const statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [enrollRes, studentRes, batchRes] = await Promise.all([
        api.getEnrollments({ batch_id: filterBatchId ?? undefined, status: filterStatus ?? undefined, per_page: 1000 }), api.getStudents(), api.getBatches(),
      ]);
      const raw = (d: any) => Array.isArray(d?.data) ? d.data : Array.isArray(d) ? d : [];
      setEnrollments(raw(enrollRes));
      setStudents(raw(studentRes).map((s: any) => ({ ...s, name: s.name || s.student_id || `ID ${s.id}` })));
      setBatches(raw(batchRes));
    } catch { showToast('error', 'Failed to load data.'); setEnrollments([]); }
    finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.student_id) errs.student_id = 'Student is required.';
    if (!form.batch_id) errs.batch_id = 'Batch is required.';
    if (form.monthly_fee < 0) errs.monthly_fee = 'Fee must be 0 or greater.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (enrollment?: Enrollment) => {
    setErrors({});
    if (enrollment) {
      setIsEditing(true); setSelectedEnrollment(enrollment);
      setForm({ student_id: enrollment.student_id as number, batch_id: enrollment.batch_id as number, enrollment_date: new Date(enrollment.enrollment_date), monthly_fee: enrollment.monthly_fee ?? 0, status: enrollment.status || 'active' });
    } else {
      setIsEditing(false); setSelectedEnrollment(null);
      setForm({ student_id: null, batch_id: null, enrollment_date: new Date(), monthly_fee: 0, status: 'active' });
    }
    setDialogVisible(true);
  };

  const saveEnrollment = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { student_id: form.student_id, batch_id: form.batch_id, enrollment_date: form.enrollment_date.toISOString().split('T')[0], monthly_fee: form.monthly_fee, status: form.status };
      if (isEditing && selectedEnrollment) { await api.updateEnrollment(selectedEnrollment.id, payload); showToast('success', 'Enrollment updated.'); }
      else { await api.createEnrollment(payload); showToast('success', 'Student enrolled.'); }
      setDialogVisible(false); loadData();
    } catch (err: any) { showToast('error', err.response?.data?.message || Object.values(err.response?.data?.errors ?? {}).flat()[0] || 'Failed to save enrollment.'); }
    finally { setSaving(false); }
  };

  const confirmDelete = (enrollment: Enrollment) => {
    if (!window.confirm('Delete enrollment? This cannot be undone.')) return;
    (async () => {
      try { await api.deleteEnrollment(enrollment.id); showToast('success', 'Enrollment deleted.'); loadData(); }
      catch { showToast('error', 'Failed to delete enrollment.'); }
    })();
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Enrollments</h2><p className="text-gray-500">Manage student enrollments in batches</p></div>
        <div className="flex gap-2 items-center">
          <Dropdown value={filterBatchId} onChange={e => { setFilterBatchId(e.value); loadData(); }} options={batches} optionLabel="name" optionValue="id" placeholder="All Batches" showClear className="text-sm" style={{ width: '180px' }} />
          <Dropdown value={filterStatus} onChange={e => { setFilterStatus(e.value); loadData(); }} options={statusOptions} optionLabel="label" optionValue="value" placeholder="All Status" showClear className="text-sm" style={{ width: '140px' }} />
          <Button label="Add Enrollment" icon="pi pi-plus" onClick={() => openDialog()} />
        </div>
      </div>
      <div className="flex gap-2 mb-3 px-1 text-sm">
        {['active','inactive','completed','cancelled'].map(s => {
          const count = Array.isArray(enrollments) ? enrollments.filter((e: any) => e.status === s).length : 0;
          return <span key={s} className="text-gray-500"><span className={`font-bold ${count > 0 ? 'text-gray-800' : ''}`}>{capitalize(s)}: {count}</span></span>;
        })}
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={enrollments} loading={loading} paginator rows={10} stripedRows emptyMessage="No enrollments found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column body={(r: Enrollment) => r.student?.name || '—'} header="Student" sortable />
          <Column body={(r: Enrollment) => r.student?.phone || '—'} header="Phone" />
          <Column body={(r: Enrollment) => r.batch?.name || '—'} header="Batch" sortable />
          <Column body={(r: Enrollment) => r.batch?.course?.name || '—'} header="Course" sortable />
          <Column body={(r: Enrollment) => r.monthly_fee ? `৳ ${Number(r.monthly_fee).toLocaleString('en-BD')}` : '—'} header="Monthly Fee" />
          <Column body={(r: Enrollment) => new Date(r.enrollment_date).toLocaleDateString('en-GB')} header="Date" />
          <Column body={(r: Enrollment) => <Tag value={capitalize(r.status)} severity={getSeverity(r.status)} />} header="Status" />
          <Column header="Actions" style={{ width: '110px' }} body={(r: Enrollment) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Enrollment' : 'Add Enrollment'} modal style={{ width: '500px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveEnrollment(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Student *</label><Dropdown value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.value })} options={students} optionLabel="name" optionValue="id" placeholder="Select Student" filter className={`w-full ${errors.student_id ? 'p-invalid' : ''}`} />{errors.student_id && <small className="text-red-500 block">{errors.student_id}</small>}</div>
          <div><label className="font-medium text-slate-700 text-sm">Batch *</label><Dropdown value={form.batch_id} onChange={(e) => setForm({ ...form, batch_id: e.value })} options={batches.map(b => ({ ...b, displayName: `${b.name} — ${b.course?.name || ''}` }))} optionLabel="displayName" optionValue="id" placeholder="Select Batch" filter className={`w-full ${errors.batch_id ? 'p-invalid' : ''}`} />{errors.batch_id && <small className="text-red-500 block">{errors.batch_id}</small>}</div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Enrollment Date *</label><Calendar value={form.enrollment_date} onChange={(e) => setForm({ ...form, enrollment_date: e.value as Date })} dateFormat="yy-mm-dd" showIcon className="w-full" /></div>
            <div><label className="font-medium text-slate-700 text-sm">Monthly Fee (৳) *</label><InputNumber value={form.monthly_fee} onChange={(e) => setForm({ ...form, monthly_fee: e.value ?? 0 })} className={`w-full ${errors.monthly_fee ? 'p-invalid' : ''}`} min={0} />{errors.monthly_fee && <small className="text-red-500 block">{errors.monthly_fee}</small>}</div>
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Status</label><Dropdown value={form.status} onChange={(e) => setForm({ ...form, status: e.value })} options={statusOptions} optionLabel="label" optionValue="value" className="w-full" /></div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}