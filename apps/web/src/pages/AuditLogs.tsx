import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { AuditLog } from '@coaching/shared';

const actionSeverity: Record<string, string> = { created: 'success', updated: 'warning', deleted: 'danger' };
const actionLabel: Record<string, string> = { created: 'Create', updated: 'Update', deleted: 'Delete' };

const modelOptions = [
  { label: 'All Models', value: '' },
  { label: 'Student', value: 'App\\Models\\Student' },
  { label: 'Payment', value: 'App\\Models\\Payment' },
  { label: 'Enrollment', value: 'App\\Models\\Enrollment' },
  { label: 'Attendance', value: 'App\\Models\\Attendance' },
  { label: 'Expense', value: 'App\\Models\\Expense' },
  { label: 'Teacher', value: 'App\\Models\\Teacher' },
  { label: 'Notice', value: 'App\\Models\\Notice' },
  { label: 'Schedule', value: 'App\\Models\\Schedule' },
];

export function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [filterAction, setFilterAction] = useState('');
  const [filterModel, setFilterModel] = useState('');
  const [filterDate, setFilterDate] = useState<Date | null>(null);

  useEffect(() => { loadLogs(); }, [filterAction, filterModel, filterDate]);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadLogs = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filterAction) params.action = filterAction;
      if (filterModel) params.auditable_type = filterModel;
      if (filterDate) params.date = (filterDate as Date).toISOString().split('T')[0];
      const res = await api.getAuditLogs(params);
      setLogs(arr(res.data?.data ?? res.data ?? []));
    } catch { showToast('error', 'Failed to load audit logs.'); setLogs([]); }
    finally { setLoading(false); }
  };

  const handleExport = () => {
    const params: any = {};
    if (filterAction) params.action = filterAction;
    if (filterModel) params.auditable_type = filterModel;
    api.exportAuditLogs(params);
    showToast('success', 'Audit log CSV exporting…');
  };

  const openDetail = (log: AuditLog) => { setSelectedLog(log); setDetailVisible(true); };

  const actionBody = (r: AuditLog) => (
    <Tag value={actionLabel[r.action] || r.action} severity={actionSeverity[r.action] as any} />
  );

  const modelBody = (r: AuditLog) => (
    <span className="text-sm font-mono text-gray-700">{r.auditable_type?.split('\\').pop() || '—'}</span>
  );

  const userBody = (r: AuditLog) => (
    <span>{r.user?.name || (r.user_type ? r.user_type.split('\\').pop() : 'System')}</span>
  );

  const timeBody = (r: AuditLog) => (
    <span className="text-xs text-gray-500">
      {new Date(r.created_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}
    </span>
  );

  const changesBody = (r: AuditLog) => {
    const oldCount = r.old_values ? Object.keys(r.old_values).length : 0;
    const newCount = r.new_values ? Object.keys(r.new_values).length : 0;
    return (
      <div className="flex gap-2">
        {oldCount > 0 && <Tag value={`${oldCount} old`} severity="info" className="text-xs" />}
        {newCount > 0 && <Tag value={`${newCount} new`} severity="success" className="text-xs" />}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <div><h2 className="text-2xl font-bold text-gray-800">Audit Logs</h2><p className="text-gray-500">Track all data changes with user and timestamp</p></div>
        <Button label="Export CSV" icon="pi pi-download" severity="secondary" onClick={handleExport} />
      </div>
      <div className="flex gap-3 mb-4 flex-wrap">
        <Dropdown value={filterAction} onChange={(e) => setFilterAction(e.value)}
          options={[{ label: 'All Actions', value: '' }, { label: 'Created', value: 'created' }, { label: 'Updated', value: 'updated' }, { label: 'Deleted', value: 'deleted' }]}
          placeholder="Action" className="text-sm" />
        <Dropdown value={filterModel} onChange={(e) => setFilterModel(e.value)} options={modelOptions}
          placeholder="Model" className="text-sm" />
        <Calendar value={filterDate} onChange={(e) => setFilterDate(e.value as Date)} dateFormat="yy-mm-dd"
          showIcon placeholder="Filter by date" className="text-sm" />
        {(filterAction || filterModel || filterDate) && (
          <Button icon="pi pi-times" text size="small" onClick={() => { setFilterAction(''); setFilterModel(''); setFilterDate(null); }} />
        )}
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <DataTable value={logs} loading={loading} paginator rows={20} rowsPerPageOptions={[20, 50, 100]} stripedRows tableStyle={{ minWidth: '60rem' }} emptyMessage="No audit logs found." onRowClick={(e) => openDetail(e.data as AuditLog)}>
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column header="Time" body={timeBody} style={{ width: '150px' }} />
          <Column header="User" body={userBody} style={{ width: '140px' }} />
          <Column header="Action" body={actionBody} style={{ width: '100px' }} />
          <Column header="Model" body={modelBody} />
          <Column field="auditable_id" header="Record ID" style={{ width: '100px' }} />
          <Column header="Changes" body={changesBody} style={{ width: '130px' }} />
          <Column field="ip_address" header="IP" style={{ width: '120px' }} body={(r: AuditLog) => r.ip_address || '—'} />
        </DataTable>
      </div>

      <Dialog visible={detailVisible} header={`Audit Log #${selectedLog?.id}`} modal style={{ width: '700px' }} onHide={() => setDetailVisible(false)}>
        {selectedLog && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="font-medium text-gray-500">Action</span><div><Tag value={actionLabel[selectedLog.action]} severity={actionSeverity[selectedLog.action] as any} /></div></div>
              <div><span className="font-medium text-gray-500">User</span><div>{selectedLog.user?.name || 'System'}</div></div>
              <div><span className="font-medium text-gray-500">Model</span><div className="font-mono text-xs">{selectedLog.auditable_type}</div></div>
              <div><span className="font-medium text-gray-500">Record ID</span><div>{selectedLog.auditable_id}</div></div>
              <div><span className="font-medium text-gray-500">IP Address</span><div>{selectedLog.ip_address || '—'}</div></div>
              <div><span className="font-medium text-gray-500">Timestamp</span><div>{new Date(selectedLog.created_at).toLocaleString('en-GB')}</div></div>
            </div>
            {selectedLog.user_agent && (
              <div><span className="font-medium text-gray-500 text-sm">User Agent</span><div className="text-xs text-gray-400 mt-1 font-mono break-all">{selectedLog.user_agent}</div></div>
            )}
            {(selectedLog.old_values || selectedLog.new_values) && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-medium text-sm text-gray-500 mb-2">Old Values</div>
                  {selectedLog.old_values ? (
                    <pre className="bg-gray-50 border rounded p-2 text-xs max-h-60 overflow-auto">
                      {JSON.stringify(selectedLog.old_values, null, 2)}
                    </pre>
                  ) : <span className="text-gray-400 text-xs">None</span>}
                </div>
                <div>
                  <div className="font-medium text-sm text-gray-500 mb-2">New Values</div>
                  {selectedLog.new_values ? (
                    <pre className="bg-gray-50 border rounded p-2 text-xs max-h-60 overflow-auto">
                      {JSON.stringify(selectedLog.new_values, null, 2)}
                    </pre>
                  ) : <span className="text-gray-400 text-xs">None</span>}
                </div>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}