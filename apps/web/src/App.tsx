import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore, usePermission } from '@coaching/shared';
import { lazy, Suspense } from 'react';

const lazyPage = (name: string) => lazy(() =>
  import(`./pages/${name}`).then(m => ({ default: (m as any)[name.replace(/_$/, '')] }))
);
const lazyPortal = (name: string) => lazy(() =>
  import(`./portal/${name}`).then(m => ({ default: (m as any)[name] }))
);

const Login = lazyPage('Login');
const Dashboard = lazyPage('Dashboard');
const Students = lazyPage('Students');
const Courses = lazyPage('Courses');
const Batches = lazyPage('Batches');
const Teachers = lazyPage('Teachers');
const Enrollments = lazyPage('Enrollments');
const Attendance = lazyPage('Attendance');
const Payments = lazyPage('Payments');
const Expenses = lazyPage('Expenses');
const Exams = lazyPage('Exams');
const Subjects = lazyPage('Subjects');
const StudyMaterials = lazyPage('StudyMaterials');
const Reports = lazyPage('Reports');
const Settings = lazyPage('Settings');
const Roles = lazyPage('Roles');
const Permissions = lazyPage('Permissions');
const Notices = lazyPage('Notices');
const Notifications = lazyPage('Notifications');
const AcademicCalendar_ = lazyPage('AcademicCalendar');
const TeacherAttendance_ = lazyPage('TeacherAttendance');
const TeacherLeaves = lazyPage('TeacherLeaves');
const StudentDocuments = lazyPage('StudentDocuments');
const Schedules = lazyPage('Schedules');
const Users = lazyPage('Users');
const AuditLogs = lazyPage('AuditLogs');

const PortalLogin = lazyPortal('PortalLogin');
const PortalDashboard = lazyPortal('PortalDashboard');
const PortalAttendance = lazyPortal('PortalAttendance');
const PortalPayments = lazyPortal('PortalPayments');
const PortalResults = lazyPortal('PortalResults');

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const can = usePermission();
  return can ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

function PageRoute({ component: Component }: { component: React.ComponentType }) {
  return <PrivateRoute><Component /></PrivateRoute>;
}

export default function App() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><i className="pi pi-spin pi-spinner text-3xl text-gray-400"></i></div>}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/portal/login" element={<PortalLogin />} />
        <Route path="/portal" element={<PortalDashboard />} />
        <Route path="/portal/attendance" element={<PortalAttendance />} />
        <Route path="/portal/payments" element={<PortalPayments />} />
        <Route path="/portal/results" element={<PortalResults />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        {[
          { path: '/dashboard', component: Dashboard },
          { path: '/students', component: Students },
          { path: '/courses', component: Courses },
          { path: '/subjects', component: Subjects },
          { path: '/batches', component: Batches },
          { path: '/teachers', component: Teachers },
          { path: '/enrollments', component: Enrollments },
          { path: '/attendance', component: Attendance },
          { path: '/payments', component: Payments },
          { path: '/expenses', component: Expenses },
          { path: '/exams', component: Exams },
          { path: '/study-materials', component: StudyMaterials },
          { path: '/reports', component: Reports },
          { path: '/notices', component: Notices },
          { path: '/notifications', component: Notifications },
          { path: '/calendar', component: AcademicCalendar_ },
          { path: '/teacher-attendance', component: TeacherAttendance_ },
          { path: '/teacher-leaves', component: TeacherLeaves },
          { path: '/student-documents', component: StudentDocuments },
          { path: '/schedules', component: Schedules },
        ].map(({ path, component }) => (
          <Route key={path} path={path} element={<PageRoute component={component} />} />
        ))}
        {[
          { path: '/users', component: Users },
          { path: '/audit-logs', component: AuditLogs },
          { path: '/roles', component: Roles },
          { path: '/permissions', component: Permissions },
          { path: '/settings', component: Settings },
        ].map(({ path, component }) => (
          <Route key={path} path={path} element={<AdminRoute><PageRoute component={component} /></AdminRoute>} />
        ))}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}