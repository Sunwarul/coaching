import { useState, useEffect, useMemo } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { Calendar } from 'primereact/calendar';
import { Toast } from 'primereact/toast';
import { Tag } from 'primereact/tag';
import api, { downloadFile } from '@coaching/shared';
import type { Exam, Batch } from '@coaching/shared';

const typeOptions = ['weekly', 'monthly', 'model_test', 'final', 'quiz'];
const capitalize = (s: string) => s ? s.charAt(0).toUpperCase() + s.slice(1).replace('_', ' ') : '';

export function Exams() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [examStudents, setExamStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [savingExam, setSavingExam] = useState(false);
  const [savingMarks, setSavingMarks] = useState(false);
  const [examDialogVisible, setExamDialogVisible] = useState(false);
  const [marksDialogVisible, setMarksDialogVisible] = useState(false);
  const [isEditingExam, setIsEditingExam] = useState(false);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [selectedExamForMarks, setSelectedExamForMarks] = useState<Exam | null>(null);
  const [errors, setErrors] = useState<{ title?: string; batch_id?: string }>({});
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error' | 'warn', detail: string) => toastRef.current?.show({ severity, detail, life: 4000 });

  const [rankDialogVisible, setRankDialogVisible] = useState(false);
  const [rankExam, setRankExam] = useState<Exam | null>(null);
  const [rankListData, setRankListData] = useState<any[]>([]);
  const [loadingRankList, setLoadingRankList] = useState(false);

  const [examForm, setExamForm] = useState({
    title: '', batch_id: null as number | null, type: '' as string,
    exam_date: new Date(), total_mark: 100, passing_mark: 33
  });

  useEffect(() => { loadData(); }, []);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadData = async () => {
    setLoading(true);
    try {
      const [eRes, bRes] = await Promise.all([api.getExams(), api.getBatches()]);
      setExams(arr(eRes.data?.data ?? eRes.data));
      setBatches(arr(bRes.data?.data ?? bRes.data));
    } catch { showToast('error', 'Failed to load data.'); }
    finally { setLoading(false); }
  };

  const validateExam = () => {
    const errs: typeof errors = {};
    if (!examForm.title.trim()) errs.title = 'Title is required.';
    if (!examForm.batch_id) errs.batch_id = 'Batch is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openExamDialog = (exam?: Exam) => {
    setErrors({});
    if (exam) {
      setIsEditingExam(true); setSelectedExam(exam);
      setExamForm({ title: exam.title, batch_id: exam.batch_id, type: exam.type || '', exam_date: new Date(exam.exam_date), total_mark: exam.total_mark ?? 100, passing_mark: exam.passing_mark ?? 33 });
    } else {
      setIsEditingExam(false); setSelectedExam(null);
      setExamForm({ title: '', batch_id: null, type: '', exam_date: new Date(), total_mark: 100, passing_mark: 33 });
    }
    setExamDialogVisible(true);
  };

  const saveExam = async () => {
    if (!validateExam()) return;
    setSavingExam(true);
    try {
      const data = {
        ...examForm,
        type: examForm.type || undefined,
        exam_date: examForm.exam_date.toISOString().split('T')[0],
      };
      if (isEditingExam && selectedExam) { await api.updateExam(selectedExam.id, data); showToast('success', 'Exam updated.'); }
      else { await api.createExam(data); showToast('success', 'Exam created.'); }
      setExamDialogVisible(false); loadData();
    } catch (err: any) { showToast('error', err.response?.data?.message || Object.values(err.response?.data?.errors ?? {}).flat()[0] || 'Failed to save exam.'); }
    finally { setSavingExam(false); }
  };

  const openMarksDialog = async (exam: Exam) => {
    setSelectedExamForMarks(exam); setLoadingStudents(true); setMarksDialogVisible(true);
    try {
      const res = await api.getExamStudents(exam.id);
      const data = res.data?.data ?? res.data ?? [];
      setExamStudents(arr(data).map((s: any) => ({ ...s, marks: s.pivot?.obtained_mark ?? s.pivot?.marks ?? null })));
    } catch { showToast('error', 'Failed to load students.'); setExamStudents([]); }
    finally { setLoadingStudents(false); }
  };

  const saveMarks = async () => {
    if (!selectedExamForMarks) return;
    const marks = examStudents.filter((s: any) => s.marks !== null && s.marks !== undefined).map((s: any) => ({ student_id: s.id, marks: s.marks }));
    if (!marks.length) { showToast('warn', 'Enter marks for at least one student.'); return; }
    setSavingMarks(true);
    try {
      await api.saveExamMarks(selectedExamForMarks.id, marks);
      showToast('success', 'Marks saved.');
      setMarksDialogVisible(false);
    } catch { showToast('error', 'Failed to save marks.'); }
    finally { setSavingMarks(false); }
  };

  const confirmDelete = (exam: Exam) => {
    if (!window.confirm(`Delete "${exam.title}"?`)) return;
    (async () => {
      try { await api.deleteExam(exam.id); showToast('success', 'Exam deleted.'); loadData(); }
      catch { showToast('error', 'Failed to delete exam.'); }
    })();
  };

  const downloadResult = (e: Exam) => {
    downloadFile(`/api/exams/${e.id}/result`, `Result-${e.title}-${e.exam_date}.pdf`);
    showToast('success', 'Result sheet downloading…');
  };

  const openRankList = async (e: Exam) => {
    setRankExam(e); setRankDialogVisible(true); setLoadingRankList(true); setRankListData([]);
    try {
      const res = await api.getExamRankList(e.id);
      const data = res.data?.data ?? res.data ?? [];
      setRankListData(arr(data));
    } catch { showToast('error', 'Failed to load rank list.'); setRankListData([]); }
    finally { setLoadingRankList(false); }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Exams</h2><p className="text-gray-500">Manage exams and marks</p></div>
        <Button label="Add Exam" icon="pi pi-plus" onClick={() => openExamDialog()} />
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={exams} loading={loading} paginator rows={10} stripedRows emptyMessage="No exams found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="title" header="Title" sortable />
          <Column body={(r: Exam) => r.batch?.name || '—'} header="Batch" />
          <Column header="Type" body={(r: Exam) => <Tag value={capitalize(r.type || '')} /> } />
          <Column field="exam_date" header="Date" body={(r: Exam) => new Date(r.exam_date).toLocaleDateString('en-GB')} />
          <Column header="Marks" body={(r: Exam) => r.total_mark ?? 100} />
          <Column header="Actions" style={{ width: '200px' }} body={(r: Exam) => (
            <div className="flex gap-1">
              <Button icon="pi pi-file-pdf" rounded text severity="secondary" size="small" onClick={() => downloadResult(r)} title="Download Result" />
              <Button icon="pi pi-sort-numeric-up" rounded text severity="warning" size="small" onClick={() => openRankList(r)} title="Rank List" />
              <Button icon="pi pi-list" rounded text severity="success" size="small" onClick={() => openMarksDialog(r)} title="Manage Marks" />
              <Button icon="pi pi-pencil" rounded text severity="info" size="small" onClick={() => openExamDialog(r)} />
              <Button icon="pi pi-trash" rounded text severity="danger" size="small" onClick={() => confirmDelete(r)} />
            </div>
          )} />
        </DataTable>
      </div>
      <Dialog visible={examDialogVisible} header={isEditingExam ? 'Edit Exam' : 'Add Exam'} modal style={{ width: '520px' }} onHide={() => setExamDialogVisible(false)}>
        <form onSubmit={(e) => { e.preventDefault(); saveExam(); }} className="flex flex-col gap-4">
          <div><label className="font-medium text-slate-700 text-sm">Title *</label><InputText value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} className={`w-full ${errors.title ? 'p-invalid' : ''}`} />{errors.title && <small className="text-red-500 block">{errors.title}</small>}</div>
          <div><label className="font-medium text-slate-700 text-sm">Batch *</label><Dropdown value={examForm.batch_id} onChange={(e) => setExamForm({ ...examForm, batch_id: e.value })} options={batches} optionLabel="name" optionValue="id" placeholder="Select Batch" className={`w-full ${errors.batch_id ? 'p-invalid' : ''}`} />{errors.batch_id && <small className="text-red-500 block">{errors.batch_id}</small>}</div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Type</label><Dropdown value={examForm.type} onChange={(e) => setExamForm({ ...examForm, type: e.value })} options={typeOptions} placeholder="Select Type" className="w-full" showClear /></div>
            <div><label className="font-medium text-slate-700 text-sm">Date *</label><Calendar value={examForm.exam_date} onChange={(e) => setExamForm({ ...examForm, exam_date: e.value as Date })} dateFormat="yy-mm-dd" showIcon className="w-full" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="font-medium text-slate-700 text-sm">Total Marks</label><InputNumber value={examForm.total_mark} onChange={(e) => setExamForm({ ...examForm, total_mark: e.value ?? 100 })} className="w-full" min={1} /></div>
            <div><label className="font-medium text-slate-700 text-sm">Passing Marks</label><InputNumber value={examForm.passing_mark} onChange={(e) => setExamForm({ ...examForm, passing_mark: e.value ?? 33 })} className="w-full" /></div>
          </div>
          <div className="flex justify-end gap-2 mt-2"><Button label="Cancel" text onClick={() => setExamDialogVisible(false)} /><Button label="Save" type="submit" loading={savingExam} /></div>
        </form>
      </Dialog>
      <Dialog visible={marksDialogVisible} header={`Manage Marks — ${selectedExamForMarks?.title}`} modal style={{ width: '700px' }} onHide={() => setMarksDialogVisible(false)}>
        {loadingStudents ? <div className="text-center py-8"><i className="pi pi-spin pi-spinner text-2xl text-slate-400"></i></div>
          : examStudents.length ? (
            <>
              <DataTable value={examStudents} stripedRows>
                <Column field="name" header="Student" />
                <Column field="phone" header="Phone" body={(r: any) => r.phone || '—'} />
                <Column header="Marks" body={(row: any) => (
                  <InputNumber
                    value={row.marks}
                    onValueChange={(e) => setExamStudents(prev => prev.map((s: any) => s.id === row.id ? { ...s, marks: e.value } : s))}
                    min={0}
                    max={selectedExamForMarks?.total_mark ?? 100}
                    className="w-28"
                  />
                )} />
              </DataTable>
              <div className="flex justify-end gap-2 mt-6"><Button label="Cancel" text onClick={() => setMarksDialogVisible(false)} /><Button label="Save Marks" loading={savingMarks} onClick={saveMarks} /></div>
            </>
          ) : <p className="text-center py-8 text-gray-400">No students in this batch.</p>
        }
      </Dialog>
      <Dialog visible={rankDialogVisible} header={`Rank List — ${rankExam?.title}`} modal style={{ width: '600px' }} onHide={() => setRankDialogVisible(false)}>
        {loadingRankList ? <div className="text-center py-8"><i className="pi pi-spin pi-spinner text-2xl"></i></div>
          : rankListData.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-indigo-600 text-white">
                    <th className="p-2 text-center w-12">Rank</th>
                    <th className="p-2 text-left">Student</th>
                    <th className="p-2 text-center">ID</th>
                    <th className="p-2 text-center">Obtained</th>
                    <th className="p-2 text-center">Total</th>
                    <th className="p-2 text-center">%</th>
                    <th className="p-2 text-center">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {rankListData.map((r: any) => (
                    <tr key={r.student_id} className={`border-b border-gray-100 ${r.rank <= 3 ? 'bg-amber-50' : ''}`}>
                      <td className="p-2 text-center font-bold">{r.rank}</td>
                      <td className="p-2 font-medium">{r.student_name}</td>
                      <td className="p-2 text-gray-500">{r.student_id_number}</td>
                      <td className="p-2 text-center font-bold">{r.obtained_mark}</td>
                      <td className="p-2 text-center">{r.total_mark}</td>
                      <td className="p-2 text-center">{r.percentage}%</td>
                      <td className="p-2 text-center"><Tag value={r.grade} severity={r.grade === 'A+' ? 'success' : r.grade === 'F' ? 'danger' : 'info'} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-center py-8 text-gray-400">No marks recorded for this exam.</p>
        }
      </Dialog>
    </div>
  );
}