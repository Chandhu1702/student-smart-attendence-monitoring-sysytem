import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileEdit,
  Lock,
  QrCode,
  RefreshCw,
  Search,
  Users,
  XCircle,
} from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';
import {
  calculateAttendanceStats,
  formatPercent,
  resolveEffectiveStatus,
  SESSION_TIMINGS,
} from '../../services/attendanceEngine';
import { AttendanceStatus, SessionType } from '../../types/attendance';
import { AttendanceStatusDisplay, ConfirmDialog, StatCard } from '../common/StatusUI';

function useAssignedClassContext() {
  const { currentUser, classes, students, attendanceRecords, calendarEvents, systemDate } =
    useAttendance();
  const assignedClassId =
    currentUser?.role === 'incharge' ? currentUser.profile.assignedClassId : undefined;

  return useMemo(() => {
    const classInfo = classes.find((c) => c.id === assignedClassId);
    const classStudents = students.filter((s) => s.classId === assignedClassId);
    const classRecords = attendanceRecords.filter((r) => r.classId === assignedClassId);

    const todayMorning = classRecords.filter(
      (r) => r.date === systemDate && r.session === 'Morning'
    );
    const todayAfternoon = classRecords.filter(
      (r) => r.date === systemDate && r.session === 'Afternoon'
    );
    const overallStats = calculateAttendanceStats(classRecords, calendarEvents);
    const morningStats = calculateAttendanceStats(
      classRecords.filter((r) => r.session === 'Morning'),
      calendarEvents
    );
    const afternoonStats = calculateAttendanceStats(
      classRecords.filter((r) => r.session === 'Afternoon'),
      calendarEvents
    );

    const todayPresent = [...todayMorning, ...todayAfternoon].filter(
      (r) => r.status === 'Present'
    ).length;
    const todayAbsent = [...todayMorning, ...todayAfternoon].filter(
      (r) => r.status === 'Absent'
    ).length;

    const below75 = classStudents
      .map((st) => ({
        student: st,
        stats: calculateAttendanceStats(
          classRecords.filter((r) => r.studentId === st.id),
          calendarEvents
        ),
      }))
      .filter((item) => item.stats.percentage < 75);

    return {
      assignedClassId,
      classInfo,
      classStudents,
      classRecords,
      overallStats,
      morningStats,
      afternoonStats,
      todayPresent,
      todayAbsent,
      below75,
    };
  }, [assignedClassId, classes, students, attendanceRecords, calendarEvents, systemDate]);
}

export function InchargeDashboardPage() {
  const ctx = useAssignedClassContext();
  const { navigate, systemDate, isEditingAllowedToday } = useAttendance();

  if (!ctx.classInfo) return null;

  const recentMarked = ctx.classRecords
    .filter((r) => r.date === systemDate && r.status !== 'Not Marked')
    .slice(0, 8)
    .map((r) => ({
      record: r,
      student: ctx.classStudents.find((s) => s.id === r.studentId),
    }));

  return (
    <div className="space-y-6">
      {/* Assigned Class Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono font-medium text-indigo-700">
            Assigned Class · {ctx.classInfo.id}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
            {ctx.classInfo.name}
          </h2>
          <p className="text-sm text-slate-600">
            Semester {ctx.classInfo.semester} · {ctx.classInfo.room} · Date: {systemDate}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('qr-generator')}
            className="h-10 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <QrCode className="h-4 w-4" />
            <span>Generate Session QR</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('attendance-management')}
            className="h-10 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <span>Open Attendance Sheet</span>
          </button>
        </div>
      </section>

      {!isEditingAllowedToday.allowed && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-center gap-2.5 text-sm text-amber-900">
          <Lock className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Attendance editing is allowed only during the last two days of the month (
            {isEditingAllowedToday.windowLabel}). Submit a correction request for urgent changes.
          </span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Assigned Students"
          value={ctx.classStudents.length}
          subtext={`${ctx.classInfo.id} active roster`}
          icon={Users}
          accent="navy"
        />
        <StatCard
          label="Overall Class Attendance"
          value={formatPercent(ctx.overallStats.percentage)}
          subtext={`${ctx.overallStats.presentSessions}/${ctx.overallStats.conductedSessions} sessions`}
          icon={CheckCircle2}
          accent="indigo"
        />
        <StatCard
          label="Today Marked Present / Absent"
          value={`${ctx.todayPresent} / ${ctx.todayAbsent}`}
          subtext={`Morning & Afternoon on ${systemDate}`}
          icon={Clock}
          accent="emerald"
        />
        <StatCard
          label="Students Below 75%"
          value={ctx.below75.length}
          subtext="Require parent notification / counseling"
          icon={AlertTriangle}
          accent="red"
        />
      </div>

      {/* Morning vs Afternoon */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard
          label="Morning Session Attendance"
          value={formatPercent(ctx.morningStats.percentage)}
          subtext={SESSION_TIMINGS.Morning.display}
          icon={Clock}
          accent="indigo"
        />
        <StatCard
          label="Afternoon Session Attendance"
          value={formatPercent(ctx.afternoonStats.percentage)}
          subtext={SESSION_TIMINGS.Afternoon.display}
          icon={Clock}
          accent="blue"
        />
      </div>

      {/* Lower Two-Column Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Students Below 75% */}
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Students Below 75% ({ctx.below75.length})
            </h3>
            <button
              type="button"
              onClick={() => navigate('student-management')}
              className="text-xs font-medium text-indigo-700 hover:underline"
            >
              View Master Table
            </button>
          </div>
          {ctx.below75.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">All students in this class are above 75.00%.</p>
          ) : (
            <div className="divide-y divide-slate-200">
              {ctx.below75.map(({ student, stats }) => (
                <div key={student.id} className="px-5 py-3.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{student.name}</p>
                    <p className="text-xs font-mono text-slate-500">
                      {student.rollNumber} · Parent: {student.parentPhone}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-red-700 tabular-nums">
                    {formatPercent(stats.percentage)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recently Marked Attendance */}
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Recently Marked Today ({systemDate})
            </h3>
            <button
              type="button"
              onClick={() => navigate('attendance-management')}
              className="text-xs font-medium text-indigo-700 hover:underline"
            >
              Manage Roster
            </button>
          </div>
          <div className="divide-y divide-slate-200">
            {recentMarked.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No sessions marked yet today.</p>
            ) : (
              recentMarked.map(({ record, student }) => (
                <div key={record.id} className="px-5 py-3 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{student?.name}</p>
                    <p className="text-xs text-slate-500 font-mono">
                      {student?.rollNumber} · {record.session} · {record.method ?? 'Manual'}
                    </p>
                  </div>
                  <AttendanceStatusDisplay status={record.status} />
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export function QRGeneratorPage() {
  const ctx = useAssignedClassContext();
  const { qrSessions, generateQRSession, systemDate, demoTimingOverride } = useAttendance();
  const [session, setSession] = useState<SessionType>('Morning');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  const activeToken = useMemo(() => {
    return qrSessions.find(
      (q) =>
        q.classId === ctx.assignedClassId &&
        q.session === session &&
        q.date === systemDate &&
        !q.isRevoked
    );
  }, [qrSessions, ctx.assignedClassId, session, systemDate]);

  useEffect(() => {
    if (!activeToken) {
      setQrDataUrl('');
      setSecondsLeft(0);
      return;
    }

    QRCode.toDataURL(activeToken.token, {
      width: 240,
      margin: 2,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));

    const updateCountdown = () => {
      const diff = Math.max(0, Math.ceil((activeToken.expiresAtMs - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [activeToken]);

  if (!ctx.classInfo) return null;

  const isExpired = activeToken ? secondsLeft <= 0 : false;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const handleGenerate = () => {
    generateQRSession(ctx.classInfo!.id, session);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Dynamic 5-Minute QR Code Generator
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Class: {ctx.classInfo.id} · {ctx.classInfo.name} · Date: {systemDate}
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">Select Attendance Session</label>
          <div className="grid grid-cols-2 gap-3">
            {(['Morning', 'Afternoon'] as SessionType[]).map((sess) => (
              <button
                key={sess}
                type="button"
                onClick={() => setSession(sess)}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  session === sess
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <p className="text-sm font-semibold">{sess} Session</p>
                <p className="text-xs font-mono text-slate-500 mt-0.5">
                  {SESSION_TIMINGS[sess].display}
                </p>
              </button>
            ))}
          </div>
          {demoTimingOverride && (
            <p className="text-xs text-slate-500">
              Demo timing override is active in Settings so QR codes can be tested at any hour.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          <span>{activeToken ? 'Regenerate New QR Code' : 'Generate 5-Minute QR Code'}</span>
        </button>

        {activeToken && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 flex flex-col items-center text-center space-y-4">
            {qrDataUrl && (
              <div className={`relative rounded-xl bg-white p-3 border border-slate-200 ${isExpired ? 'opacity-35 grayscale' : ''}`}>
                <img src={qrDataUrl} alt={`QR code for ${activeToken.token}`} className="h-52 w-52" />
                {isExpired && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white">
                      EXPIRED
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1">
              <p className="font-mono text-sm font-semibold text-slate-900">{activeToken.token}</p>
              <p className="text-xs text-slate-500">
                {activeToken.session} Session · Expires at{' '}
                {new Date(activeToken.expiresAtMs).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </p>
            </div>

            <div
              className={`font-mono text-2xl font-semibold tabular-nums ${
                isExpired ? 'text-red-700' : secondsLeft < 60 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {isExpired
                ? '00:00 (Expired)'
                : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')} remaining`}
            </div>
          </div>
        )}
      </section>

      <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Live QR Check-Ins ({activeToken?.scannedStudentIds.length ?? 0})
            </h3>
            <p className="text-xs text-slate-500">
              Updates immediately as students scan and pass geofence verification
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {!activeToken || activeToken.scannedStudentIds.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">Waiting for student scans</p>
              <p className="text-xs text-slate-500">
                Generate a QR code above, then sign in as a student of {ctx.classInfo.id} (e.g.
                23CS101) to scan it live.
              </p>
            </div>
          ) : (
            activeToken.scannedStudentIds.map((sid) => {
              const st = ctx.classStudents.find((s) => s.id === sid);
              if (!st) return null;
              return (
                <div key={sid} className="px-5 py-3.5 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{st.name}</p>
                    <p className="text-xs font-mono text-slate-500">{st.rollNumber}</p>
                  </div>
                  <AttendanceStatusDisplay status="Present" />
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

export function AttendanceManagementPage() {
  const ctx = useAssignedClassContext();
  const {
    systemDate,
    isEditingAllowedToday,
    calendarEvents,
    updateAttendanceStatus,
    navigate,
  } = useAttendance();

  const [selectedDate, setSelectedDate] = useState(systemDate);
  const [session, setSession] = useState<SessionType>('Morning');
  const [search, setSearch] = useState('');
  const [pendingChange, setPendingChange] = useState<{
    studentId: string;
    studentName: string;
    rollNumber: string;
    currentStatus: AttendanceStatus;
    newStatus: AttendanceStatus;
  } | null>(null);
  const [editReason, setEditReason] = useState('Month-end attendance verification');

  if (!ctx.classInfo) return null;

  const filteredStudents = ctx.classStudents.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q);
  });

  const confirmStatusChange = () => {
    if (!pendingChange) return;
    updateAttendanceStatus({
      studentId: pendingChange.studentId,
      date: selectedDate,
      session,
      newStatus: pendingChange.newStatus,
      reason: editReason,
    });
    setPendingChange(null);
  };

  return (
    <div className="space-y-6">
      {/* Monthly Editing Rule Enforcement Banner */}
      {!isEditingAllowedToday.allowed ? (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                Attendance editing is allowed only during the last two days of the month.
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                Current System Date: {systemDate}. Editing opens on {isEditingAllowedToday.windowLabel}.
                Use the Demo Date selector in the header to test the unlocked window, or submit a
                correction request to the HOD.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('attendance-correction')}
            className="h-9 rounded-lg bg-amber-800 px-3.5 text-xs font-medium text-white hover:bg-amber-900 whitespace-nowrap shrink-0"
          >
            Request Correction
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
          <span>
            Month-end editing window is active ({systemDate} · {isEditingAllowedToday.windowLabel}).
            All modifications require confirmation and are logged in the Audit Log.
          </span>
        </div>
      )}

      {/* Filter & Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="att-date" className="block text-xs text-slate-500 mb-1">
              Session Date
            </label>
            <input
              id="att-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm font-mono"
            />
          </div>

          <div>
            <label htmlFor="att-session" className="block text-xs text-slate-500 mb-1">
              Session
            </label>
            <select
              id="att-session"
              value={session}
              onChange={(e) => setSession(e.target.value as SessionType)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="Morning">Morning (9:30 AM – 1:10 PM)</option>
              <option value="Afternoon">Afternoon (2:00 PM – 4:30 PM)</option>
            </select>
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search roll number or name..."
            className="w-full h-10 rounded-lg border border-slate-200 pl-9 pr-3 text-sm"
          />
        </div>
      </section>

      {/* Roster Attendance Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="py-3 pl-5 pr-4">Roll Number</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Current Status</th>
                {isEditingAllowedToday.allowed && (
                  <th className="py-3 pl-4 pr-5">Edit Status (Authorized Window)</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredStudents.map((st) => {
                const rec = ctx.classRecords.find(
                  (r) => r.studentId === st.id && r.date === selectedDate && r.session === session
                );
                const status = resolveEffectiveStatus(
                  rec?.status,
                  selectedDate,
                  session,
                  calendarEvents
                );
                const isHoliday = status === 'Holiday / Session Cancelled';

                return (
                  <tr key={st.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-semibold text-slate-900">
                      {st.rollNumber}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">{st.name}</td>
                    <td className="py-3.5 px-4">
                      <AttendanceStatusDisplay status={status} />
                    </td>
                    {isEditingAllowedToday.allowed && (
                      <td className="py-3.5 pl-4 pr-5">
                        {isHoliday ? (
                          <span className="text-xs text-slate-400">Locked by College Calendar</span>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            {(['Present', 'Absent', 'Approved Leave'] as AttendanceStatus[]).map(
                              (targetStatus) => (
                                <button
                                  key={targetStatus}
                                  type="button"
                                  disabled={status === targetStatus}
                                  onClick={() =>
                                    setPendingChange({
                                      studentId: st.id,
                                      studentName: st.name,
                                      rollNumber: st.rollNumber,
                                      currentStatus: status,
                                      newStatus: targetStatus,
                                    })
                                  }
                                  className={`h-8 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                                    status === targetStatus
                                      ? 'border-indigo-600 bg-indigo-600 text-white'
                                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                                  }`}
                                >
                                  {targetStatus === 'Approved Leave' ? 'Leave' : targetStatus}
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingChange)}
        title="Confirm Attendance Modification"
        message={
          pendingChange
            ? `Change ${pendingChange.studentName} (${pendingChange.rollNumber}) on ${selectedDate} (${session}) from "${pendingChange.currentStatus}" to "${pendingChange.newStatus}"? This action will be permanently recorded in the Audit Log.`
            : ''
        }
        confirmLabel="Apply & Log Change"
        onConfirm={confirmStatusChange}
        onCancel={() => setPendingChange(null)}
      />
    </div>
  );
}

export function AttendanceCorrectionPage() {
  const ctx = useAssignedClassContext();
  const { correctionRequests, submitCorrectionRequest, systemDate } = useAttendance();

  const [studentId, setStudentId] = useState(ctx.classStudents[0]?.id ?? '');
  const [date, setDate] = useState(systemDate);
  const [session, setSession] = useState<SessionType>('Morning');
  const [requestedStatus, setRequestedStatus] = useState<AttendanceStatus>('Present');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!ctx.classInfo) return null;

  const myClassRequests = correctionRequests.filter((c) => c.classId === ctx.classInfo!.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitCorrectionRequest({
      studentId: studentId || ctx.classStudents[0]?.id,
      date,
      session,
      requestedStatus,
      reason,
    });
    if (!res.ok) {
      setError(res.error ?? 'Failed to submit request.');
    } else {
      setError(null);
      setReason('');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <FileEdit className="h-5 w-5 text-indigo-600" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Submit Correction Request to HOD
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Outside the last-two-days editing window, submit correction requests for HOD approval.
        </p>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="cor-stu" className="block text-xs font-medium text-slate-700 mb-1">
              Student ({ctx.classInfo.id})
            </label>
            <select
              id="cor-stu"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              {ctx.classStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.rollNumber} · {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cor-date" className="block text-xs font-medium text-slate-700 mb-1">
                Date
              </label>
              <input
                id="cor-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono"
              />
            </div>
            <div>
              <label htmlFor="cor-sess" className="block text-xs font-medium text-slate-700 mb-1">
                Session
              </label>
              <select
                id="cor-sess"
                value={session}
                onChange={(e) => setSession(e.target.value as SessionType)}
                className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="cor-status" className="block text-xs font-medium text-slate-700 mb-1">
              Requested New Status
            </label>
            <select
              id="cor-status"
              value={requestedStatus}
              onChange={(e) => setRequestedStatus(e.target.value as AttendanceStatus)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Approved Leave">Approved Leave</option>
            </select>
          </div>

          <div>
            <label htmlFor="cor-reason" className="block text-xs font-medium text-slate-700 mb-1">
              Justification / Proof Note
            </label>
            <textarea
              id="cor-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this attendance record requires correction..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full h-10 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Send Request to HOD
          </button>
        </form>
      </section>

      <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Submitted Requests for {ctx.classInfo.id} ({myClassRequests.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-200">
          {myClassRequests.map((req) => (
            <div key={req.id} className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-semibold text-slate-900">
                  {req.studentName}{' '}
                  <span className="font-mono text-xs text-slate-500">({req.rollNumber})</span>
                </p>
                <span
                  className={`text-xs font-semibold ${
                    req.status === 'Approved'
                      ? 'text-emerald-700'
                      : req.status === 'Rejected'
                        ? 'text-red-700'
                        : 'text-amber-700'
                  }`}
                >
                  {req.status}
                </span>
              </div>
              <p className="text-xs font-mono text-slate-600">
                {req.date} · {req.session} · {req.previousStatus} → {req.requestedStatus}
              </p>
              <p className="text-sm text-slate-700">{req.reason}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
