import { useState } from 'react';
import { Bell, Search, Send, Shield, User } from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';
import { COLLEGE_GEOFENCE, SESSION_TIMINGS } from '../../services/attendanceEngine';

export function NotificationsPage() {
  const { currentUser, parentNotifications, resendParentNotification } = useAttendance();
  const [query, setQuery] = useState('');

  const isIncharge = currentUser?.role === 'incharge';
  const assignedClassId = isIncharge ? currentUser.profile.assignedClassId : undefined;

  const filtered = parentNotifications.filter((n) => {
    if (isIncharge && n.classId !== assignedClassId) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      n.studentName.toLowerCase().includes(q) ||
      n.rollNumber.toLowerCase().includes(q) ||
      n.parentName.toLowerCase().includes(q)
    );
  });

  return (
    <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-indigo-600" />
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Parent Absence Notification Center ({filtered.length})
            </h2>
            <p className="text-xs text-slate-500">
              Simulated parent SMS/alerts triggered automatically when a student is marked Absent (no external SMS API required).
            </p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student, parent, roll..."
            className="w-full h-10 rounded-lg border border-slate-200 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      <div className="divide-y divide-slate-200">
        {filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No parent notifications found.
          </p>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold text-slate-900">{n.parentName}</span>
                  <span className="font-mono text-xs text-slate-500">{n.parentPhone}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-xs text-indigo-700 font-medium">
                    Ward: {n.studentName} ({n.rollNumber})
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-500">
                  {n.date} · {n.session} Session · {n.classId} · {n.status}
                </p>
                <p className="text-sm text-slate-700">{n.message}</p>
              </div>

              <button
                type="button"
                onClick={() => resendParentNotification(n.id)}
                className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Send className="h-3.5 w-3.5 text-indigo-600" />
                <span>Resend Demo Alert</span>
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export function ProfileSettingsPage() {
  const {
    currentUser,
    systemDate,
    setSystemDate,
    isEditingAllowedToday,
    demoTimingOverride,
    setDemoTimingOverride,
  } = useAttendance();

  if (!currentUser) return null;

  const isStudent = currentUser.role === 'student';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Account Profile (No Passwords Exposed!) */}
      <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <User className="h-5 w-5 text-indigo-600" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Account Profile
          </h2>
        </div>

        <div className="divide-y divide-slate-100 text-sm">
          <div className="py-3 flex justify-between gap-4">
            <span className="text-slate-500">Full Name</span>
            <span className="font-medium text-slate-900">{currentUser.profile.name}</span>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <span className="text-slate-500">Role</span>
            <span className="font-medium text-indigo-700 capitalize">
              {currentUser.role === 'incharge'
                ? 'Class Incharge'
                : currentUser.role === 'hod'
                  ? 'Head of Department (HOD)'
                  : 'Student'}
            </span>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <span className="text-slate-500">Email</span>
            <span className="font-mono text-xs text-slate-900">{currentUser.profile.email}</span>
          </div>
          {isStudent ? (
            <>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-slate-500">Roll Number</span>
                <span className="font-mono font-semibold text-slate-900">
                  {currentUser.profile.rollNumber}
                </span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-slate-500">Class & Semester</span>
                <span className="text-slate-900">
                  {currentUser.profile.classId} · Sem {currentUser.profile.semester}
                </span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-slate-500">Parent Contact</span>
                <span className="font-mono text-xs text-slate-900">
                  {currentUser.profile.parentName} ({currentUser.profile.parentPhone})
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-slate-500">Faculty Code</span>
                <span className="font-mono font-semibold text-slate-900">
                  {currentUser.profile.facultyCode}
                </span>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <span className="text-slate-500">Department</span>
                <span className="text-slate-900">{currentUser.profile.department}</span>
              </div>
              {currentUser.profile.assignedClassId && (
                <div className="py-3 flex justify-between gap-4">
                  <span className="text-slate-500">Assigned Class</span>
                  <span className="font-mono font-semibold text-indigo-700">
                    {currentUser.profile.assignedClassId}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* College Policy & Prototype Simulation Controls */}
      <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Shield className="h-5 w-5 text-indigo-600" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            College Policy & Demo Controls
          </h2>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div>
            <label htmlFor="settings-demo-date" className="block text-xs font-semibold text-slate-800 mb-1">
              Demo System Calendar Date (Tests Last-Two-Days Rule)
            </label>
            <input
              id="settings-demo-date"
              type="date"
              value={systemDate}
              onChange={(e) => setSystemDate(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-mono"
            />
            <p className="text-xs text-slate-600 mt-1.5">
              Edit Window Status:{' '}
              <span className={isEditingAllowedToday.allowed ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-700'}>
                {isEditingAllowedToday.allowed
                  ? `Unlocked (${isEditingAllowedToday.windowLabel})`
                  : `Locked — opens ${isEditingAllowedToday.windowLabel}`}
              </span>
            </p>
          </div>

          <label className="flex items-start gap-2.5 pt-2 border-t border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={demoTimingOverride}
              onChange={(e) => setDemoTimingOverride(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            <span className="text-xs text-slate-700 leading-relaxed">
              <strong>Allow QR scanning outside strict session clock hours</strong> (useful for
              testing Morning/Afternoon QR sessions at any time of day).
            </span>
          </label>
        </div>

        <div className="space-y-2 text-xs text-slate-600">
          <p className="font-semibold text-slate-900">Configured College Rules</p>
          <p>· Morning Session: {SESSION_TIMINGS.Morning.display}</p>
          <p>· Afternoon Session: {SESSION_TIMINGS.Afternoon.display}</p>
          <p>
            · Campus Geofence: {COLLEGE_GEOFENCE.latitude}° N, {COLLEGE_GEOFENCE.longitude}° E (
            {COLLEGE_GEOFENCE.radiusMeters}m radius)
          </p>
          <p>· Formula: (Present Sessions / Conducted Sessions) × 100, excluding Holidays, Cancelled Sessions & Approved Leaves.</p>
          <p>· Architecture: Temporary in-memory Context store prepared for future server authentication, signed QR tokens, and persistent database storage.</p>
        </div>
      </section>
    </div>
  );
}
