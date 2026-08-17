import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, DashboardStats, Settings } from '@coaching/types';

export const toast = {
  current: null as any,
  show: (opts: { severity: 'success' | 'error' | 'warn' | 'info', summary?: string; detail: string; life?: number }) => {
    toast.current?.show(opts);
  },
};

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      updateUser: (userData) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        })),
    }),
    {
      name: 'auth-storage',
    }
  )
);

interface AppState {
  sidebarOpen: boolean;
  notifications: Notification[];
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
}

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: true,
  notifications: [],
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  addNotification: (notification) =>
    set((state) => ({
      notifications: [
        ...state.notifications,
        { ...notification, id: Date.now().toString() },
      ],
    })),
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
}));

interface ThemeState {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      setTheme: (theme) => {
        set({ theme });
        document.documentElement.classList.toggle('dark', theme === 'dark');
      },
      toggleTheme: () => {
        const newTheme = get().theme === 'light' ? 'dark' : 'light';
        set({ theme: newTheme });
        document.documentElement.classList.toggle('dark', newTheme === 'dark');
      },
    }),
    { name: 'theme-storage' }
  )
);

interface DashboardState {
  stats: DashboardStats | null;
  loading: boolean;
  setStats: (stats: DashboardStats) => void;
  setLoading: (loading: boolean) => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  stats: null,
  loading: false,
  setStats: (stats) => set({ stats }),
  setLoading: (loading) => set({ loading }),
}));

interface SettingsState {
  settings: Settings | null;
  loading: boolean;
  setSettings: (settings: Settings) => void;
  setLoading: (loading: boolean) => void;
  updateSettings: (updates: Partial<Settings>) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  loading: false,
  setSettings: (settings) => set({ settings }),
  setLoading: (loading) => set({ loading }),
  updateSettings: (updates) =>
    set((state) => ({
      settings: state.settings ? { ...state.settings, ...updates } : null,
    })),
}));

interface FilterState {
  searchQuery: string;
  selectedBatch: number | null;
  selectedCourse: number | null;
  dateRange: [Date | null, Date | null];
  setSearchQuery: (query: string) => void;
  setSelectedBatch: (batchId: number | null) => void;
  setSelectedCourse: (courseId: number | null) => void;
  setDateRange: (range: [Date | null, Date | null]) => void;
  resetFilters: () => void;
}

const initialFilters = {
  searchQuery: '',
  selectedBatch: null,
  selectedCourse: null,
  dateRange: [null, null] as [Date | null, Date | null],
};

export const useFilterStore = create<FilterState>((set) => ({
  ...initialFilters,
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedBatch: (batchId) => set({ selectedBatch: batchId }),
  setSelectedCourse: (courseId) => set({ selectedCourse: courseId }),
  setDateRange: (range) => set({ dateRange: range }),
  resetFilters: () => set(initialFilters),
}));

interface OfflineState {
  isOnline: boolean;
  pendingActions: PendingAction[];
  setOnline: (online: boolean) => void;
  addPendingAction: (action: PendingAction) => void;
  removePendingAction: (id: string) => void;
  clearPendingActions: () => void;
}

interface PendingAction {
  id: string;
  type: 'create' | 'update' | 'delete';
  entity: string;
  data: any;
  timestamp: number;
}

export const useOfflineStore = create<OfflineState>((set) => ({
  isOnline: true,
  pendingActions: [],
  setOnline: (online) => set({ isOnline: online }),
  addPendingAction: (action) =>
    set((state) => ({ pendingActions: [...state.pendingActions, action] })),
  removePendingAction: (id) =>
    set((state) => ({
      pendingActions: state.pendingActions.filter((a) => a.id !== id),
    })),
  clearPendingActions: () => set({ pendingActions: [] }),
}));
