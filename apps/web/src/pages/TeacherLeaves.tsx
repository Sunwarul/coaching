import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { InputTextarea } from 'primereact/inputtextarea';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { TeacherLeave } from '@coaching/shared';

const statusOptions = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
];
const statusSeverity: Record<string, string> = { pending: 'warning', approved: 'success', rejected: 'danger' };

export function TeacherLeaves() {
  const [leaves, setLeaves] = useState<TeacherLeave[]>([]);
  const [teachers, setTeachers] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [filterStatus, setFilterStatus] = useState('');
  const [form, setForm] = useState({ teacher_id: null as number | null, from_date: null as Date | null, to_date: null as Date | null, reason: '' });

  useEffect(() => { loadLeaves(); loadTeachers(); }, [filterStatus]);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadLeaves = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filterStatus) params.status = filterStatus;
      const res = await api.getTeacherLeaves(params);
      setLeaves(arr(res.data?.data ?? res.data));
    } catch { showToast('error', 'Failed to load leaves.'); setLeaves([]); }
    finally { setLoading(false); }
  };

  const loadTeachers = async () => {
    try {
      const res = await api.getTeachers({ per_page: 500 });
      const t = arr(res.data?.data ?? res.data);
      setTeachers(t.map((x: any) => ({ id: x.id, name: x.name })));
    } catch { /* non-critical */ }
  };

  const reqTeacherLeaves = async () => {
    if (!form.teacher_id || !form.from_date || !form.to_date) {
      showToast('error', 'Teacher and date range are required.'); return;
    }
    setSaving(true);
    try {
      await api.createTeacherLeave({
        teacher_id: form.teacher_id,
        from_date: (form.from_date as Date).toISOString().split('T')[0],
        to_date: (form.to_date as Date).toISOString().split('T')[0],
        reason: form.reason,
      });
      showToast('success', 'Leave request submitted.');
      setDialogVisible(false); loadLeaves();
      setForm({ teacher_id: null, from_date: null, to_date: null, reason: '' });
    } catch (err: any) { showToast('error', err.response?.data?.message || 'Failed to submit.'); }
    finally { setSaving(false); }
  };

  const handleApprove = async (leave: TeacherLeave) => {
    if (!window.confirm('Approve this leave?')) return;
    try { await api.approveTeacherLeave(leave.id); showToast('success', 'Leave approved.'); loadLeaves(); }
    catch { showToast('error', 'Failed to approve.'); }
  };

  const handleReject = async (leave: TeacherLeave) => {
    if (!window.confirm('Reject this leave?')) return;
    try { await api.rejectTeacherLeave(leave.id); showToast('success', 'Leave rejected.'); loadLeaves(); }
    catch { showToast('error', 'Failed to reject.'); }
  };

  const teacherBody = (r: TeacherLeave) => (
    <div>
      <div className="font-medium">{r.teacher?.name || `Teacher #${r.teacher_id}`}</div>
      <div className="text-xs text-gray-500">{r.teacher?.phone || ''}</div>
    </div>
  );
  const statusBody = (r: TeacherLeave) => (
    <Tag value={r.status.charAt(0).toUpperCase() + r.status.slice(1)} severity={statusSeverity[r.status] as any} />
  );

  const actionBody = (r: TeacherLeave) => r.status === 'pending' ? (
    <div className="flex gap-1">
      <Button icon="pi pi-check" rounded text severity="success" size="small" onClick={() => handleApprove(r)} title="Approve" />
      <Button icon="pi pi-times" rounded text severity="danger" size="small" onClick={() => handleReject(r)} title="Reject" />
    </div>
  ) : (
    <span className="text-xs text-gray-400">{r.approver?.name ? `by ${r.approver.name}` : '—'}</span>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <div><h2 className="text-2xl font-bold text-gray-800">Teacher Leaves</h2><p className="text-gray-500">Manage teacher leave requests</p></div>
        <div className="flex gap-2">
          <Dropdown value={filterStatus} onChange={(e) => setFilterStatus(e.value)} options={statusOptions} placeholder="Filter by status" className="text-sm" />
          <Button label="Request Leave" icon="pi pi-plus" onClick={() => setDialogVisible(true)} />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={leaves} loading={loading} paginator rows={10} stripedRows tableStyle={{ minWidth: '60rem' }} emptyMessage="No leave requests.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column header="Teacher" body={teacherBody} />
          <Column field="from_date" header="From" sortable body={(r: TeacherLeave) => new Date(r.from_date).toLocaleDateString('en-GB')} style={{ width: '130px' }} />
          <Column field="to_date" header="To" sortable body={(r: TeacherLeave) => new Date(r.to_date).toLocaleDateString('en-GB')} style={{ width: '130px' }} />
          <Column field="reason" header="Reason" body={(r: TeacherLeave) => r.reason || '—'} />
          <Column header="Status" body={statusBody} style={{ width: '120px' }} />
          <Column header="Action" body={actionBody} style={{ width: '110px' }} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header="Request Leave" modal style={{ width: '460px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); reqTeacherLeaves(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-sm text-slate-700">Teacher *</label>
            <Dropdown value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.value })} options={teachers} optionLabel="name" optionValue="id" placeholder="Select teacher" className="w-full" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-sm text-slate-700">From *</label>
              <Calendar value={form.from_date} onChange={(e) => setForm({ ...form, from_date: e.value as Date })} dateFormat="yy-mm-dd" showIcon className="w-full" />
            </div>
            <div><label className="font-medium text-sm text-slate-700">To *</label>
              <Calendar value={form.to_date} onChange={(e) => setForm({ ...form, to_date: e.value as Date })} dateFormat="yy-mm-dd" showIcon className="w-full" minDate={form.from_date || undefined} />
            </div>
          </div>
          <div><label className="font-medium text-sm text-slate-700">Reason</label>
            <InputTextarea value={form.reason} onChange={(e: any) => setForm({ ...form, reason: e.target.value })} rows={2} className="w-full" />
          </div>
          <div className="flex justify-end gap-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Submit" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}