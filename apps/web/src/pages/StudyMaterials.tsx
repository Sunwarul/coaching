import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { StudyMaterial, Course, Subject } from '@coaching/shared';

const materialTypeOptions = [
  { label: 'PDF', value: 'pdf' },
  { label: 'Lecture Sheet', value: 'lecture_sheet' },
  { label: 'Video', value: 'video' },
  { label: 'Link', value: 'link' },
  { label: 'Assignment', value: 'assignment' },
  { label: 'Other', value: 'other' },
];

const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ') : '';

export function StudyMaterials() {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<StudyMaterial | null>(null);
  const [formErrors, setFormErrors] = useState<{ title?: string; course_id?: string }>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [form, setForm] = useState({
    course_id: null as number | null,
    subject_id: null as number | null,
    title: '',
    description: '',
    file_path: '',
    material_type: 'pdf' as string,
  });

  useEffect(() => { loadData(); }, []);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadData = async () => {
    setLoading(true);
    try {
      const [mRes, cRes] = await Promise.all([api.getStudyMaterials(), api.getCourses()]);
      setMaterials(arr(mRes.data?.data ?? mRes.data));
      setCourses(arr(cRes.data?.data ?? cRes.data));
      try {
        const sRes = await api.getSubjects();
        setSubjects(arr(sRes.data?.data ?? sRes.data));
      } catch { setSubjects([]); }
    } catch {
      showToast('error', 'Failed to load data.');
      setMaterials([]);
      setCourses([]);
    } finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof formErrors = {};
    if (!form.title.trim()) errs.title = 'Title is required.';
    if (!form.course_id) errs.course_id = 'Course is required.';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (material?: StudyMaterial) => {
    setFormErrors({});
    if (material) {
      setIsEditing(true); setSelectedMaterial(material);
      setForm({
        course_id: material.course_id,
        subject_id: (material as any).subject_id ?? null,
        title: material.title,
        description: material.description || '',
        file_path: material.file_path || '',
        material_type: material.material_type || 'pdf',
      });
    } else {
      setIsEditing(false); setSelectedMaterial(null);
      setForm({ course_id: null, subject_id: null, title: '', description: '', file_path: '', material_type: 'pdf' });
    }
    setDialogVisible(true);
  };

  const saveMaterial = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { ...form, subject_id: form.subject_id || undefined, material_type: form.material_type as StudyMaterial['material_type'] };
      if (isEditing && selectedMaterial) {
        await api.updateStudyMaterial(selectedMaterial.id, payload);
        showToast('success', 'Material updated.');
      } else {
        await api.createStudyMaterial(payload);
        showToast('success', 'Material created.');
      }
      setDialogVisible(false);
      loadData();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || Object.values(err.response?.data?.errors ?? {}).flat()[0] || 'Failed to save material.');
    } finally { setSaving(false); }
  };

  const confirmDelete = (material: StudyMaterial) => {
    if (!window.confirm(`Delete "${material.title}"?`)) return;
    (async () => {
      try { await api.deleteStudyMaterial(material.id); showToast('success', 'Material deleted.'); loadData(); }
      catch { showToast('error', 'Failed to delete material.'); }
    })();
  };

  const courseOptions = courses.map(c => ({ label: `${c.name} (${c.code})`, value: c.id }));
  const subjectOptions = subjects
    .filter(s => !form.course_id || s.course_id === form.course_id)
    .map(s => ({ label: s.name, value: s.id }));

  const typeBody = (r: StudyMaterial) => (
    <Tag value={capitalize(r.material_type || 'other')} severity="info" />
  );

  const courseBody = (r: StudyMaterial) => {
    const course = courses.find(c => c.id === r.course_id);
    return course ? `${course.name}` : `Course #${r.course_id}`;
  };

  const subjectBody = (r: StudyMaterial) => {
    const sid = (r as any).subject_id;
    if (!sid) return '—';
    const sub = subjects.find(s => s.id === sid);
    return sub ? sub.name : `Subject #${sid}`;
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Study Materials</h2><p className="text-gray-500">Manage course study materials</p></div>
        <Button label="Add Material" icon="pi pi-plus" onClick={() => openDialog()} />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={materials} loading={loading} paginator rows={10} stripedRows tableStyle={{ minWidth: '60rem' }} emptyMessage="No study materials found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="title" header="Title" sortable />
          <Column header="Type" body={typeBody} style={{ width: '130px' }} />
          <Column header="Course" body={courseBody} />
          <Column header="Subject" body={subjectBody} />
          <Column field="description" header="Description" body={(r: StudyMaterial) => r.description ? (r.description.length > 60 ? r.description.slice(0, 60) + '…' : r.description) : '—'} />
          <Column header="Actions" style={{ width: '110px' }} body={(r: StudyMaterial) => (
            <div className="flex gap-1">
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Material' : 'Add Study Material'} modal style={{ width: '520px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveMaterial(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Course *</label>
            <Dropdown value={form.course_id} onChange={(e) => setForm({ ...form, course_id: e.value, subject_id: null })} options={courseOptions} placeholder="Select Course" className={`w-full ${formErrors.course_id ? 'p-invalid' : ''}`} />
            {formErrors.course_id && <small className="text-red-500 block">{formErrors.course_id}</small>}
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Subject</label>
            <Dropdown value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: e.value })} options={subjectOptions} placeholder="Select Subject (optional)" className="w-full" showClear />
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Title *</label><InputText value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={`w-full ${formErrors.title ? 'p-invalid' : ''}`} />
            {formErrors.title && <small className="text-red-500 block">{formErrors.title}</small>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Type</label>
              <Dropdown value={form.material_type} onChange={(e) => setForm({ ...form, material_type: e.value })} options={materialTypeOptions} className="w-full" />
            </div>
            <div><label className="font-medium text-slate-700 text-sm">File Path / URL</label><InputText value={form.file_path} onChange={(e) => setForm({ ...form, file_path: e.target.value })} className="w-full" placeholder="https://... or /storage/..." /></div>
          </div>
          <div><label className="font-medium text-slate-700 text-sm">Description</label><InputTextarea value={form.description} onChange={(e: any) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full" /></div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
    </div>
  );
}