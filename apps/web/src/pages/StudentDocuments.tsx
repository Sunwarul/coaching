import { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import { FileUpload } from 'primereact/fileupload';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import { downloadFile } from '@coaching/shared';
import type { StudentDocument } from '@coaching/shared';

const categoryOptions = [
  { label: 'Academic', value: 'academic' },
  { label: 'Identity', value: 'identity' },
  { label: 'Certificate', value: 'certificate' },
  { label: 'Photo', value: 'photo' },
  { label: 'Other', value: 'other' },
];
const categoryLabel: Record<string, string> = { academic: 'Academic', identity: 'Identity', certificate: 'Certificate', photo: 'Photo', other: 'Other' };

export function StudentDocuments() {
  const [documents, setDocuments] = useState<StudentDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadVisible, setUploadVisible] = useState(false);
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [filterStudent, setFilterStudent] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [uploadForm, setUploadForm] = useState({ student_id: null as number | null, title: '', category: 'academic' as string, expiry_date: null as Date | null });
  const [uploading, setUploading] = useState(false);
  const fileUploadRef = useRef<any>(null);

  useEffect(() => { loadDocuments(); }, [filterStudent, filterCategory]);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filterStudent) params.student_id = filterStudent;
      if (filterCategory) params.category = filterCategory;
      const res = await api.getStudentDocuments(params);
      setDocuments(arr(res.data?.data ?? res.data));
    } catch { showToast('error', 'Failed to load documents.'); setDocuments([]); }
    finally { setLoading(false); }
  };

  const handleUpload = async (event: { files: File[] }) => {
    if (!uploadForm.student_id || !uploadForm.title) {
      showToast('error', 'Student and title are required.'); return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('student_id', String(uploadForm.student_id));
      formData.append('title', uploadForm.title);
      formData.append('category', uploadForm.category);
      formData.append('file', event.files[0]);
      if (uploadForm.expiry_date) {
        formData.append('expiry_date', (uploadForm.expiry_date as Date).toISOString().split('T')[0]);
      }
      await api.uploadStudentDocument(formData);
      showToast('success', 'Document uploaded.');
      setUploadVisible(false); loadDocuments();
      setUploadForm({ student_id: null, title: '', category: 'academic', expiry_date: null });
      fileUploadRef.current?.clear();
    } catch (err: any) { showToast('error', err.response?.data?.message || 'Upload failed.'); }
    finally { setUploading(false); }
  };

  const handleDelete = async (doc: StudentDocument) => {
    if (!window.confirm('Delete this document?')) return;
    try { await api.deleteStudentDocument(doc.id); showToast('success', 'Deleted.'); loadDocuments(); }
    catch { showToast('error', 'Failed to delete.'); }
  };

  const handleDownload = (doc: StudentDocument) => {
    downloadFile(`/api/student-documents/${doc.id}/download`, `document-${doc.id}.${doc.file_type || 'pdf'}`);
  };

  const expiryBody = (r: StudentDocument) => {
    if (!r.expiry_date) return <span className="text-gray-400 text-xs">No expiry</span>;
    const expired = new Date(r.expiry_date) < new Date();
    return <Tag value={new Date(r.expiry_date).toLocaleDateString('en-GB')} severity={expired ? 'danger' : 'success'} />;
  };

  const categoryBody = (r: StudentDocument) => (
    <Tag value={categoryLabel[r.category] || r.category} severity="info" />
  );

  const actionsBody = (r: StudentDocument) => (
    <div className="flex gap-1">
      <Button icon="pi pi-download" rounded text severity="info" size="small" onClick={() => handleDownload(r)} title="Download" />
      <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => handleDelete(r)} title="Delete" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <div><h2 className="text-2xl font-bold text-gray-800">Student Documents</h2><p className="text-gray-500">Upload and manage student documents</p></div>
        <Button label="Upload Document" icon="pi pi-upload" onClick={() => setUploadVisible(true)} />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex gap-3 mb-4 flex-wrap">
          <InputText value={filterStudent} onChange={(e) => setFilterStudent(e.target.value)} placeholder="Filter by student ID" className="text-sm" />
          <Dropdown value={filterCategory} onChange={(e) => setFilterCategory(e.value)} options={[{ label: 'All Categories', value: '' }, ...categoryOptions]} className="text-sm" />
        </div>
        <DataTable value={documents} loading={loading} paginator rows={10} stripedRows tableStyle={{ minWidth: '60rem' }} emptyMessage="No documents found.">
          <Column header="Student" body={(r: StudentDocument) => <div><div className="font-medium">{r.student?.name || `Student #${r.student_id}`}</div><div className="text-xs text-gray-500">{r.student?.student_id || ''}</div></div>} style={{ width: '200px' }} />
          <Column field="title" header="Title" sortable />
          <Column header="Category" body={categoryBody} style={{ width: '130px' }} />
          <Column field="file_type" header="Type" body={(r: StudentDocument) => <Tag value={r.file_type?.toUpperCase() || '—'} severity="secondary" />} style={{ width: '80px' }} />
          <Column header="Expiry" body={expiryBody} style={{ width: '130px' }} />
          <Column field="created_at" header="Uploaded" body={(r: StudentDocument) => r.created_at ? new Date(r.created_at).toLocaleDateString('en-GB') : '—'} style={{ width: '120px' }} />
          <Column header="Actions" body={actionsBody} style={{ width: '110px' }} />
        </DataTable>
      </div>
      <Dialog visible={uploadVisible} header="Upload Document" modal style={{ width: '520px' }} onHide={() => setUploadVisible(false)}>
        <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-4">
          <div><label className="font-medium text-sm text-slate-700">Student ID *</label>
            <InputText type="number" value={String(uploadForm.student_id || '')} onChange={(e) => setUploadForm({ ...uploadForm, student_id: e.target.value ? Number(e.target.value) : null })} className="w-full" placeholder="Enter student ID" />
          </div>
          <div><label className="font-medium text-sm text-slate-700">Title *</label>
            <InputText value={uploadForm.title} onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })} className="w-full" placeholder="e.g., SSC Marksheet" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-sm text-slate-700">Category</label>
              <Dropdown value={uploadForm.category} onChange={(e) => setUploadForm({ ...uploadForm, category: e.value })} options={categoryOptions} className="w-full" />
            </div>
            <div><label className="font-medium text-sm text-slate-700">Expiry Date</label>
              <Calendar value={uploadForm.expiry_date} onChange={(e) => setUploadForm({ ...uploadForm, expiry_date: e.value })} dateFormat="yy-mm-dd" showIcon className="w-full" />
            </div>
          </div>
          <div><label className="font-medium text-sm text-slate-700">File *</label>
            <FileUpload ref={fileUploadRef} mode="basic" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" maxFileSize={10485760}
              customUpload uploadHandler={handleUpload} auto chooseLabel="Select File" className="w-full" />
            <small className="text-gray-400 text-xs">PDF, JPG, PNG, DOC — max 10MB</small>
          </div>
          <div className="flex justify-end gap-2">
            <Button label="Cancel" text onClick={() => setUploadVisible(false)} />
            <Button label="Upload" icon="pi pi-upload" loading={uploading} onClick={() => handleUpload({ files: fileUploadRef.current?.getFiles() || [] })} />
          </div>
        </form>
      </Dialog>
    </div>
  );
}