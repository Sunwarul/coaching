import { useState, useEffect, useMemo } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import { Toast } from 'primereact/toast';
import api, { usePermission } from '@coaching/shared';
import { formatCurrency } from '@coaching/shared';
import type { Expense, ExpenseCategory } from '@coaching/shared';

export function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [categoryDialogVisible, setCategoryDialogVisible] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [catName, setCatName] = useState('');
  const can = usePermission();
  const [errors, setErrors] = useState<{ category?: string; description?: string; amount?: string }>({});
  const toastRef = { current: null as any };

  const [form, setForm] = useState({ category_id: null as number | null, description: '', amount: 0, date: new Date(), payment_method: 'cash' });
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const totalExpenses = useMemo(() => expenses.reduce((sum, e) => sum + (e.amount || 0), 0), [expenses]);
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
      const [expensesRes, categoriesRes] = await Promise.all([api.getExpenses(), api.getExpenseCategories()]);
      setExpenses(Array.isArray(expensesRes.data?.data) ? expensesRes.data.data : Array.isArray(expensesRes.data) ? expensesRes.data : []);
      setCategories(Array.isArray(categoriesRes.data?.data) ? categoriesRes.data.data : Array.isArray(categoriesRes.data) ? categoriesRes.data : []);
    } catch { showToast('error', 'Failed to load data.'); setExpenses([]); setCategories([]); }
    finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.category_id) errs.category = 'Category is required.';
    if (!form.description?.trim()) errs.description = 'Description is required.';
    if (!form.amount || form.amount <= 0) errs.amount = 'Amount must be greater than 0.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (expense?: Expense) => {
    setErrors({});
    if (expense) {
      setIsEditing(true); setSelectedExpense(expense);
      setForm({ category_id: expense.expense_category_id || expense.category_id, description: expense.description || '', amount: expense.amount, date: new Date(expense.expense_date), payment_method: expense.payment_method || 'cash' });
    } else {
      setIsEditing(false); setSelectedExpense(null);
      setForm({ category_id: null, description: '', amount: 0, date: new Date(), payment_method: 'cash' });
    }
    setDialogVisible(true);
  };

  const openCategoryDialog = () => { setCatName(''); setCategoryDialogVisible(true); };

  const saveExpense = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const data = { ...form, expense_date: form.date.toISOString().split('T')[0] };
      if (isEditing && selectedExpense) await api.updateExpense(selectedExpense.id, data);
      else await api.createExpense(data);
      setDialogVisible(false);
      showToast('success', isEditing ? 'Expense updated.' : 'Expense recorded.');
      loadData();
    } catch (err: any) { showToast('error', err.response?.data?.message || 'Failed to save expense.'); }
    finally { setSaving(false); }
  };

  const saveCategory = async () => {
    if (!catName.trim()) { showToast('error', 'Category name is required.'); return; }
    setSavingCategory(true);
    try { await api.createExpenseCategory(catName); setCategoryDialogVisible(false); showToast('success', 'Category added.'); loadData(); }
    catch { showToast('error', 'Failed to save category.'); }
    finally { setSavingCategory(false); }
  };

  const confirmDelete = (expense: Expense) => {
    setSelectedExpense(expense);
    setDeleteDialogVisible(true);
  };

  const doDelete = async () => {
    if (!selectedExpense) return;
    setDeleting(true);
    try { await api.deleteExpense(selectedExpense.id); showToast('success', 'Expense deleted.'); loadData(); setDeleteDialogVisible(false); }
    catch { showToast('error', 'Failed to delete expense.'); }
    finally { setDeleting(false); }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Expenses</h2><p className="text-gray-500">Manage expenses and categories</p></div>
        <div className="flex gap-2">
          <Button label="Add Category" icon="pi pi-tag" text onClick={openCategoryDialog} />
          <Button label="Add Expense" icon="pi pi-plus" onClick={() => openDialog()} />
        </div>
      </div>
      <div className="mb-6 bg-gradient-to-r from-rose-500 to-red-600 text-white rounded-lg p-6">
        <div className="flex items-center gap-4">
          <i className="pi pi-wallet text-3xl"></i>
          <div><span className="block text-sm opacity-90">Total Expenses</span><span className="block text-2xl font-bold">{formatCurrency(totalExpenses)}</span></div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={expenses} loading={loading} paginator rows={10} stripedRows emptyMessage="No expenses found.">
          <Column field="id" header="ID" sortable style={{ width: '80px' }} />
          <Column body={(r: Expense) => new Date(r.expense_date || '').toLocaleDateString('en-GB')} header="Date" sortable />
          <Column body={(r: Expense) => r.category?.name || '—'} header="Category" sortable />
          <Column field="description" header="Description" />
          <Column body={(r: Expense) => formatCurrency(r.amount)} header="Amount" sortable />
          <Column header="Actions" style={{ width: '150px' }} body={(r: Expense) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" onClick={() => openDialog(r)} />
              {can && <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => confirmDelete(r)} />}
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Expense' : 'Add Expense'} modal style={{ width: '500px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveExpense(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Category *</label><Dropdown value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.value })} options={categories} optionLabel="name" optionValue="id" placeholder="Select Category" className={`w-full ${errors.category ? 'p-invalid' : ''}`} />{errors.category && <small className="text-red-500">{errors.category}</small>}</div>
          <div><label className="font-medium text-slate-700 text-sm">Description *</label><InputText value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`w-full ${errors.description ? 'p-invalid' : ''}`} />{errors.description && <small className="text-red-500">{errors.description}</small>}</div>
          <div><label className="font-medium text-slate-700 text-sm">Amount *</label><InputNumber value={form.amount} onChange={(e) => setForm({ ...form, amount: e.value || 0 })} className={`w-full ${errors.amount ? 'p-invalid' : ''}`} min={1} />{errors.amount && <small className="text-red-500">{errors.amount}</small>}</div>
          <div><label className="font-medium text-slate-700 text-sm">Date *</label><Calendar value={form.date} onChange={(e) => setForm({ ...form, date: e.value as Date })} dateFormat="yy-mm-dd" className="w-full" showIcon /></div>
          <div><label className="font-medium text-slate-700 text-sm">Payment Method</label><Dropdown value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.value })} options={paymentMethods} optionLabel="label" optionValue="value" className="w-full" /></div>
          <div className="flex justify-end gap-2 mt-4">
            <Button label="Cancel" text onClick={() => setDialogVisible(false)} />
            <Button label="Save" type="submit" loading={saving} />
          </div>
        </form>
      </Dialog>
      <Dialog visible={categoryDialogVisible} header="Add Category" modal style={{ width: '400px' }} onHide={() => setCategoryDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveCategory(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Category Name *</label><InputText value={catName} onChange={(e) => setCatName(e.target.value)} className="w-full" /></div>
          <div className="flex justify-end gap-2 mt-4">
            <Button label="Cancel" text onClick={() => setCategoryDialogVisible(false)} />
            <Button label="Save" type="submit" loading={savingCategory} />
          </div>
        </form>
      </Dialog>
      <Dialog visible={deleteDialogVisible} header="Confirm Delete" modal style={{ width: '400px' }} onHide={() => setDeleteDialogVisible(false)}>
        <div className="flex flex-col items-center gap-4 p-4"><i className="pi pi-exclamation-triangle text-5xl text-red-500"></i><p className="text-slate-700">Are you sure you want to delete this expense?</p></div>
        <div className="flex justify-end gap-2">
          <Button label="Cancel" text onClick={() => setDeleteDialogVisible(false)} />
          <Button label="Delete" severity="danger" loading={deleting} onClick={doDelete} />
        </div>
      </Dialog>
    </div>
  );
}