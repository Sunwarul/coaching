import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { Course } from '@coaching/shared';

const levelOptions = ['SSC', 'HSC', 'University', 'Job', 'Language', 'Other'];

export function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [formErrors, setFormErrors] = useState<{ name?: string; code?: string }>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [form, setForm] = useState({ name: '', code: '', level: '' as string, fee: null as number | null, description: '' });

  useEffect(() => { loadCourses(); }, []);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const res = await api.getCourses();
      setCourses(Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : []);
    } catch { showToast('error', 'Failed to load courses.'); setCourses([]); }
    finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof formErrors = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.code.trim()) errs.code = 'Code is required.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (course?: Course) => {
    setFormErrors({});
    if (course) {
      setIsEditing(true); setSelectedCourse(course);
      setForm({ name: course.name, code: course.code, level: course.level || '', fee: course.fee ? Number(course.fee) : null, description: course.description || '' });
    } else {
      setIsEditing(false); setSelectedCourse(null);
      setForm({ name: '', code: '', level: '', fee: null, description: '' });
    }
    setDialogVisible(true);
  };

  const saveCourse = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { ...form };
      if (isEditing && selectedCourse) { await api.updateCourse(selectedCourse.id, payload); showToast('success', 'Course updated.'); }
      else { await api.createCourse(payload); showToast('success', 'Course created.'); }
      setDialogVisible(false); loadCourses();
    } catch (err: any) { showToast('error', err.response?.data?.message || Object.values(err.response?.data?.errors ?? {}).flat()[0] || 'Failed to save course.'); }
    finally { setSaving(false); }
  };

  const confirmDelete = (course: Course) => {
    if (!window.confirm(`Delete "${course.name}"?`)) return;
    (async () => {
      try { await api.deleteCourse(course.id); showToast('success', 'Course deleted.'); loadCourses(); }
      catch { showToast('error', 'Failed to delete course.'); }
    })();
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Courses</h2><p className="text-gray-500">Manage courses and subjects</p></div>
        <Button label="Add Course" icon="pi pi-plus" onClick={() => openDialog()} />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={courses} loading={loading} paginator rows={10} stripedRows tableStyle={{ minWidth: '55rem' }} emptyMessage="No courses found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="name" header="Name" sortable />
          <Column field="code" header="Code" sortable />
          <Column field="level" header="Level" />
          <Column header="Fee" body={(r: Course) => r.fee != null ? `৳ ${Number(r.fee).toLocaleString('en-BD')}` : '—'} />
          <Column field="description" header="Description" body={(r: Course) => r.description ? (r.description.length > 50 ? r.description.slice(0, 50) + '…' : r.description) : '—'} />
          <Column header="Status" style={{ width: '100px' }} body={(r: Course) => (
            <Tag value={r.is_active !== false ? 'Active' : 'Inactive'} severity={r.is_active !== false ? 'success' : 'secondary'} />
          )} />
          <Column header="Actions" style={{ width: '110px' }} body={(r: Course) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Course' : 'Add Course'} modal style={{ width: '500px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveCourse(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Name *</label><InputText value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`w-full ${formErrors.name ? 'p-invalid' : ''}`} />{formErrors.name && <small className="text-red-500 block">{formErrors.name}</small>}</div>
          <div><label className="font-medium text-slate-700 text-sm">Code *</label><InputText value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className={`w-full ${formErrors.code ? 'p-invalid' : ''}`} />{formErrors.code && <small className="text-red-500 block">{formErrors.code}</small>}</div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Level</label><Dropdown value={form.level} onChange={(e) => setForm({ ...form, level: e.value })} options={levelOptions} placeholder="Select Level" className="w-full" showClear /></div>
            <div><label className="font-medium text-slate-700 text-sm">Monthly Fee (৳)</label><InputNumber value={form.fee} onChange={(e) => setForm({ ...form, fee: e.value })} className="w-full" min={0} /></div>
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Description</label><InputTextarea value={form.description} onChange={(e: any) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full" /></div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}