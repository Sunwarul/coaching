import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { useNavigate } from 'react-router-dom';
import api from '@coaching/shared';
import type { SystemNotification } from '@coaching/shared';

export function Notifications() {
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 3000 });
  const navigate = useNavigate();

  useEffect(() => { loadNotifications(); }, []);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const [nRes, cRes] = await Promise.all([
        api.getNotifications(),
        api.getUnreadNotificationCount(),
      ]);
      setNotifications(arr(nRes.data?.data ?? nRes.data));
      if (cRes.data?.count !== undefined) setUnreadCount(cRes.data.count);
    } catch { showToast('error', 'Failed to load notifications.'); setNotifications([]); }
    finally { setLoading(false); }
  };

  const markAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      showToast('success', 'All marked as read.');
      loadNotifications();
    } catch { showToast('error', 'Failed to mark as read.'); }
  };

  const markRead = async (id: number, link?: string) => {
    try { await api.markNotificationRead(id); }
    catch { /* non-critical */ }
    if (link) navigate(link);
    loadNotifications();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this notification?')) return;
    try { await api.deleteNotification(id); showToast('success', 'Deleted.'); loadNotifications(); }
    catch { showToast('error', 'Failed to delete.'); }
  };

  const typeIcon = (type: string) => {
    switch (type) {
      case 'success': return 'pi-check-circle text-green-500';
      case 'error': return 'pi-times-circle text-red-500';
      case 'warning': return 'pi-exclamation-triangle text-yellow-500';
      case 'attendance': return 'pi-clock text-blue-500';
      case 'payment': return 'pi-credit-card text-green-600';
      default: return 'pi-info-circle text-blue-500';
    }
  };

  const notificationBody = (r: SystemNotification) => (
    <div className={`flex items-start gap-3 py-1 ${r.is_read ? 'opacity-60' : ''}`}>
      <i className={`pi ${typeIcon(r.type)} text-lg mt-0.5`}></i>
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-medium ${r.is_read ? 'text-gray-500' : 'text-gray-800'}`}>{r.title}</div>
        <div className="text-xs text-gray-500 mt-0.5">{r.body}</div>
        <div className="text-xs text-gray-400 mt-1">
          {r.created_at ? new Date(r.created_at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' }) : ''}
        </div>
      </div>
      <div className="flex gap-1 flex-shrink-0">
        {!r.is_read && (
          <Button icon="pi pi-check" rounded text size="small" severity="success"
            onClick={() => markRead(r.id, r.link)} title="Mark read + go" />
        )}
        <Button icon="pi pi-times" rounded text size="small" severity="danger"
          onClick={() => handleDelete(r.id)} title="Delete" />
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div><h2 className="text-2xl font-bold text-gray-800">Notifications</h2>
          {unreadCount > 0 && <p className="text-gray-500">{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && <Button label="Mark all read" icon="pi pi-check-square" className="p-button-outlined" onClick={markAllRead} />}
      </div>
      <div className="bg-white rounded-lg shadow p-1">
        <DataTable value={notifications} loading={loading} stripedRows emptyMessage="No notifications.">
          <Column body={notificationBody} />
        </DataTable>
      </div>
    </div>
  );
}