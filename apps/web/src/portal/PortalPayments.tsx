import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { studentApi } from './api';
import { useStudentAuth } from './useStudentAuth';
import type { StudentPayment } from './types';

const statusColor: Record<string, string> = { paid: 'success', pending: 'warning', partial: 'info', overdue: 'danger' };

export function PortalPayments() {
  const { isAuthenticated } = useStudentAuth();
  const navigate = useNavigate();
  const [payments, setPayments] = useState<StudentPayment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/portal/login'); return; }
    studentApi.getPayments().then(res => {
      const d = Array.isArray(res.data) ? res.data : [];
      setPayments(d);
    }).catch(() => setPayments([])).finally(() => setLoading(false));
  }, [isAuthenticated, navigate]);

  const totalPaid = payments.reduce((s, p) => s + Number(p.paid_amount || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <Button icon="pi pi-arrow-left" className="p-button-text p-button-sm" onClick={() => navigate('/portal')} />
          <div>
            <h1 className="font-bold text-gray-800 text-sm">Payments</h1>
            <p className="text-xs text-gray-500">{payments.length} transactions</p>
          </div>
        </div>
      </header>
      <main className="max-w-lg mx-auto p-4">
        <div className="bg-blue-600 rounded-xl p-4 text-white mb-4">
          <div className="text-sm text-blue-100">Total Paid</div>
          <div className="text-2xl font-bold">৳{totalPaid.toLocaleString('en-IN')}</div>
        </div>
        <div className="space-y-3">
          {payments.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-gray-200 px-4 py-3">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-bold text-gray-800">
                    ৳{Number(p.paid_amount || 0).toLocaleString('en-IN')}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {new Date(p.payment_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {p.month && ` — ${p.month} ${p.year}`}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">{p.payment_method}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Tag value={p.status ? p.status.charAt(0).toUpperCase() + p.status.slice(1) : 'Paid'} severity={statusColor[p.status || 'paid'] as any} className="text-xs" />
                  {p.received_by?.name && <span className="text-xs text-gray-400">by {p.received_by.name}</span>}
                </div>
              </div>
              {p.remarks && <div className="text-xs text-gray-500 mt-2 border-t pt-2">{p.remarks}</div>}
            </div>
          ))}
          {payments.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-400 text-sm">No payment records found.</div>
          )}
        </div>
      </main>
    </div>
  );
}