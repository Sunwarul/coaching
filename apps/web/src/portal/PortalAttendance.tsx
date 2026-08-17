import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { studentApi } from './api';
import { useStudentAuth } from './useStudentAuth';
import type { StudentAttendance } from './types';

const monthOptions = [
  { label: 'January', value: 1 }, { label: 'February', value: 2 }, { label: 'March', value: 3 },
  { label: 'April', value: 4 }, { label: 'May', value: 5 }, { label: 'June', value: 6 },
  { label: 'July', value: 7 }, { label: 'August', value: 8 }, { label: 'September', value: 9 },
  { label: 'October', value: 10 }, { label: 'November', value: 11 }, { label: 'December', value: 12 },
];

const statusSeverity: Record<string, string> = { present: 'success', absent: 'danger', late: 'warning', leave: 'info' };

export function PortalAttendance() {
  const { isAuthenticated } = useStudentAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState<StudentAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (!isAuthenticated) { navigate('/portal/login'); return; }
    studentApi.getAttendance({ month, year }).then(res => {
      setRecords(Array.isArray(res.data) ? res.data : []);
    }).catch(() => setRecords([])).finally(() => setLoading(false));
  }, [isAuthenticated, month, year, navigate]);

  const present = records.filter(r => r.status === 'present').length;
  const total = records.length;
  const rate = total > 0 ? Math.round((present / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <Button icon="pi pi-arrow-left" className="p-button-text p-button-sm" onClick={() => navigate('/portal')} />
          <div>
            <h1 className="font-bold text-gray-800 text-sm">Attendance</h1>
            <p className="text-xs text-gray-500">{monthOptions.find(m => m.value === month)?.label} {year}</p>
          </div>
        </div>
      </header>
      <main className="max-w-lg mx-auto p-4 space-y-4">
        <div className="flex gap-2 flex-wrap">
          <Dropdown value={month} onChange={e => setMonth(e.value)} options={monthOptions} className="text-sm" />
          <Dropdown value={year} onChange={e => setYear(e.value)} options={[2024, 2025, 2026].map(y => ({ label: String(y), value: y }))} className="text-sm" />
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Monthly Rate</span>
            <span className={`font-bold ${rate >= 75 ? 'text-green-600' : 'text-red-600'}`}>{rate}%</span>
          </div>
          <div className="w-full h-2 bg-gray-100 rounded-full">
            <div className={`h-2 rounded-full transition-all ${rate >= 75 ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${rate}%` }}></div>
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-xs text-gray-500">Present: {present}</span>
            <span className="text-xs text-gray-500">Total: {total}</span>
          </div>
        </div>
        <div className="space-y-2">
          {records.map(r => (
            <div key={r.id} className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-800">{new Date(r.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</div>
                <div className="text-xs text-gray-500">{r.batch?.name || '—'}</div>
              </div>
              <Tag value={r.status ? r.status.charAt(0).toUpperCase() + r.status.slice(1) : 'Absent'} severity={statusSeverity[r.status] as any || 'danger'} />
            </div>
          ))}
          {records.length === 0 && !loading && (
            <div className="text-center py-10 text-gray-400 text-sm">No attendance records found.</div>
          )}
        </div>
      </main>
    </div>
  );
}