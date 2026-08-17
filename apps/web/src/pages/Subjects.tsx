import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { Subject, Course } from '@coaching/shared';

export function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [formErrors, setFormErrors] = useState<{ name?: string; course_id?: string }>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [form, setForm] = useState({
    course_id: null as number | null,
    name: '',
    code: '',
    credit_hours: null as number | null,
  });

  useEffect(() => { loadData(); }, []);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadData = async () => {
    setLoading(true);
    try {
      const [sRes, cRes] = await Promise.all([api.getSubjects(), api.getCourses()]);
      setSubjects(arr(sRes.data?.data ?? sRes.data));
      setCourses(arr(cRes.data?.data ?? cRes.data));
    } catch {
      showToast('error', 'Failed to load data.');
      setSubjects([]);
      setCourses([]);
    } finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof formErrors = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.course_id) errs.course_id = 'Course is required.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (subject?: Subject) => {
    setFormErrors({});
    if (subject) {
      setIsEditing(true); setSelectedSubject(subject);
      setForm({
        course_id: subject.course_id,
        name: subject.name,
        code: subject.subject_code || '',
        credit_hours: subject.credit_hour ?? null,
      });
    } else {
      setIsEditing(false); setSelectedSubject(null);
      setForm({ course_id: null, name: '', code: '', credit_hours: null });
    }
    setDialogVisible(true);
  };

  const saveSubject = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { ...form, credit_hours: form.credit_hours ?? undefined };
      if (isEditing && selectedSubject) {
        await api.updateSubject(selectedSubject.id, payload);
        showToast('success', 'Subject updated.');
      } else {
        await api.createSubject(payload);
        showToast('success', 'Subject created.');
      }
      setDialogVisible(false);
      loadData();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || Object.values(err.response?.data?.errors ?? {}).flat()[0] || 'Failed to save subject.');
    } finally { setSaving(false); }
  };

  const confirmDelete = (subject: Subject) => {
    if (!window.confirm(`Delete "${subject.name}"?`)) return;
    (async () => {
      try { await api.deleteSubject(subject.id); showToast('success', 'Subject deleted.'); loadData(); }
      catch { showToast('error', 'Failed to delete subject.'); }
    })();
  };

  const courseOptions = courses.map(c => ({ label: `${c.name} (${c.code})`, value: c.id }));

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Subjects</h2><p className="text-gray-500">Manage course subjects</p></div>
        <Button label="Add Subject" icon="pi pi-plus" onClick={() => openDialog()} />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={subjects} loading={loading} paginator rows={10} stripedRows tableStyle={{ minWidth: '55rem' }} emptyMessage="No subjects found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="name" header="Name" sortable />
          <Column body={(r: Subject) => r.subject_code || '—'} header="Code" />
          <Column header="Course" body={(r: Subject) => r.course_id ? (courses.find(c => c.id === r.course_id)?.name || `Course #${r.course_id}`) : '—'} />
          <Column header="Credit Hours" body={(r: Subject) => r.credit_hour ?? '—'} />
          <Column header="Actions" style={{ width: '110px' }} body={(r: Subject) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Subject' : 'Add Subject'} modal style={{ width: '480px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveSubject(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Course *</label>
            <Dropdown value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.value })} options={courseOptions} placeholder="Select Course" className={`w-full ${formErrors.course_id ? 'p-invalid' : ''}`} />
            {formErrors.course_id && <small className="text-red-500 block">{formErrors.course_id}</small>}
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Name *</label><InputText value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`w-full ${formErrors.name ? 'p-invalid' : ''}`} />
            {formErrors.name && <small className="text-red-500 block">{formErrors.name}</small>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Code</label><InputText value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full" /></div>
            <div><label className="font-medium text-slate-700 text-sm">Credit Hours</label><InputNumber value={form.credit_hours} onChange={(e) => setForm({ ...form, credit_hours: e.value })} className="w-full" min={0} /></div>
          </div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}