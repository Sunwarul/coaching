import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { studentApi } from './api';
import { useStudentAuth } from './useStudentAuth';

export function PortalDashboard() {
  const { student, isAuthenticated } = useStudentAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total_paid: 0, total_due: 0, attendance_rate: 0, avg_mark: 0 });
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/portal/login'); return; }
    Promise.all([
      studentApi.getProfile(),
      studentApi.getNotices(),
    ]).then(([profile, noticesData]) => {
      setStats(profile.stats);
      setNotices(Array.isArray(noticesData) ? noticesData : []);
    }).catch(() => {
      setStats({ total_paid: 0, total_due: 0, attendance_rate: 0, avg_mark: 0 });
    }).finally(() => setLoading(false));
  }, [isAuthenticated, navigate]);

  const fmtBdt = (v: number) => `৳${Number(v || 0).toLocaleString('en-IN')}`;

  if (!student) return null;

  const cards = [
    { label: 'Total Paid', value: fmtBdt(stats.total_paid), icon: 'pi-check-circle', color: 'text-green-600 bg-green-50' },
    { label: 'Total Due', value: fmtBdt(stats.total_due), icon: 'pi-money-bill', color: stats.total_due > 0 ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50' },
    { label: 'Attendance', value: `${stats.attendance_rate}%`, icon: 'pi-clock', color: 'text-blue-600 bg-blue-50' },
    { label: 'Avg Mark', value: `${stats.avg_mark}`, icon: 'pi-chart-bar', color: 'text-purple-600 bg-purple-50' },
  ];

  const menuItems = [
    { label: 'Attendance', icon: 'pi-clock', route: '/portal/attendance', desc: 'View your class attendance' },
    { label: 'Payments', icon: 'pi-credit-card', route: '/portal/payments', desc: 'View payment history' },
    { label: 'Results', icon: 'pi-chart-line', route: '/portal/results', desc: 'View exam results' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-lg mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="pi pi-book text-white text-sm"></i>
            </div>
            <div>
              <div className="font-bold text-gray-800 text-sm">{student.name}</div>
              <div className="text-xs text-gray-500">{student.student_id}</div>
            </div>
          </div>
          <Button icon="pi pi-sign-out" className="p-button-text p-button-sm" onClick={() => useStudentAuth.getState().logout()} />
        </div>
      </header>

      <main className="max-w-lg mx-auto p-4 space-y-5">
        <h1 className="text-lg font-bold text-gray-800 pt-2">Dashboard</h1>

        <div className="grid grid-cols-2 gap-3">
          {cards.map(card => (
            <div key={card.label} className={`rounded-xl p-4 ${card.color}`}>
              <div className="text-xs text-opacity-80 font-medium">{card.label}</div>
              <div className="text-xl font-bold mt-1">{loading ? '…' : card.value}</div>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-2">My Courses</h2>
          <div className="bg-white rounded-xl border border-gray-200 divide-y">
            {(student.enrollments ?? []).map((e: any) => (
              <div key={e.id} className="px-4 py-3">
                <div className="font-medium text-sm text-gray-800">{e.batch?.name || 'Batch'}</div>
                <div className="text-xs text-gray-500">{e.batch?.course?.name || ''}</div>
              </div>
            ))}
            {(student.enrollments ?? []).length === 0 && (
              <div className="px-4 py-6 text-center text-gray-400 text-sm">No active enrollments</div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {menuItems.map(item => (
            <button key={item.route}
              className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4 text-left hover:bg-gray-50 active:bg-gray-100 transition"
              onClick={() => navigate(item.route)}>
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <i className={`pi ${item.icon} text-blue-600`}></i>
              </div>
              <div>
                <div className="font-medium text-gray-800 text-sm">{item.label}</div>
                <div className="text-xs text-gray-500">{item.desc}</div>
              </div>
              <i className="pi pi-chevron-right text-gray-400 ml-auto text-xs"></i>
            </button>
          ))}
        </div>

        {notices.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-2">Notices</h2>
            <div className="space-y-2">
              {notices.slice(0, 5).map((n: any) => (
                <div key={n.id} className={`rounded-xl p-4 border ${n.is_sticky ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-200'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-gray-800 truncate">{n.title}</div>
                      <div className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.content}</div>
                    </div>
                    {n.is_sticky && <Tag value="Sticky" severity="warning" className="text-xs flex-shrink-0" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}