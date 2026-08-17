import { useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { Toast } from 'primereact/toast';
import api, { downloadFile } from '@coaching/shared';

type ReportType = 'students' | 'payments' | 'expenses' | 'attendance' | 'exams' | 'financial';
type ExportType = 'id-card' | 'receipt' | 'result' | 'attendance-sheet' | 'batch-cards' | 'student-report';

export function Reports() {
  const [reportType, setReportType] = useState<ReportType | ''>('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [studentDialogVisible, setStudentDialogVisible] = useState(false);
  const [batchDialogVisible, setBatchDialogVisible] = useState(false);
  const [receiptDialogVisible, setReceiptDialogVisible] = useState(false);
  const [receiptPaymentId, setReceiptPaymentId] = useState<number | null>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [batchDate, setBatchDate] = useState<Date | null>(new Date());
  const [reportData, setReportData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [selectedBatchId, setSelectedBatchId] = useState<number | null>(null);
  const [batches, setBatches] = useState<{ id: number; name: string }[]>([]);
  const [dateRange, setDateRange] = useState<[Date, Date]>([
    new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    new Date(),
  ]);
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const reportCards = [
    { type: 'students' as ReportType, title: 'Student Report', desc: 'List all students', icon: 'pi-users', color: 'from-indigo-500 to-purple-600' },
    { type: 'payments' as ReportType, title: 'Payment Report', desc: 'Payment collection details', icon: 'pi-credit-card', color: 'from-cyan-400 to-teal-400' },
    { type: 'expenses' as ReportType, title: 'Expense Report', desc: 'Expense breakdown', icon: 'pi-wallet', color: 'from-rose-400 to-amber-400' },
    { type: 'attendance' as ReportType, title: 'Attendance Report', desc: 'Attendance records', icon: 'pi-clock', color: 'from-emerald-400 to-teal-400' },
    { type: 'exams' as ReportType, title: 'Exam Report', desc: 'Exam marks and results', icon: 'pi-file-edit', color: 'from-pink-500 to-rose-500' },
    { type: 'financial' as ReportType, title: 'Financial Report', desc: 'Income, expense, profit', icon: 'pi-chart-line', color: 'from-teal-200 to-cyan-200' },
  ];

  const quickExportCards = [
    { type: 'id-card' as ExportType, title: 'Student ID Card', desc: 'Download single student ID card PDF', icon: 'pi-id-card', color: 'from-blue-500 to-indigo-600' },
    { type: 'receipt' as ExportType, title: 'Payment Receipt', desc: 'Download payment receipt PDF', icon: 'pi-receipt', color: 'from-green-400 to-emerald-500' },
    { type: 'result' as ExportType, title: 'Exam Result', desc: 'Download exam result sheet', icon: 'pi-file-pdf', color: 'from-purple-500 to-pink-500' },
    { type: 'attendance-sheet' as ExportType, title: 'Attendance Sheet', desc: 'Batch attendance sheet', icon: 'pi-list', color: 'from-cyan-500 to-blue-500' },
    { type: 'batch-cards' as ExportType, title: 'Batch ID Cards', desc: 'PDF with all batch student cards', icon: 'pi-images', color: 'from-orange-400 to-red-400' },
    { type: 'student-report' as ExportType, title: 'Student Report', desc: 'Academic report card PDF', icon: 'pi-book', color: 'from-yellow-400 to-orange-400' },
  ];

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const getColumns = (): any[] => {
    const cols: Record<string, any[]> = {
      students: [
        { field: 'name', header: 'Name' }, { field: 'student_id', header: 'ID' },
        { field: 'phone', header: 'Phone' }, { field: 'email', header: 'Email' },
        { field: 'status', header: 'Status' }, { field: 'institution', header: 'Institution' },
      ],
      payments: [
        { field: 'student.name', header: 'Student' }, { field: 'paid_amount', header: 'Amount' },
        { field: 'payment_date', header: 'Date' }, { field: 'payment_method', header: 'Method' },
        { field: 'status', header: 'Status' },
      ],
      expenses: [
        { field: 'expense_date', header: 'Date' }, { field: 'title', header: 'Title' },
        { field: 'category', header: 'Category' }, { field: 'amount', header: 'Amount' },
        { field: 'payment_method', header: 'Method' },
      ],
      attendance: [
        { field: 'student.name', header: 'Student' }, { field: 'batch?.name', header: 'Batch' },
        { field: 'date', header: 'Date' }, { field: 'status', header: 'Status' },
        { field: 'remarks', header: 'Remarks' },
      ],
      exams: [
        { field: 'student.name', header: 'Student' }, { field: 'exam?.title', header: 'Exam' },
        { field: 'obtained_mark', header: 'Obtained' }, { field: 'total_mark', header: 'Total' },
        { field: 'grade', header: 'Grade' },
      ],
      financial: [
        { field: 'month', header: 'Month' }, { field: 'income', header: 'Income (BDT)' },
        { field: 'expense', header: 'Expense (BDT)' }, { field: 'profit', header: 'Net Profit (BDT)' },
      ],
    };
    return cols[reportType] || [];
  };

  const getTitle = () => ({
    students: 'Student Report', payments: 'Payment Report', expenses: 'Expense Report',
    attendance: 'Attendance Report', exams: 'Exam Report', financial: 'Financial Report',
  }[reportType] || 'Report');

  const fmtDate = (d: Date) => d.toISOString().split('T')[0];
  const fmtBdt = (v: number) => `BDT ${Number(v || 0).toLocaleString('en-IN')}`;

  const formatCell = (col: any, row: any) => {
    const val = col.field.split('.').reduce((o: any, k: string) => o?.[k] ?? '', row);
    if (col.field === 'income' || col.field === 'expense' || col.field === 'profit' || col.field === 'amount' || col.field === 'paid_amount') {
      return fmtBdt(Number(val));
    }
    if (col.field === 'date' || col.field === 'payment_date' || col.field === 'expense_date') {
      return val ? new Date(val).toLocaleDateString('en-GB') : '—';
    }
    return val || '—';
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const params = { start_date: fmtDate(dateRange[0]), end_date: fmtDate(dateRange[1]) };
      let data: any[] = [];
      switch (reportType) {
        case 'students':
          data = arr((await api.getStudents({ ...params, per_page: 1000 })).data?.data ?? []);
          break;
        case 'payments':
          data = arr((await api.getPayments({ ...params, per_page: 1000 })).data?.data ?? []);
          break;
        case 'expenses':
          data = arr((await api.getExpenses({ ...params, per_page: 1000 })).data?.data ?? []);
          break;
        case 'attendance':
          data = arr((await api.getAttendances({ ...params, per_page: 1000 })).data?.data ?? []);
          break;
        case 'exams':
          data = arr((await api.getMarks({ ...params, per_page: 1000 })).data?.data ?? []);
          break;
        case 'financial': {
          const stats = await api.getDashboard();
          data = stats.monthly_data || [];
          break;
        }
      }
      setReportData(data);
    } catch { showToast('error', 'Failed to load report.'); setReportData([]); }
    finally { setLoading(false); }
  };

  const openReport = (type: ReportType) => { setReportType(type); setReportData([]); setDialogVisible(true); setTimeout(loadData, 50); };

  const loadBatches = async () => {
    const res = await api.getBatches({ per_page: 500 }).catch(() => null);
    setBatches(arr(res?.data?.data ?? res?.data ?? []).map((b: any) => ({ id: b.id, name: `${b.name}${b.course?.name ? ` (${b.course.name})` : ''}` })));
  };

  const openStudentDialog = () => { setSelectedStudentId(null); setStudentDialogVisible(true); };
  const openBatchDialog = () => { loadBatches(); setSelectedBatchId(null); setBatchDialogVisible(true); };

  const handleQuickExport = async (type: ExportType) => {
    if (type === 'id-card' || type === 'student-report') { openStudentDialog(); return; }
    if (type === 'batch-cards' || type === 'attendance-sheet') { openBatchDialog(); return; }
    if (type === 'result') { showToast('error', 'Please go to Exams page to download result sheet.'); return; }
    if (type === 'receipt') {
      const res = await api.getPayments({ per_page: 500 }).catch(() => null);
      const pmtData = arr(res?.data?.data ?? res?.data ?? []);
      setPayments(pmtData);
      setReceiptPaymentId(null);
      setReceiptDialogVisible(true);
      return;
    }
    showToast('error', 'Please select a student/batch first.');
  };

  const downloadReceipt = () => {
    if (!receiptPaymentId) { showToast('error', 'Select a payment record.'); return; }
    downloadFile(`/api/payments/${receiptPaymentId}/receipt`, `Receipt-${receiptPaymentId}.pdf`)
      .then(() => showToast('success', 'Receipt downloaded.'))
      .catch(() => showToast('error', 'Failed to download receipt.'));
    setReceiptDialogVisible(false);
  };

  const downloadStudentPdf = (path: string) => {
    if (!selectedStudentId) { showToast('error', 'Enter a student ID.'); return; }
    downloadFile(path.replace('{student}', String(selectedStudentId)), 'document.pdf');
    setStudentDialogVisible(false);
  };

  const downloadBatchPdf = (path: string) => {
    if (!selectedBatchId) { showToast('error', 'Select a batch.'); return; }
    downloadFile(path.replace('{batch}', String(selectedBatchId)), 'document.pdf');
    setBatchDialogVisible(false);
  };

  const downloadAttendanceSheet = () => {
    if (!selectedBatchId) { showToast('error', 'Select a batch.'); return; }
    const dateStr = batchDate ? batchDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
    downloadFile(`/api/attendance/sheet?batch_id=${selectedBatchId}&date=${dateStr}`, `Attendance-${selectedBatchId}-${dateStr}.pdf`);
    setBatchDialogVisible(false);
  };

  const exportCSV = () => {
    if (!reportData.length) return;
    const cols = getColumns();
    const header = cols.map(c => c.header).join(',');
    const rows = reportData.map(row => cols.map(col => `"${formatCell(col, row) ?? ''}"`).join(','));
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `${reportType}_report.csv`; a.click(); URL.revokeObjectURL(a.href);
    showToast('success', 'Report exported as CSV.');
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="mb-6"><h2 className="text-2xl font-bold text-gray-800">Reports & Exports</h2><p className="text-gray-500">Generate reports and download PDF exports</p></div>

      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4 text-slate-700 flex items-center gap-2"><i className="pi pi-file-pdf text-red-500"></i> Quick PDF Exports</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickExportCards.map((card) => (
            <div key={card.type}
              className="bg-white rounded-lg p-5 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md border border-slate-200 flex items-start gap-4"
              onClick={() => handleQuickExport(card.type)}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl flex-shrink-0 bg-gradient-to-br ${card.color}`}>
                <i className={`pi ${card.icon}`}></i>
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 text-sm">{card.title}</h4>
                <p className="text-slate-500 text-xs mt-0.5">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4 text-slate-700 flex items-center gap-2"><i className="pi pi-chart-bar text-blue-500"></i> Report Generator</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reportCards.map((card) => (
            <div key={card.type}
              className="bg-white rounded-lg p-5 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md border border-slate-200 flex items-start gap-4"
              onClick={() => openReport(card.type as ReportType)}>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl flex-shrink-0 bg-gradient-to-br ${card.color}`}>
                <i className={`pi ${card.icon}`}></i>
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 text-sm">{card.title}</h4>
                <p className="text-slate-500 text-xs mt-0.5">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog visible={dialogVisible} header={getTitle()} modal style={{ width: '95%' }} onHide={() => setDialogVisible(false)}>
        <div className="flex justify-between items-end pb-4 mb-4 border-b flex-wrap gap-3">
          <div className="flex gap-2 items-center flex-wrap">
            <Calendar value={dateRange[0]} onChange={(e) => setDateRange([e.value as Date, dateRange[1]])} dateFormat="yy-mm-dd" showIcon className="text-sm" />
            <span className="text-slate-500 text-sm">to</span>
            <Calendar value={dateRange[1]} onChange={(e) => setDateRange([dateRange[0], e.value as Date])} dateFormat="yy-mm-dd" showIcon className="text-sm" />
            <Button label="Generate" icon="pi pi-refresh" size="small" onClick={loadData} loading={loading} />
          </div>
          <div className="flex gap-2">
            <span className="text-sm text-slate-500 self-center">{reportData.length} records</span>
            <Button label="CSV" icon="pi pi-download" severity="secondary" text size="small" onClick={exportCSV} disabled={!reportData.length} />
          </div>
        </div>
        {loading ? <div className="text-center py-16"><i className="pi pi-spin pi-spinner text-4xl text-slate-400"></i></div>
          : reportData.length ? (
            <div className="overflow-x-auto">
              <DataTable value={reportData} stripedRows paginator rows={20} rowsPerPageOptions={[20, 50, 100]} tableStyle={{ minWidth: '40rem' }} emptyMessage="No data available.">
                {getColumns().map(col => <Column key={col.field} field={col.field} header={col.header} sortable />)}
              </DataTable>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400"><i className="pi pi-file text-5xl mb-4"></i><p>No data — click Generate</p></div>
          )}
      </Dialog>

      <Dialog visible={studentDialogVisible} header="Download PDF" modal style={{ width: '400px' }} onHide={() => setStudentDialogVisible(false)}>
        <div className="flex flex-col gap-4">
          <div>
            <label className="font-medium text-sm text-slate-700">Student ID *</label>
            <input type="number" className="w-full border rounded px-3 py-2 text-sm" value={selectedStudentId ?? ''} onChange={e => {
              const v = e.target.value;
              setSelectedStudentId(v ? (v === '0' ? 0 : Number(v)) : null);
            }} placeholder="Enter student database ID" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button label="Student ID Card" icon="pi pi-id-card" size="small" onClick={() => downloadStudentPdf('/api/students/{student}/id-card')} />
            <Button label="Academic Report" icon="pi pi-book" size="small" onClick={() => downloadStudentPdf('/api/students/{student}/report')} />
          </div>
        </div>
      </Dialog>

      <Dialog visible={receiptDialogVisible} header="Download Payment Receipt" modal style={{ width: '400px' }} onHide={() => setReceiptDialogVisible(false)}>
        <div className="flex flex-col gap-4">
          <div>
            <label className="font-medium text-sm text-slate-700">Select Payment *</label>
            <Dropdown
              value={receiptPaymentId}
              onChange={(e) => setReceiptPaymentId(e.value)}
              options={payments.map(p => ({ label: `${p.student?.name || 'Unknown'} — ${p.paid_amount} BDT — ${p.payment_date}`, value: p.id }))}
              placeholder="Choose payment record"
              className="w-full"
              filter
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button label="Cancel" text onClick={() => setReceiptDialogVisible(false)} />
            <Button label="Download Receipt" icon="pi pi-download" onClick={downloadReceipt} />
          </div>
        </div>
      </Dialog>

      <Dialog visible={batchDialogVisible} header="Download Batch PDF" modal style={{ width: '400px' }} onHide={() => setBatchDialogVisible(false)}>
        <div className="flex flex-col gap-4">
          <div>
            <label className="font-medium text-sm text-slate-700">Select Batch *</label>
            <Dropdown value={selectedBatchId} onChange={e => setSelectedBatchId(e.value)} options={batches} optionLabel="name" optionValue="id" placeholder="Choose batch" className="w-full" filter />
          </div>
          <div>
            <label className="font-medium text-sm text-slate-700">Date (for Attendance Sheet)</label>
            <Calendar value={batchDate} onChange={e => setBatchDate(e.value as Date)} dateFormat="yy-mm-dd" showIcon className="w-full" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button label="ID Cards" icon="pi pi-images" size="small" onClick={() => downloadBatchPdf('/api/batches/{batch}/id-cards')} />
            <Button label="Attendance Sheet" icon="pi pi-list" size="small" severity="warning" onClick={downloadAttendanceSheet} />
          </div>
        </div>
      </Dialog>
    </div>
  );
}