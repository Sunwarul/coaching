import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toast } from 'primereact/toast';
import { Tag } from 'primereact/tag';
import { FileUpload } from 'primereact/fileupload';
import api, { downloadFile, usePermission } from '@coaching/shared';
import type { Student } from '@coaching/shared';

export function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; guardian_name?: string; guardian_phone?: string }>({});
  const [importDialogVisible, setImportDialogVisible] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileUploadRef = useRef<any>(null);
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const can = usePermission();
  const [form, setForm] = useState({ name: '', phone: '', email: '', guardian_name: '', guardian_phone: '', address: '' });

  useEffect(() => { loadStudents(); }, []);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const res = await api.getStudents();
      const data = res.data?.data ?? res.data ?? [];
      setStudents(Array.isArray(data) ? data : []);
    } catch { showToast('error', 'Failed to load students.'); setStudents([]); }
    finally { setLoading(false); }
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!form.phone.trim()) errs.phone = 'Phone is required.';
    else if (!/^(\+88)?01[3-9]\d{8}$/.test(form.phone.replace(/\s/g, ''))) errs.phone = 'Invalid Bangladesh phone (01XXXXXXXXX).';
    if (!isEditing) {
      if (!form.guardian_name.trim()) errs.guardian_name = 'Guardian name is required.';
      if (!form.guardian_phone.trim()) errs.guardian_phone = 'Guardian phone is required.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openDialog = (student?: Student) => {
    setErrors({});
    if (student) {
      setIsEditing(true); setSelectedStudent(student);
      setForm({ name: student.name, phone: student.phone || '', email: student.email || '', guardian_name: student.guardian_name || '', guardian_phone: student.guardian_phone || '', address: student.address || '' });
    } else {
      setIsEditing(false); setSelectedStudent(null);
      setForm({ name: '', phone: '', email: '', guardian_name: '', guardian_phone: '', address: '' });
    }
    setDialogVisible(true);
  };

  const saveStudent = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      if (isEditing && selectedStudent) {
        const { guardian_name, guardian_phone, ...rest } = form;
        await api.updateStudent(selectedStudent.id, { ...rest, guardian_name: guardian_name || undefined, guardian_phone: guardian_phone || undefined });
      } else {
        await api.createStudent(form);
      }
      setDialogVisible(false);
      showToast('success', isEditing ? 'Student updated.' : 'Student created.');
      loadStudents();
    } catch (err: any) { showToast('error', err.response?.data?.message || Object.values(err.response?.data?.errors ?? {}).flat()[0] || 'Failed to save student.'); }
    finally { setSaving(false); }
  };

  const confirmDelete = (student: Student) => {
    if (!window.confirm(`Delete "${student.name}"?`)) return;
    (async () => {
      try { await api.deleteStudent(student.id); showToast('success', 'Student deleted.'); loadStudents(); }
      catch { showToast('error', 'Failed to delete student.'); }
    })();
  };

  const downloadIdCard = (s: Student) => {
    downloadFile(`/api/students/${s.id}/id-card`, `ID-Card-${s.student_id}.pdf`)
      .then(() => showToast('success', 'ID card downloaded.'))
      .catch(() => showToast('error', 'Failed to download ID card.'));
  };

  const downloadReport = (s: Student) => {
    downloadFile(`/api/students/${s.id}/report`, `Student-Report-${s.student_id}.pdf`)
      .then(() => showToast('success', 'Report downloaded.'))
      .catch(() => showToast('error', 'Failed to download report.'));
  };

  const downloadTemplate = () => {
    downloadFile(`/api/students/template`, 'student-import-template.xlsx')
      .then(() => showToast('success', 'Template downloaded.'))
      .catch(() => showToast('error', 'Failed to download template.'));
  };

  const handleImport = async (event: any) => {
    const file = event.files[0];
    if (!file) return;
    setImporting(true);
    const formData = new FormData();
    formData.append('file', file);
    const token = localStorage.getItem('auth_token');
    try {
      const res = await fetch('/api/students/import', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error((Object.values(err.errors ?? {}) as string[][]).flat()[0] || 'Import failed');
      }
      showToast('success', 'Students imported successfully.');
      setImportDialogVisible(false);
      fileUploadRef.current?.clear();
      loadStudents();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to import students.');
    } finally { setImporting(false); }
  };

  const downloadAllStudents = () => {
    downloadFile(`/api/students/export`, 'students.xlsx')
      .then(() => showToast('success', 'Export downloaded.'))
      .catch(() => showToast('error', 'Failed to export.'));
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Students</h2><p className="text-gray-500">Manage student records</p></div>
        <div className="flex gap-2">
          <Button label="Import" icon="pi pi-upload" className="p-button-secondary" onClick={() => setImportDialogVisible(true)} />
          <Button label="Export" icon="pi pi-download" className="p-button-secondary" onClick={downloadAllStudents} />
          <Button label="Add Student" icon="pi pi-plus" onClick={() => openDialog()} />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={students} loading={loading} paginator rows={10} stripedRows emptyMessage="No students found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="name" header="Name" sortable />
          <Column field="phone" header="Phone" />
          <Column field="email" header="Email" body={(r: Student) => r.email || '—'} />
          <Column field="guardian_name" header="Guardian" body={(r: Student) => r.guardian_name || '—'} />
          <Column header="Status" style={{ width: '100px' }} body={(r: Student) => (
            <Tag value={capitalizeStatus(r.status)} severity={r.status === 'active' ? 'success' : 'secondary'} />
          )} />
          <Column header="Actions" style={{ width: '150px' }} body={(r: Student) => (
            <div className="flex gap-1">
              <Button icon="pi pi-id-card" rounded text severity="secondary" size="small" onClick={() => downloadIdCard(r)} title="Download ID Card" />
              <Button icon="pi pi-file-pdf" rounded text severity="secondary" size="small" onClick={() => downloadReport(r)} title="Download Report" />
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openDialog(r)} />
              {can && <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />}
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={dialogVisible} header={isEditing ? 'Edit Student' : 'Add Student'} modal style={{ width: '520px' }} onHide={() => setDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveStudent(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Name *</label><InputText value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`w-full ${errors.name ? 'p-invalid' : ''}`} />{errors.name && <small className="text-red-500 block">{errors.name}</small>}</div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Phone *</label><InputText value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={`w-full ${errors.phone ? 'p-invalid' : ''}`} />{errors.phone && <small className="text-red-500 block">{errors.phone}</small>}</div>
            <div><label className="font-medium text-slate-700 text-sm">Email</label><InputText type="email" value={form.email} onChange={(e: any) => setForm({ ...form, email: e.target.value })} className="w-full" /></div>
          </div>
          {!isEditing && (
            <div className="grid grid-cols-2 gap-4">
              <div><label className="font-medium text-slate-700 text-sm">Guardian Name *</label><InputText value={form.guardian_name} onChange={(e: any) => setForm({ ...form, guardian_name: e.target.value })} className={`w-full ${errors.guardian_name ? 'p-invalid' : ''}`} />{errors.guardian_name && <small className="text-red-500 block">{errors.guardian_name}</small>}</div>
              <div><label className="font-medium text-slate-700 text-sm">Guardian Phone *</label><InputText value={form.guardian_phone} onChange={(e: any) => setForm({ ...form, guardian_phone: e.target.value })} className={`w-full ${errors.guardian_phone ? 'p-invalid' : ''}`} />{errors.guardian_phone && <small className="text-red-500 block">{errors.guardian_phone}</small>}</div>
            </div>
          )}
          <div><label className="font-medium text-slate-700 text-sm">Address</label><InputTextarea value={form.address} onChange={(e: any) => setForm({ ...form, address: e.target.value })} rows={2} className="w-full" /></div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setDialogVisible(false)} /><Button label="Save" type="submit" loading={saving} /></div>
        </form>
      </Dialog>
      <Dialog visible={importDialogVisible} header="Import Students" modal style={{ width: '500px' }} onHide={() => setImportDialogVisible(false)}>
        <div className="flex flex-col gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm">
            <p className="text-blue-800 font-medium mb-2">Import Instructions:</p>
            <ol className="text-blue-700 list-decimal list-inside space-y-1">
              <li>Download the template file first.</li>
              <li>Fill in student data (name and phone are required).</li>
              <li>Upload the completed file below.</li>
            </ol>
            <Button label="Download Template" icon="pi pi-file-export" className="mt-2 p-button-sm" onClick={downloadTemplate} />
          </div>
          <div>
            <label className="font-medium text-slate-700 text-sm block mb-2">Select Excel/CSV File</label>
            <FileUpload
              ref={fileUploadRef}
              mode="basic"
              name="file"
              accept=".xlsx,.xls,.csv"
              maxFileSize={10000000}
              auto={false}
              chooseLabel="Choose File"
              customUpload
              uploadHandler={handleImport}
              disabled={importing}
            />
          </div>
          {importing && <div className="text-center"><i className="pi pi-spin pi-spinner text-2xl text-slate-400"></i><p className="text-sm text-slate-500 mt-1">Importing...</p></div>}
          <div className="flex justify-end gap-2"><Button label="Close" text onClick={() => setImportDialogVisible(false)} /></div>
        </div>
      </Dialog>
    </div>
  );
}

const capitalizeStatus = (s: string | undefined) => s ? s.charAt(0).toUpperCase() + s.slice(1) : 'Active';