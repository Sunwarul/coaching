import { useState, useEffect, useMemo } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { Batch, Student } from '@coaching/shared';

interface AttendanceRecord { student_id: number; status: 'present' | 'absent' | null }

export function Attendance() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const toastRef = { current: null as any };

  const selectedDateFormatted = useMemo(() => selectedDate.toISOString().split('T')[0], [selectedDate]);
  const presentCount = useMemo(() => records.filter(r => r.status === 'present').length, [records]);
  const absentCount = useMemo(() => records.filter(r => r.status === 'absent').length, [records]);
  const attendancePercentage = useMemo(() => students.length ? Math.round((presentCount / students.length) * 100) : 0, [presentCount, students.length]);
  const showToast = (severity: 'success' | 'error', detail: string) => toastRef.current?.show({ severity, detail, life: 4000 });

  useEffect(() => { loadBatches(); }, []);
  useEffect(() => { if (selectedBatch) loadAttendance(); }, [selectedBatch, selectedDate]);

  const loadBatches = async () => {
    try {
      const response = await api.getBatches();
      const data = response.data?.data || response.data || response || [];
      const bs = Array.isArray(data) ? data : [];
      setBatches(bs);
      if (bs.length && !selectedBatch) setSelectedBatch(bs[0].id);
    } catch { showToast('error', 'Failed to load batches.'); setBatches([]); }
  };

  const loadAttendance = async () => {
    if (!selectedBatch) return;
    setLoading(true);
    try {
      const [studentsRes, attendanceRes] = await Promise.all([
        api.getBatchStudents(selectedBatch),
        api.getAttendanceByBatch(selectedBatch, selectedDateFormatted),
      ]);
      const sData = studentsRes.data?.data || studentsRes.data || studentsRes || [];
      const aData = attendanceRes.data?.data || attendanceRes.data || attendanceRes || [];
      setStudents(Array.isArray(sData) ? sData : []);
      const todayRecords = Array.isArray(aData) ? aData.filter((r: any) => r.date === selectedDateFormatted) : [];
      setRecords(todayRecords.map((r: any) => ({ student_id: r.student_id, status: r.status })));
    } catch { showToast('error', 'Failed to load attendance.'); setStudents([]); setRecords([]); }
    finally { setLoading(false); }
  };

  const markAttendance = async (studentId: number, status: 'present' | 'absent') => {
    const prevStatus = records.find(r => r.student_id === studentId)?.status;
    setRecords(prev => {
      const existing = prev.find(r => r.student_id === studentId);
      return existing
        ? prev.map(r => r.student_id === studentId ? { ...r, status } : r)
        : [...prev, { student_id: studentId, status }];
    });
    try {
      await api.markAttendance({ student_id: studentId, batch_id: selectedBatch!, date: selectedDateFormatted, status });
    } catch {
      setRecords(prev => prev.map(r => r.student_id === studentId ? { ...r, status: prevStatus ?? null } : r));
      showToast('error', 'Failed to mark attendance.');
    }
  };

  const markAll = (status: 'present' | 'absent') => {
    students.forEach(s => markAttendance(s.id, status));
  };

  const getStatus = (id: number) => records.find(r => r.student_id === id)?.status;
  const getClass = (status: string | null | undefined) => !status ? 'border-slate-200' : status === 'present' ? 'border-emerald-500 bg-emerald-50' : 'border-red-500 bg-red-50';
  const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="max-w-6xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Attendance</h2><p className="text-gray-500">Track student attendance</p></div>
        <div className="flex gap-4 items-center">
          <Dropdown value={selectedBatch} onChange={(e) => setSelectedBatch(e.value)} options={batches} optionLabel="name" optionValue="id" placeholder="Select Batch" className="w-64" />
          <Calendar value={selectedDate} onChange={(e) => setSelectedDate(e.value as Date)} dateFormat="yy-mm-dd" showIcon />
          <Button icon="pi pi-check-circle" label="All Present" severity="success" text onClick={() => markAll('present')} disabled={!selectedBatch || !students.length} />
          <Button icon="pi pi-times-circle" label="All Absent" severity="danger" text onClick={() => markAll('absent')} disabled={!selectedBatch || !students.length} />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2"><i className="pi pi-clock text-indigo-500"></i><span className="font-medium">Mark Attendance - {selectedDateFormatted}</span></div>
          {loading && <i className="pi pi-spin pi-spinner text-slate-400"></i>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student) => {
            const status = getStatus(student.id);
            return (
              <div key={student.id} className={`flex justify-between items-center p-4 bg-white rounded-lg border-2 transition-all ${getClass(status)}`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-500 font-semibold text-sm">{getInitials(student.name)}</div>
                  <div><strong className="block text-slate-800 text-sm">{student.name}</strong><span className="text-xs text-slate-500">{student.phone}</span></div>
                </div>
                <div className="flex gap-1 items-center">
                  {status && <span className="text-xs mr-1 font-medium" style={{ color: status === 'present' ? '#10b981' : '#dc2626' }}>{status === 'present' ? 'P' : 'A'}</span>}
                  <Button icon="pi pi-check" rounded severity={status === 'present' ? 'success' : 'secondary'} size="small" onClick={() => markAttendance(student.id, 'present')} />
                  <Button icon="pi pi-times" rounded severity={status === 'absent' ? 'danger' : 'secondary'} size="small" onClick={() => markAttendance(student.id, 'absent')} />
                </div>
              </div>
            );
          })}
        </div>
        {!students.length && !loading && <div className="text-center py-12 text-gray-400"><i className="pi pi-users text-5xl mb-4"></i><p>No students found in this batch</p></div>}
        {students.length > 0 && (
          <div className="flex justify-center gap-8 mt-6 pt-6 border-t">
            <div className="flex items-center gap-2 font-semibold text-emerald-500"><i className="pi pi-check-circle"></i><span>Present: {presentCount}</span></div>
            <div className="flex items-center gap-2 font-semibold text-red-500"><i className="pi pi-times-circle"></i><span>Absent: {absentCount}</span></div>
            <div className="flex items-center gap-2 font-semibold text-gray-600"><i className="pi pi-chart-pie"></i><span>Percentage: {attendancePercentage}%</span></div>
          </div>
        )}
      </div>
    </div>
  );
}