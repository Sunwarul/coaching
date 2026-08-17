import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import api from '@coaching/shared';
import type { DashboardStats, Payment, Student } from '@coaching/shared';

const fmtBdt = (num: number) => `৳ ${new Intl.NumberFormat('en-IN').format(num || 0)}`;
const fmtPct = (num: number) => `${num ?? 0}%`;

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentPayments, setRecentPayments] = useState<Payment[]>([]);
  const [recentStudents, setRecentStudents] = useState<Student[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ month: string; income: number; expense: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { loadDashboard(); }, []);

  const loadDashboard = async () => {
    try {
      const data = await api.getDashboard();
      setStats(data);
      const rp: Payment[] = Array.isArray(data?.recent_payments) ? data.recent_payments : [];
      const rs: Student[] = Array.isArray(data?.recent_students) ? data.recent_students : [];
      const md = Array.isArray(data?.monthly_data) ? data.monthly_data.map((m: any) => ({ ...m, income: m.income ?? m.monthly_income, expense: m.expense ?? m.monthly_expense })) : [];
      setRecentPayments(rp);
      setRecentStudents(rs);
      setMonthlyData(md);
    } catch { setStats(null); setRecentPayments([]); setRecentStudents([]); setMonthlyData([]); }
    finally { setLoading(false); }
  };

  const quickActions = [
    { label: 'Add Student', icon: 'pi pi-user-plus', route: '/students', color: 'bg-indigo-500 hover:bg-indigo-600' },
    { label: 'Record Payment', icon: 'pi pi-credit-card', route: '/payments', color: 'bg-green-500 hover:bg-green-600' },
    { label: 'Mark Attendance', icon: 'pi pi-check-square', route: '/attendance', color: 'bg-blue-500 hover:bg-blue-600' },
    { label: 'Create Exam', icon: 'pi pi-file-edit', route: '/exams', color: 'bg-purple-500 hover:bg-purple-600' },
    { label: 'Add Expense', icon: 'pi pi-wallet', route: '/expenses', color: 'bg-amber-500 hover:bg-amber-600' },
    { label: 'Post Notice', icon: 'pi pi-megaphone', route: '/notices', color: 'bg-pink-500 hover:bg-pink-600' },
  ];

  const statCards = [
    { label: 'Total Students', value: stats?.total_students ?? 0, icon: 'pi-users', color: 'from-indigo-500 to-blue-600' },
    { label: 'Total Teachers', value: stats?.total_teachers ?? 0, icon: 'pi-id-card', color: 'from-teal-500 to-emerald-600' },
    { label: "Today's Collection", value: fmtBdt(stats?.today_collection ?? 0), icon: 'pi-wallet', color: 'from-green-500 to-emerald-600', small: true },
    { label: 'This Month', value: fmtBdt(stats?.monthly_collection ?? 0), icon: 'pi-chart-line', color: 'from-cyan-500 to-blue-600', small: true },
    { label: 'Total Dues', value: fmtBdt(stats?.due_amount ?? 0), icon: 'pi-exclamation-triangle', color: 'from-rose-500 to-red-600', small: true },
    { label: 'Attendance Rate', value: fmtPct(stats?.attendance_percentage ?? 0), icon: 'pi-clock', color: 'from-amber-500 to-orange-600', small: true },
    { label: 'Total Batches', value: stats?.total_batches ?? 0, icon: 'pi-th-large', color: 'from-pink-500 to-rose-600' },
    { label: 'Net Income (MoM)', value: fmtBdt(stats?.net_income ?? 0), icon: 'pi-arrow-up', color: (stats?.net_income ?? 0) >= 0 ? 'from-green-400 to-emerald-500' : 'from-red-400 to-rose-500', small: true },
  ];

  const netIncome = (stats?.monthly_collection ?? 0) - (stats?.monthly_expenses ?? 0);
  const netPct = stats?.monthly_collection ? Math.round((netIncome / (stats?.monthly_collection ?? 1)) * 100) : 0;

  if (loading) {
    return (
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="bg-white p-4 rounded-xl shadow animate-pulse h-24"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <p className="text-gray-500 text-sm">Welcome back — here is your coaching center overview</p>
      </div>

      {/* Quick Actions */}
      <div className="mb-6">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Quick Actions</p>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {quickActions.map(a => (
            <button key={a.route} onClick={() => navigate(a.route)}
              className={`${a.color} text-white rounded-xl p-3 flex flex-col items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-sm`}>
              <i className={`pi ${a.icon} text-lg`}></i>
              <span className="text-xs font-medium">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {statCards.map((s, i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center mb-2`}>
              <i className={`pi ${s.icon} text-white text-sm`}></i>
            </div>
            <p className="text-xs text-gray-450 font-medium uppercase tracking-wider text-gray-500">{s.label}</p>
            <p className={`text-lg font-bold mt-0.5 leading-tight ${s.label.includes('Net') && netIncome < 0 ? 'text-red-600' : s.label.includes('Dues') ? 'text-rose-600' : 'text-gray-800'}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-gray-700">Recent Payments</h3>
            <button onClick={() => navigate('/payments')} className="text-xs text-blue-600 hover:underline">View All</button>
          </div>
          <DataTable value={recentPayments} rows={6} stripedRows emptyMessage="No recent payments" tableStyle={{ minWidth: '30rem' }}>
            <Column field="student.name" header="Student" body={(r: Payment) => (
              <div><span className="font-medium text-sm">{r.student?.name || '—'}</span>{r.student?.student_id && <span className="text-xs text-gray-400 ml-1">#{r.student.student_id}</span>}</div>
            )} />
            <Column header="Amount" body={(r: Payment) => (
              <span className="font-bold text-green-700">{fmtBdt(r.paid_amount)}</span>
            )} />
            <Column field="payment_date" header="Date" body={(r: Payment) => r.payment_date ? new Date(r.payment_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—'} style={{ width: '100px' }} />
            <Column field="payment_method" header="Method" body={(r: Payment) => <Tag value={r.payment_method} severity="secondary" className="text-xs" />} style={{ width: '90px' }} />
          </DataTable>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-semibold text-gray-700">New Students</h3>
            <button onClick={() => navigate('/students')} className="text-xs text-blue-600 hover:underline">View All</button>
          </div>
          <div className="flex flex-col gap-1.5">
            {recentStudents.length === 0 && <p className="text-gray-400 text-center py-8 text-sm">No recent students</p>}
            {recentStudents.map(s => (
              <div key={s.id} className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-50">
                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold flex-shrink-0">
                  {s.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-gray-800 truncate">{s.name}</div>
                  <div className="text-xs text-gray-400">{s.student_id || s.phone || ''}</div>
                </div>
                <Tag value={s.status || 'active'} severity={s.status === 'active' ? 'success' : 'secondary'} className="text-xs" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Monthly Financial Trend</h3>
          <span className="flex gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm bg-green-500"></span>Income</span>
            <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-sm bg-red-400"></span>Expense</span>
          </span>
        </div>
        {monthlyData.length === 0 ? <p className="text-center text-gray-400 py-8">No monthly data available.</p>
          : <div className="space-y-2">
            {monthlyData.map((m: any, i: number) => {
              const income = m.income ?? 0;
              const expense = m.expense ?? 0;
              const net = income - expense;
              const maxVal = Math.max(income, expense);
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-12 text-right shrink-0">{m.month}</span>
                  <div className="flex-1 relative h-5 bg-gray-100 rounded overflow-hidden flex">
                    {maxVal > 0 && <>
                      <div className="h-full bg-green-500 rounded-l transition-all" style={{ width: `${(income / maxVal) * 100}%` }} title={`Income: ${fmtBdt(income)}`} />
                      <div className="h-full bg-red-400" style={{ width: `${(expense / maxVal) * 100}%` }} title={`Expense: ${fmtBdt(expense)}`} />
                    </>}
                    {maxVal === 0 && <div className="h-full w-full bg-gray-200 rounded" />}
                  </div>
                  <span className={`text-xs font-bold w-20 text-right ${net >= 0 ? 'text-green-600' : 'text-red-500'}`}>{net >= 0 ? '+' : ''}{fmtBdt(net)}</span>
                </div>
              );
            })}
          </div>
        }
      </div>
    </div>
  );
}