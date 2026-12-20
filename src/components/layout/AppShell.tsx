import React, { useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  FileEdit,
  FileSpreadsheet,
  GraduationCap,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  ScanLine,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';
import { PageId, UserRole } from '../../types/attendance';

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  student: [
    { id: 'student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'student-qr', label: 'Scan QR Attendance', icon: ScanLine },
    { id: 'student-history', label: 'Attendance History', icon: History },
    { id: 'student-leaves', label: 'Leave Requests', icon: CalendarCheck },
    { id: 'college-calendar', label: 'College Calendar', icon: Calendar },
    { id: 'profile-settings', label: 'Profile & Settings', icon: Settings },
  ],
  incharge: [
    { id: 'incharge-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'qr-generator', label: 'QR Code Generator', icon: QrCode },
    { id: 'attendance-management', label: 'Attendance Mark & Edit', icon: ClipboardCheck },
    { id: 'student-management', label: 'Student Master Data', icon: Users },
    { id: 'attendance-correction', label: 'Correction Requests', icon: FileEdit },
    { id: 'leave-management', label: 'Leave Requests', icon: CalendarCheck },
    { id: 'class-reports', label: 'Class Reports', icon: FileSpreadsheet },
    { id: 'college-calendar', label: 'College Calendar', icon: Calendar },
    { id: 'notifications', label: 'Parent Notifications', icon: Bell },
    { id: 'profile-settings', label: 'Profile & Settings', icon: Settings },
  ],
  hod: [
    { id: 'hod-dashboard', label: 'HOD Dashboard', icon: LayoutDashboard },
    { id: 'department-management', label: 'Department Classes', icon: Building2 },
    { id: 'incharge-management', label: 'Class Incharges', icon: UserCheck },
    { id: 'student-management', label: 'Student Master Data', icon: Users },
    { id: 'correction-approval', label: 'Correction Approvals', icon: ShieldCheck },
    { id: 'audit-logs', label: 'Audit Logs', icon: ClipboardList },
    { id: 'leave-management', label: 'Leave Monitoring', icon: CalendarCheck },
    { id: 'college-calendar', label: 'College Calendar', icon: Calendar },
    { id: 'notifications', label: 'Parent Notifications', icon: Bell },
    { id: 'reports-analytics', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'profile-settings', label: 'Profile & Settings', icon: Settings },
  ],
};

const PAGE_LABELS: Record<PageId, string> = {
  login: 'Login',
  register: 'Registration',
  'student-dashboard': 'Student Dashboard',
  'student-history': 'Attendance History',
  'student-qr': 'QR Attendance Scanner',
  'student-leaves': 'My Leave Requests',
  'incharge-dashboard': 'Class Incharge Dashboard',
  'student-management': 'Student Master Data',
  'qr-generator': 'QR Code Generator',
  'attendance-management': 'Attendance Management',
  'attendance-correction': 'Attendance Correction',
  'class-reports': 'Class Reports',
  'hod-dashboard': 'HOD Department Dashboard',
  'department-management': 'Department Management',
  'incharge-management': 'Class Incharge Management',
  'correction-approval': 'Correction Approvals',
  'audit-logs': 'Audit Logs',
  'college-calendar': 'College Calendar',
  'leave-management': 'Leave Management',
  notifications: 'Parent Notification Center',
  'reports-analytics': 'Reports & Analytics',
  'profile-settings': 'Profile & Settings',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    currentPage,
    navigate,
    logout,
    systemDate,
    setSystemDate,
    isEditingAllowedToday,
    toast,
    clearToast,
  } = useAttendance();

  const [mobileOpen, setMobileOpen] = useState(false);

  if (!currentUser) return <>{children}</>;

  const navItems = NAV_BY_ROLE[currentUser.role];
  const userName = currentUser.profile.name;
  const roleLabel =
    currentUser.role === 'student'
      ? `${currentUser.profile.rollNumber} · ${currentUser.profile.classId}`
      : currentUser.role === 'incharge'
        ? `Class Incharge · ${currentUser.profile.assignedClassId}`
        : `HOD · ${currentUser.profile.department}`;

  const sidebarMarkup = (
    <div className="flex h-full w-64 flex-col justify-between bg-slate-950 text-slate-200 border-r border-slate-800">
      <div className="flex-1 overflow-y-auto">
        {/* Brand */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-white truncate">
                Smart Attendance
              </p>
              <p className="text-[11px] text-slate-400 truncate">Northbridge CSE</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <nav aria-label="Role navigation" className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(item.id);
                  setMobileOpen(false);
                }}
                aria-current={active ? 'page' : undefined}
                className={`w-full min-h-[40px] flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Signed-in identity + logout */}
      <div className="p-4 border-t border-slate-800 space-y-3 bg-slate-950">
        <div className="space-y-0.5">
          <p className="text-sm font-medium text-white truncate">{userName}</p>
          <p className="text-xs text-indigo-300 font-mono truncate">{roleLabel}</p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full h-9 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarMarkup}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-50 h-full w-64 shadow-2xl">{sidebarMarkup}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 whitespace-nowrap">SSAMS</span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
                {PAGE_LABELS[currentPage]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* System Date Simulator for testing month-end editing rule */}
            <div className="hidden md:flex items-center gap-2">
              <label htmlFor="demo-system-date" className="text-xs text-slate-500 whitespace-nowrap">
                Demo Date:
              </label>
              <select
                id="demo-system-date"
                value={systemDate}
                onChange={(e) => setSystemDate(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-mono text-slate-800 focus:outline-none focus:border-indigo-600"
              >
                <option value="2026-12-16">2026-12-16 (Locked)</option>
                <option value="2026-12-30">2026-12-30 (Last 2 Days)</option>
                <option value="2026-12-31">2026-12-31 (Last 2 Days)</option>
                <option value="2024-02-29">2024-02-29 (Leap Year Feb)</option>
                <option value="2026-02-27">2026-02-27 (Regular Feb)</option>
              </select>
            </div>

            <span
              className={`hidden sm:inline-flex items-center text-xs font-medium whitespace-nowrap ${
                isEditingAllowedToday.allowed ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              {isEditingAllowedToday.allowed ? 'Edit Window Open' : 'Edit Locked'}
            </span>

            <button
              type="button"
              onClick={() => navigate('profile-settings')}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Settings
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
                toast.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : toast.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-800'
                    : 'border-indigo-200 bg-indigo-50 text-indigo-800'
              }`}
            >
              <div className="flex items-center gap-2">
                {toast.type === 'error' ? (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                )}
                <span>{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={clearToast}
                aria-label="Dismiss notification"
                className="p-1 rounded hover:bg-black/5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
