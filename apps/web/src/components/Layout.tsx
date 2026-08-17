import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Toast } from 'primereact/toast';
import { Menu } from 'primereact/menu';
import { Button } from 'primereact/button';
import { useAuthStore, useThemeStore, useOfflineStore, api } from '@coaching/shared';
import type { Menu as MenuType } from 'primereact/menu';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { label: 'Dashboard', icon: 'pi pi-home', route: '/dashboard' },
  { label: 'Students', icon: 'pi pi-users', route: '/students' },
  { label: 'Courses', icon: 'pi pi-book', route: '/courses' },
  { label: 'Subjects', icon: 'pi pi-list', route: '/subjects' },
  { label: 'Batches', icon: 'pi pi-th-large', route: '/batches' },
  { label: 'Teachers', icon: 'pi pi-id-card', route: '/teachers' },
  { label: 'Enrollments', icon: 'pi pi-user-plus', route: '/enrollments' },
  { label: 'Attendance', icon: 'pi pi-clock', route: '/attendance' },
  { label: 'Teacher Attendance', icon: 'pi pi-user-edit', route: '/teacher-attendance' },
  { label: 'Teacher Leaves', icon: 'pi pi-calendar-times', route: '/teacher-leaves' },
  { label: 'Class Schedule', icon: 'pi pi-table', route: '/schedules' },
  { label: 'Student Docs', icon: 'pi pi-file', route: '/student-documents' },
  { label: 'Payments', icon: 'pi pi-credit-card', route: '/payments' },
  { label: 'Expenses', icon: 'pi pi-wallet', route: '/expenses' },
  { label: 'Exams', icon: 'pi pi-file-edit', route: '/exams' },
  { label: 'Notices', icon: 'pi pi-megaphone', route: '/notices' },
  { label: 'Academic Calendar', icon: 'pi pi-calendar', route: '/calendar' },
  { label: 'Study Materials', icon: 'pi pi-folder', route: '/study-materials' },
  { label: 'Reports', icon: 'pi pi-chart-bar', route: '/reports' },
  { label: 'Roles', icon: 'pi pi-shield', route: '/roles' },
  { label: 'Users', icon: 'pi pi-users', route: '/users' },
  { label: 'Audit Logs', icon: 'pi pi-history', route: '/audit-logs' },
  { label: 'Settings', icon: 'pi pi-cog', route: '/settings' },
  { label: 'Permissions', icon: 'pi pi-lock', route: '/permissions' },
];

export function Layout({ children }: LayoutProps) {
  const [user, setUser] = useState<{ name?: string } | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const menuRef = useRef<MenuType>(null);
  const toastRef = useRef<Toast>(null);
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const isOnline = useOfflineStore((state) => state.isOnline);
  const pendingCount = useOfflineStore((state) => state.pendingActions).length;

  useEffect(() => {
    const storedUser = useAuthStore.getState().user;
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  useEffect(() => {
    if (!isOnline) return;
    api.getUnreadNotificationCount().then(res => {
      if (res.data?.count !== undefined) setUnreadCount(res.data.count);
    }).catch(() => {});
  }, [isOnline]);

  useEffect(() => {
    const handler = () => {
      api.getUnreadNotificationCount().then(res => {
        if (res.data?.count !== undefined) setUnreadCount(res.data.count);
      }).catch(() => {});
    };
    window.addEventListener('coaching-queue-synced', handler);
    return () => window.removeEventListener('coaching-queue-synced', handler);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const handleSync = () => {
      api.syncOfflineQueue();
    };
    window.addEventListener('coaching-sync', handleSync);
    const syncListener = () => api.syncOfflineQueue();
    window.addEventListener('coaching-queue-synced', syncListener);
    return () => {
      window.removeEventListener('coaching-sync', handleSync);
      window.removeEventListener('coaching-queue-synced', syncListener);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      label: user?.name || 'User',
      items: [
        { label: 'Settings', icon: 'pi pi-cog', command: () => navigate('/settings') },
        { separator: true },
        { label: 'Logout', icon: 'pi pi-sign-out', command: handleLogout },
      ],
    },
  ];

  const isAuthPage = typeof window !== 'undefined' && window.location.pathname === '/login';

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {!isOnline && (
              <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1">
                <i className="pi pi-wifi-off text-xs"></i> Offline
                {pendingCount > 0 && <span>({pendingCount} queued)</span>}
              </span>
            )}
            <i className="pi pi-book text-2xl text-blue-600"></i>
            <span className="text-xl font-bold text-gray-800">Coaching Center</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              icon={theme === 'light' ? 'pi pi-moon' : 'pi pi-sun'}
              className="p-button-text relative"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            />
            <Button
              icon="pi pi-bell"
              className="p-button-text relative"
              onClick={() => navigate('/notifications')}
              title="Notifications"
              badge={unreadCount > 0 ? String(unreadCount) : undefined}
            />
            <Button
              label={user?.name || 'User'}
              icon="pi pi-user"
              className="p-button-text"
              onClick={(event) => menuRef.current?.toggle(event)}
            />
            <Menu model={userMenuItems} popup ref={menuRef} />
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-56 bg-white border-r border-gray-200 min-h-screen p-3">
          <nav>
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.route}>
                  <NavLink
                    to={item.route}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`
                    }
                  >
                    <i className={`${item.icon} w-5`}></i>
                    <span className="text-sm font-medium">{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
