import { useState, useEffect } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Checkbox } from 'primereact/checkbox';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import api from '@coaching/shared';
import type { User, Role } from '@coaching/shared';

const roleColor: Record<string, string> = {
  admin: 'danger', manager: 'warning', staff: 'info', teacher: 'success', student: 'secondary',
};

export function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [allRoles, setAllRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [assignedRoleIds, setAssignedRoleIds] = useState<number[]>([]);
  const toastRef = { current: null as any };
  const showToast = (severity: 'success' | 'error', detail: string) =>
    toastRef.current?.show({ severity, detail, life: 4000 });

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  useEffect(() => { loadUsers(); loadRoles(); }, [search, roleFilter]);

  const arr = <T,>(v: T): T[] => Array.isArray(v) ? v : [];

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const res = await api.getUsers(params);
      setUsers(arr(res.data?.data ?? res.data));
    } catch { showToast('error', 'Failed to load users.'); setUsers([]); }
    finally { setLoading(false); }
  };

  const loadRoles = async () => {
    try {
      const res = await api.getRoles();
      setAllRoles(arr(res.data?.data ?? res.data));
    } catch { /* non-critical */ }
  };

  const openRoleDialog = async (user: User) => {
    setSelectedUser(user);
    const full = await api.getUser(user.id).catch(() => null);
    const roles: Role[] = full?.roles ?? user.roles ?? [];
    setAssignedRoleIds(roles.map((r: Role) => r.id));
    setDialogVisible(true);
  };

  const saveRoles = async () => {
    if (!selectedUser) return;
    setSaving(true);
    try {
      await api.updateUserRoles(selectedUser.id, assignedRoleIds);
      showToast('success', `Roles updated for ${selectedUser.name}.`);
      setDialogVisible(false); loadUsers();
    } catch (err: any) { showToast('error', err.response?.data?.message || 'Failed to update.'); }
    finally { setSaving(false); }
  };

  const toggleRole = (roleId: number) => {
    setAssignedRoleIds(prev =>
      prev.includes(roleId) ? prev.filter(id => id !== roleId) : [...prev, roleId]
    );
  };

  const rolesBody = (r: User) => (
    <div className="flex gap-1 flex-wrap">
      {(r.roles ?? []).length === 0 ? (
        <span className="text-gray-400 text-xs">No roles</span>
      ) : (
        (r.roles ?? []).map((role: Role) => (
          <Tag key={role.id} value={role.name} severity={roleColor[role.name.toLowerCase()] as any || 'secondary'} />
        ))
      )}
    </div>
  );

  const actionBody = (r: User) => (
    <Button label="Manage Roles" icon="pi pi-pencil" text size="small" onClick={() => openRoleDialog(r)} />
  );

  return (
    <div className="max-w-7xl mx-auto">
      <Toast ref={toastRef} />
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
          <p className="text-gray-500">Assign roles and manage user access</p>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex gap-3 mb-4 flex-wrap">
          <InputText value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email..." className="text-sm" />
          <Dropdown value={roleFilter} onChange={(e) => setRoleFilter(e.value)}
            options={[{ label: 'All Roles', value: '' }, ...allRoles.map(r => ({ label: r.name, value: r.name }))]}
            placeholder="Filter by role" className="text-sm" />
        </div>
        <DataTable value={users} loading={loading} paginator rows={10} stripedRows tableStyle={{ minWidth: '55rem' }} emptyMessage="No users found.">
          <Column field="id" header="ID" sortable style={{ width: '70px' }} />
          <Column field="name" header="Name" sortable />
          <Column field="email" header="Email" sortable />
          <Column field="phone" header="Phone" body={(r: User) => r.phone || '—'} />
          <Column header="Roles" body={rolesBody} style={{ width: '220px' }} />
          <Column header="Actions" body={actionBody} style={{ width: '160px' }} />
        </DataTable>
      </div>

      <Dialog visible={dialogVisible} header={`Manage Roles — ${selectedUser?.name}`} modal style={{ width: '480px' }} onHide={() => setDialogVisible(false)}>
        {selectedUser && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-gray-600">Select roles for <strong>{selectedUser.name}</strong>:</p>
            <div className="border rounded max-h-80 overflow-y-auto">
              {allRoles.length === 0 && <p className="p-4 text-gray-400 text-sm">No roles configured.</p>}
              {allRoles.map(role => (
                <div key={role.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 border-b last:border-0">
                  <Checkbox
                    checked={assignedRoleIds.includes(role.id)}
                    onChange={() => toggleRole(role.id)}
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm">{role.name}</div>
                    <div className="text-xs text-gray-500">
                      {role.description || role.name}
                    </div>
                  </div>
                  <Tag value={role.name} severity={roleColor[role.name.toLowerCase()] as any || 'secondary'} />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 mt-2">
              <Button label="Cancel" text onClick={() => setDialogVisible(false)} />
              <Button label="Save Roles" icon="pi pi-check" onClick={saveRoles} loading={saving} />
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}