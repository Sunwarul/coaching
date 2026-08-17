import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact';
import { InputNumber } from 'primereact/inputnumber';
import { Calendar } from 'primereact/calendar';
import { InputTextarea } from 'primereact/inputtextarea';
import api, { usePermission } from '@coaching/shared';
import { formatCurrency, downloadFile } from '@coaching/shared';
import type { Payment, Student } from '@coaching/shared';

export function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [recordPaymentVisible, setRecordPaymentVisible] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const can = usePermission();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([firstDay, today]);
  const [methodFilter, setMethodFilter] = useState<string | null>(null);

  const [form, setForm] = useState({
    student_id: null as number | null,
    amount: 0,
    paid_amount: 0,
    payment_date: new Date(),
    payment_method: 'cash',
    note: '',
  });

  const newPaymentFormInit = () => ({
    student_id: null as number | null,
    amount: 0,
    paid_amount: 0,
    payment_date: new Date(),
    payment_method: 'cash',
  });
  const [newPaymentForm, setNewPaymentForm] = useState(newPaymentFormInit());

  const paymentMethods = [
    { label: 'Cash', value: 'cash' },
    { label: 'bKash', value: 'bkash' },
    { label: 'Nagad', value: 'nagad' },
    { label: 'Rocket', value: 'rocket' },
    { label: 'Bank', value: 'bank' },
    { label: 'Card', value: 'card' },
    { label: 'Other', value: 'other' },
  ];

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [paymentsRes, studentsRes] = await Promise.all([api.getPayments({
          start_date: dateRange[0]?.toISOString().split('T')[0],
          end_date: dateRange[1]?.toISOString().split('T')[0],
          per_page: 1000,
        }), api.getStudents()]);
      const paymentData = paymentsRes.data?.data || paymentsRes.data || paymentsRes || [];
      const studentData = studentsRes.data?.data || studentsRes.data || studentsRes || [];
      setPayments(Array.isArray(paymentData) ? paymentData : []);
      setStudents(Array.isArray(studentData) ? studentData : []);
    } catch (error) {
      console.error('Failed to load data:', error);
      setPayments([]);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const openDialog = (payment?: Payment) => {
    if (payment) {
      setIsEditing(true);
      setSelectedPayment(payment);
      setForm({
        student_id: payment.student_id,
        amount: payment.amount,
        paid_amount: payment.paid_amount,
        payment_date: new Date(payment.payment_date),
        payment_method: payment.payment_method,
        note: payment.note || '',
      });
    } else {
      setIsEditing(false);
      setSelectedPayment(null);
      setForm({ student_id: null, amount: 0, paid_amount: 0, payment_date: new Date(), payment_method: 'cash', note: '' });
    }
    setDialogVisible(true);
  };

  const openRecordPayment = (payment: Payment) => {
    setSelectedPayment(payment);
    setNewPaymentForm({
      student_id: payment.student_id ?? null,
      amount: payment.amount,
      paid_amount: 0,
      payment_date: new Date(),
      payment_method: 'cash',
    });
    setRecordPaymentVisible(true);
  };

  const recordExtraPayment = async () => {
    if (!selectedPayment) return;
    setSaving(true);
    try {
      const data = {
        ...newPaymentForm,
        payment_date: newPaymentForm.payment_date.toISOString().split('T')[0],
        student_id: selectedPayment.student_id,
        amount: selectedPayment.amount,
      };
      await api.createPayment(data);
      setRecordPaymentVisible(false);
      loadData();
    } catch (error) {
      console.error('Failed to record payment:', error);
    } finally {
      setSaving(false);
    }
  };

  const savePayment = async () => {
    setSaving(true);
    try {
      const data = { ...form, payment_date: form.payment_date.toISOString().split('T')[0] };
      if (isEditing && selectedPayment) {
        await api.updatePayment(selectedPayment.id, data);
      } else {
        await api.createPayment(data);
      }
      setDialogVisible(false);
      loadData();
    } catch (error) {
      console.error('Failed to save payment:', error);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (payment: Payment) => {
    setSelectedPayment(payment);
    setDeleteDialogVisible(true);
  };

  const deletePayment = async () => {
    if (!selectedPayment) return;
    setDeleting(true);
    try {
      await api.deletePayment(selectedPayment.id);
      setDeleteDialogVisible(false);
      loadData();
    } catch (error) {
      console.error('Failed to delete payment:', error);
    } finally {
      setDeleting(false);
    }
  };

  const downloadReceipt = (p: Payment) => {
    downloadFile(`/api/payments/${p.id}/receipt`, `Receipt-${p.id}.pdf`)
      .catch(() => {});
  };

  const studentBodyTemplate = (rowData: Payment) => rowData.student?.name;
  const amountBodyTemplate = (rowData: Payment) => formatCurrency(rowData.amount);
  const paidBodyTemplate = (rowData: Payment) => formatCurrency(rowData.paid_amount);
  const dueBodyTemplate = (rowData: Payment) => (
    <span className={rowData.due_amount > 0 ? 'text-red-500' : 'text-emerald-500'}>
      {formatCurrency(rowData.due_amount)}
    </span>
  );
  const actionsBodyTemplate = (rowData: Payment) => (
    <div className="flex gap-1">
      <Button icon="pi pi-download" rounded text severity="secondary" onClick={() => downloadReceipt(rowData)} title="Download Receipt" />
      <Button icon="pi pi-plus" rounded text severity="success" onClick={() => openRecordPayment(rowData)} title="Record Extra Payment" />
      <Button icon="pi pi-pencil" rounded text severity="info" onClick={() => openDialog(rowData)} />
      {can && <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(rowData)} />}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Payments</h2>
          <p className="text-gray-500">Manage student payments</p>
        </div>
        <Button label="Add Payment" icon="pi pi-plus" onClick={() => openDialog()} />
      </div>

      <div className="flex gap-3 items-center mb-4 bg-white rounded-lg shadow-sm p-3 border border-gray-100 flex-wrap">
        <div className="flex gap-2 items-center text-sm">
          <span className="text-gray-500 font-medium">From:</span>
          <Calendar value={dateRange[0]} onChange={e => setDateRange([e.value as Date, dateRange[1]])} dateFormat="yy-mm-dd" showIcon className="text-sm" style={{ width: '155px' }} />
          <span className="text-gray-400">to</span>
          <Calendar value={dateRange[1]} onChange={e => setDateRange([dateRange[0], e.value as Date])} dateFormat="yy-mm-dd" showIcon className="text-sm" style={{ width: '155px' }} />
        </div>
        <div className="flex gap-2 items-center text-sm">
          <span className="text-gray-500 font-medium">Method:</span>
          <Dropdown value={methodFilter} onChange={e => setMethodFilter(e.value)} options={[{ label: 'All', value: null }, { label: 'Cash', value: 'cash' }, { label: 'bKash', value: 'bkash' }, { label: 'Nagad', value: 'nagad' }, { label: 'Rocket', value: 'rocket' }, { label: 'Bank', value: 'bank' }, { label: 'Card', value: 'card' }]} optionLabel="label" optionValue="value" className="text-sm" style={{ width: '130px' }} showClear />
        </div>
        <Button label="Apply" icon="pi pi-check" size="small" onClick={() => loadData()} />
        <Button label="Today" text size="small" onClick={() => { const t = new Date(); t.setHours(0,0,0,0); setDateRange([t, t]); }} />
      </div>

      {(() => {
        const visible = methodFilter ? payments.filter((p: any) => p.payment_method === methodFilter) : payments;
        const total = visible.reduce((s: number, p: any) => s + (p.paid_amount || 0), 0);
        const methods = [...new Set(visible.map((p: any) => p.payment_method).filter(Boolean))];
        return (
          <div className="mb-3 flex gap-3 flex-wrap">
            {['cash','bkash','nagad','rocket','bank','card'].map(m => {
              const sub = visible.filter((p: any) => p.payment_method === m).reduce((s: number, p: any) => s + (p.paid_amount || 0), 0);
              if (sub === 0) return null;
              return <div key={m} className="bg-white rounded-lg border border-gray-100 px-4 py-2 text-sm shadow-sm"><span className="text-gray-500 capitalize">{m}</span><span className="font-bold ml-2 text-gray-800">{formatCurrency(sub)}</span></div>;
            })}
            <div className="bg-indigo-50 rounded-lg border border-indigo-100 px-4 py-2 text-sm shadow-sm"><span className="text-indigo-600 font-medium">Total</span><span className="font-bold ml-2 text-indigo-700">{formatCurrency(total)}</span></div>
          </div>
        );
      })()}

      <div className="bg-white rounded-lg shadow p-4">
      <DataTable value={payments} loading={loading} paginator rows={10} stripedRows tableStyle={{ minWidth: '60rem' }}>
        <Column field="id" header="ID" sortable style={{ width: '80px' }} />
        <Column body={studentBodyTemplate} header="Student" sortable />
        <Column body={amountBodyTemplate} header="Amount" sortable />
        <Column body={paidBodyTemplate} header="Paid" sortable />
        <Column body={dueBodyTemplate} header="Due" sortable />
        <Column field="payment_date" header="Payment Date" sortable />
        <Column field="payment_method" header="Method" sortable />
        <Column header="Actions" body={actionsBodyTemplate} style={{ width: '180px' }} />
      </DataTable>
      </div>

      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Payment' : 'Add Payment'} modal style={{ width: '500px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); savePayment(); }} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="font-medium text-slate-700 text-sm">Student *</label>
            <Dropdown value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.value })} options={students} optionLabel="name" optionValue="id" placeholder="Select Student" filter className="w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium text-slate-700 text-sm">Total Amount *</label>
            <InputNumber value={form.amount} onChange={(e) => setForm({ ...form, amount: e.value || 0 })} className="w-full" required />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium text-slate-700 text-sm">Paid Amount *</label>
            <InputNumber value={form.paid_amount} onChange={(e) => setForm({ ...form, paid_amount: e.value || 0 })} className="w-full" required />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium text-slate-700 text-sm">Payment Date *</label>
            <Calendar value={form.payment_date} onChange={(e) => setForm({ ...form, payment_date: e.value as Date })} dateFormat="yy-mm-dd" className="w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium text-slate-700 text-sm">Payment Method</label>
            <Dropdown value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.value })} options={paymentMethods} optionLabel="label" optionValue="value" className="w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium text-slate-700 text-sm">Note</label>
            <InputTextarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={2} className="w-full" />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button label="Cancel" text onClick={() => setDialogVisible(false)} />
            <Button label="Save" type="submit" loading={saving} />
          </div>
        </form>
      </Dialog>

      <Dialog visible={recordPaymentVisible} header="Record Extra Payment" modal style={{ width: '400px' }} onHide={() => setRecordPaymentVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); recordExtraPayment(); }} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="font-medium text-slate-700 text-sm">Amount (Paid) *</label>
            <InputNumber value={newPaymentForm.paid_amount} onChange={(e) => setNewPaymentForm({ ...newPaymentForm, paid_amount: e.value || 0 })} className="w-full" required />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium text-slate-700 text-sm">Date *</label>
            <Calendar value={newPaymentForm.payment_date} onChange={(e) => setNewPaymentForm({ ...newPaymentForm, payment_date: e.value as Date })} dateFormat="yy-mm-dd" className="w-full" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-medium text-slate-700 text-sm">Method</label>
            <Dropdown value={newPaymentForm.payment_method} onChange={(e) => setNewPaymentForm({ ...newPaymentForm, payment_method: e.value })} options={paymentMethods} optionLabel="label" optionValue="value" className="w-full" />
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button label="Cancel" text onClick={() => setRecordPaymentVisible(false)} />
            <Button label="Record Payment" type="submit" loading={saving} />
          </div>
        </form>
      </Dialog>

      <Dialog visible={deleteDialogVisible} header="Confirm Delete" modal style={{ width: '400px' }} onHide={() => setDeleteDialogVisible(false)}>
        <div className="flex flex-col items-center gap-4 p-4">
          <i className="pi pi-exclamation-triangle text-5xl text-red-500"></i>
          <p className="text-slate-700">Are you sure you want to delete this payment record?</p>
        </div>
        <div className="flex justify-end gap-2">
          <Button label="Cancel" text onClick={() => setDeleteDialogVisible(false)} />
          <Button label="Delete" severity="danger" loading={deleting} onClick={deletePayment} />
        </div>
      </Dialog>
    </div>
  );
}
