import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { AccessDeniedView } from './components/common/StatusUI';
import {
  AuditLogsPage,
  CorrectionApprovalPage,
  DepartmentManagementPage,
  HodDashboardPage,
  InchargeManagementPage,
} from './components/hod/HodPages';
import {
  AttendanceCorrectionPage,
  AttendanceManagementPage,
  InchargeDashboardPage,
  QRGeneratorPage,
} from './components/incharge/InchargePages';
import { AppShell } from './components/layout/AppShell';
import {
  CollegeCalendarPage,
  LeaveManagementPage,
} from './components/shared/CalendarAndLeavePages';
import {
  NotificationsPage,
  ProfileSettingsPage,
} from './components/shared/NotificationsAndSettingsPages';
import { ReportsAnalyticsPage } from './components/shared/ReportsAnalyticsPage';
import { StudentMasterDataPage } from './components/shared/StudentMasterDataPage';
import {
  StudentDashboardPage,
  StudentHistoryPage,
  StudentLeaveRequestsPage,
  StudentQRScannerPage,
} from './components/student/StudentPages';
import {
  AttendanceProvider,
  isPageAllowedForRole,
  useAttendance,
} from './context/AttendanceContext';

function AppRouter() {
  const { currentUser, currentPage, navigate } = useAttendance();

  if (!currentUser) {
    return currentPage === 'register' ? <RegisterPage /> : <LoginPage />;
  }

  const defaultHome =
    currentUser.role === 'student'
      ? 'student-dashboard'
      : currentUser.role === 'incharge'
        ? 'incharge-dashboard'
        : 'hod-dashboard';

  if (!isPageAllowedForRole(currentPage, currentUser.role)) {
    return (
      <AppShell>
        <AccessDeniedView onBack={() => navigate(defaultHome)} />
      </AppShell>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'student-dashboard':
        return <StudentDashboardPage />;
      case 'student-history':
        return <StudentHistoryPage />;
      case 'student-qr':
        return <StudentQRScannerPage />;
      case 'student-leaves':
        return <StudentLeaveRequestsPage />;

      case 'incharge-dashboard':
        return <InchargeDashboardPage />;
      case 'qr-generator':
        return <QRGeneratorPage />;
      case 'attendance-management':
        return <AttendanceManagementPage />;
      case 'attendance-correction':
        return <AttendanceCorrectionPage />;
      case 'class-reports':
        return <ReportsAnalyticsPage />;

      case 'hod-dashboard':
        return <HodDashboardPage />;
      case 'department-management':
        return <DepartmentManagementPage />;
      case 'incharge-management':
        return <InchargeManagementPage />;
      case 'correction-approval':
        return <CorrectionApprovalPage />;
      case 'audit-logs':
        return <AuditLogsPage />;
      case 'reports-analytics':
        return <ReportsAnalyticsPage />;

      case 'student-management':
        return <StudentMasterDataPage />;
      case 'college-calendar':
        return <CollegeCalendarPage />;
      case 'leave-management':
        return <LeaveManagementPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'profile-settings':
        return <ProfileSettingsPage />;

      default:
        return <AccessDeniedView onBack={() => navigate(defaultHome)} />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
}

export default function App() {
  return (
    <AttendanceProvider>
      <AppRouter />
    </AttendanceProvider>
  );
}
