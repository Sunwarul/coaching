import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { Checkbox } from 'primereact/checkbox';
import api from '@coaching/shared';
import type { TeacherAttendance, Teacher } from '@coaching/shared';

const statusOptions = [
  { label: 'Present', value: 'present' },
  { label: 'Absent', value: 'absent' },
  { label: 'Late', value: 'late' },
  { label: 'On Leave', value: 'leave' },
  { label: 'Holiday', value: 'holiday' },
];

const statusSeverity: Record<string, string> = {
  present: 'success', absent: 'danger', late: 'warning', leave: 'info', holiday: 'secondary',
};

export function TeacherAttendance_() {
  const [records, setRecords] = useState<TeacherAttendance[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [date, setDate] = useState<Date>(new Date());
  const [monthFilter, setMonthFilter] = useState<Date>(new Date());
  const [attendance, setAttendance] = useState<Record<number, { present: boolean; status: string }>>({});

  useEffect(() => { loadRecords(); }, [monthFilter]);
  useEffect(() => { loadTeachers(); }, []);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadRecords = async () => {
    setLoading(true);
    try {
      const res = await api.getTeacherAttendances({
        month: monthFilter.getMonth() + 1, year: monthFilter.getFullYear(),
      });
      const data = arr(res.data?.data ?? res.data);
      setRecords(data);
      const att: Record<number, { present: boolean; status: string }> = {};
      data.filter((r: TeacherAttendance) => r.date === new Date(date).toISOString().split('T')[0])
        .forEach((r: TeacherAttendance) => { att[r.teacher_id] = { present: r.present, status: r.status }; });
      setAttendance(prev => ({ ...prev, ...att }));
    } catch { showToast('error', 'Failed to load records.'); setRecords([]); }
    finally { setLoading(false); }
  };

  const loadTeachers = async () => {
    try {
      const res = await api.getTeachers({ per_page: 500 });
      setTeachers(arr(res.data?.data ?? res.data));
    } catch { /* non-critical */ }
  };

  const loadDateAttendance = async (d: Date) => {
    const dateStr = d.toISOString().split('T')[0];
    try {
      const res = await api.getTeacherAttendances({ date: dateStr });
      const data = arr(res.data?.data ?? res.data);
      const att: Record<number, { present: boolean; status: string }> = {};
      data.forEach((r: TeacherAttendance) => { att[r.teacher_id] = { present: r.present, status: r.status }; });
      setAttendance(att);
    } catch { /* non-critical */ }
  };

  const markAll = async () => {
    setSaving(true);
    try {
      const recordsPayload = teachers.map(t => ({
        teacher_id: t.id,
        date: new Date(date).toISOString().split('T')[0],
        present: attendance[t.id]?.present ?? false,
        status: attendance[t.id]?.status ?? 'absent',
      }));
      await api.bulkTeacherAttendance(recordsPayload);
      showToast('success', 'Attendance saved for all teachers.');
      setDialogVisible(false);
      loadRecords();
    } catch { showToast('error', 'Failed to save attendance.'); }
    finally { setSaving(false); }
  };

  const handleDateChange = (d: Date) => {
    setDate(d);
    loadDateAttendance(d);
  };

  const presenceBody = (r: TeacherAttendance) => (
    <Tag value={r.present ? 'Present' : 'Absent'} severity={r.present ? 'success' : 'danger'} />
  );

  const statusBody = (r: TeacherAttendance) => (
    <Tag value={(r.status || 'absent').charAt(0).toUpperCase() + (r.status || 'absent').slice(1)}
      severity={(statusSeverity[r.status || 'absent']) as any} />
  );

  const teacherBody = (r: TeacherAttendance) => (
    <div>
      <div className="font-medium">{r.teacher?.name || `Teacher #${r.teacher_id}`}</div>
      <div className="text-xs text-gray-500">{r.teacher?.phone || ''}</div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Teacher Attendance</h2>
          <p className="text-gray-500">Track teacher presence and mark daily attendance</p>
        </div>
        <div className="flex gap-2 items-center">
          <Calendar value={monthFilter} onChange={(e) => setMonthFilter(e.value as Date)} view="month" dateFormat="mm/yy" showIcon className="text-sm" />
          <Button label="Mark Attendance" icon="pi pi-check-square" onClick={() => { setDialogVisible(true); loadDateAttendance(date); }} />
        </div>
      </div>
      {records.length > 0 && (() => {
        const total = records.length;
        const present = records.filter(r => r.present || r.status === 'present' || r.status === 'late').length;
        const absent = records.filter(r => !r.present && r.status === 'absent').length;
        const onLeave = records.filter(r => r.status === 'leave').length;
        const pct = total > 0 ? Math.round((present / total) * 100) : 0;
        return (
          <div className="grid grid-cols-4 gap-3 mb-4">
            <div className="bg-green-50 rounded-lg p-3 text-center border border-green-100"><div className="text-lg font-bold text-green-700">{pct}%</div><div className="text-xs text-green-600">Attendance Rate</div></div>
            <div className="bg-emerald-50 rounded-lg p-3 text-center border border-emerald-100"><div className="text-lg font-bold text-emerald-700">{present}</div><div className="text-xs text-emerald-600">Present</div></div>
            <div className="bg-red-50 rounded-lg p-3 text-center border border-red-100"><div className="text-lg font-bold text-red-700">{absent}</div><div className="text-xs text-red-600">Absent</div></div>
            <div className="bg-blue-50 rounded-lg p-3 text-center border border-blue-100"><div className="text-lg font-bold text-blue-700">{onLeave}</div><div className="text-xs text-blue-600">On Leave</div></div>
          </div>
        );
      })()}
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={records} loading={loading} paginator rows={15} stripedRows tableStyle={{ minWidth: '55rem' }} emptyMessage="No attendance records found.">
          <Column field="date" header="Date" sortable body={(r: TeacherAttendance) => new Date(r.date).toLocaleDateString('en-GB')} style={{ width: '130px' }} />
          <Column header="Teacher" body={teacherBody} />
          <Column header="Status" body={statusBody} style={{ width: '120px' }} />
          <Column header="Present" body={presenceBody} style={{ width: '100px' }} />
          <Column field="remarks" header="Remarks" body={(r: TeacherAttendance) => r.remarks || '—'} />
          <Column field="marker?.name" header="Marked By" body={(r: TeacherAttendance) => r.marker?.name || '—'} style={{ width: '120px' }} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={`Teacher Attendance — ${new Date(date).toLocaleDateString('en-GB')}`}
        modal style={{ width: '600px' }} onHide={() => setDialogVisible(false)}>
        <div className="flex flex-col gap-3 mb-4">
          <div><label className="font-medium text-sm text-slate-700">Date</label>
            <Calendar value={date} onChange={(e) => handleDateChange(e.value as Date)} dateFormat="yy-mm-dd" showIcon className="w-full" />
          </div>
        </div>
        <div className="max-h-80 overflow-y-auto border rounded">
          {teachers.length === 0 && <p className="p-4 text-gray-500 text-sm">No teachers found.</p>}
          {teachers.map(teacher => {
            const att = attendance[teacher.id] || { present: false, status: 'absent' };
            return (
              <div key={teacher.id} className="flex items-center justify-between px-4 py-2 border-b last:border-0 hover:bg-gray-50">
                <div>
                  <div className="font-medium text-sm">{teacher.name}</div>
                  <div className="text-xs text-gray-500">{teacher.phone}</div>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox checked={att.present} onChange={() => setAttendance(prev => ({
                    ...prev,
                    [teacher.id]: { present: !prev[teacher.id]?.present, status: !prev[teacher.id]?.present ? 'present' : 'absent' },
                  }))} />
                  <Dropdown value={att.status} onChange={(e) => setAttendance(prev => ({
                    ...prev, [teacher.id]: { ...prev[teacher.id], status: e.value, present: e.value === 'present' || e.value === 'late' },
                  }))} options={statusOptions} className="text-sm" style={{ width: '130px' }} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button label="Cancel" text onClick={() => setDialogVisible(false)} />
          <Button label="Save All" icon="pi pi-check" onClick={markAll} loading={saving} />
        </div>
      </Dialog>
    </div>
  );
}