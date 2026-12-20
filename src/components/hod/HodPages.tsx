import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';
import { CURRENT_MONTH_PREFIX, PREVIOUS_MONTH_PREFIX } from '../../data/mockData';
import { calculateAttendanceStats, formatPercent } from '../../services/attendanceEngine';
import {
  ClassComparisonChart,
  ConfirmDialog,
  MonthlyTrendChart,
  StatCard,
} from '../common/StatusUI';

export function HodDashboardPage() {
  const {
    classes,
    staff,
    students,
    attendanceRecords,
    calendarEvents,
    correctionRequests,
    leaveRequests,
    systemDate,
    navigate,
  } = useAttendance();

  const metrics = useMemo(() => {
    const incharges = staff.filter((s) => s.role === 'incharge');
    const todayRecs = attendanceRecords.filter((r) => r.date === systemDate);
    const todayStats = calculateAttendanceStats(todayRecs, calendarEvents);
    const morningStats = calculateAttendanceStats(
      attendanceRecords.filter((r) => r.session === 'Morning'),
      calendarEvents
    );
    const afternoonStats = calculateAttendanceStats(
      attendanceRecords.filter((r) => r.session === 'Afternoon'),
      calendarEvents
    );

    const below75Count = students.filter((st) => {
      const stStats = calculateAttendanceStats(
        attendanceRecords.filter((r) => r.studentId === st.id),
        calendarEvents
      );
      return stStats.percentage < 75;
    }).length;

    const classComparison = classes.map((cls) => {
      const recs = attendanceRecords.filter((r) => r.classId === cls.id);
      const overall = calculateAttendanceStats(recs, calendarEvents);
      const morn = calculateAttendanceStats(
        recs.filter((r) => r.session === 'Morning'),
        calendarEvents
      );
      const aft = calculateAttendanceStats(
        recs.filter((r) => r.session === 'Afternoon'),
        calendarEvents
      );
      return {
        classId: cls.id,
        label: cls.name,
        percentage: overall.percentage,
        morningPct: morn.percentage,
        afternoonPct: aft.percentage,
      };
    });

    const novStats = calculateAttendanceStats(
      attendanceRecords.filter((r) => r.date.startsWith(PREVIOUS_MONTH_PREFIX)),
      calendarEvents
    );
    const decStats = calculateAttendanceStats(
      attendanceRecords.filter((r) => r.date.startsWith(CURRENT_MONTH_PREFIX)),
      calendarEvents
    );

    const monthlyPoints = [
      { label: 'Aug', value: 84.2 },
      { label: 'Sep', value: 86.5 },
      { label: 'Oct', value: 85.1 },
      { label: 'Nov', value: novStats.percentage },
      { label: 'Dec', value: decStats.percentage },
    ];

    return {
      inchargeCount: incharges.length,
      todayStats,
      morningStats,
      afternoonStats,
      below75Count,
      classComparison,
      monthlyPoints,
      pendingCorrections: correctionRequests.filter((c) => c.status === 'Pending').length,
      pendingLeaves: leaveRequests.filter((l) => l.status === 'Pending').length,
    };
  }, [
    classes,
    staff,
    students,
    attendanceRecords,
    calendarEvents,
    correctionRequests,
    leaveRequests,
    systemDate,
  ]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <p className="text-xs font-mono font-medium text-indigo-700">
            Department of Computer Science & Engineering (CSE)
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 mt-0.5">
            Department Attendance Overview
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {metrics.pendingCorrections} pending correction approvals · {metrics.pendingLeaves}{' '}
            pending student leave requests
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('correction-approval')}
            className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Review Corrections ({metrics.pendingCorrections})
          </button>
          <button
            type="button"
            onClick={() => navigate('reports-analytics')}
            className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Department Reports
          </button>
        </div>
      </section>

      {/* Top KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total CSE Students"
          value={students.length}
          subtext={`Across ${classes.length} classes`}
          icon={Users}
          accent="navy"
        />
        <StatCard
          label="Class Incharges"
          value={metrics.inchargeCount}
          subtext="Active department faculty coordinators"
          icon={UserCheck}
          accent="indigo"
        />
        <StatCard
          label={`Today's Attendance (${systemDate})`}
          value={formatPercent(metrics.todayStats.percentage)}
          subtext={`${metrics.todayStats.presentSessions}/${metrics.todayStats.conductedSessions} marked sessions`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Students Below 75%"
          value={metrics.below75Count}
          subtext="Department intervention list"
          icon={AlertTriangle}
          accent="red"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <StatCard
          label="Department Morning Attendance"
          value={formatPercent(metrics.morningStats.percentage)}
          subtext="9:30 AM – 1:10 PM cumulative"
          icon={Clock}
          accent="indigo"
        />
        <StatCard
          label="Department Afternoon Attendance"
          value={formatPercent(metrics.afternoonStats.percentage)}
          subtext="2:00 PM – 4:30 PM cumulative"
          icon={Clock}
          accent="blue"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Class-Wise Attendance Comparison
            </h3>
            <p className="text-xs text-slate-500">
              Overall, Morning, and Afternoon percentages by class
            </p>
          </div>
          <ClassComparisonChart data={metrics.classComparison} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Monthly Attendance Trend (Semester 2026)
            </h3>
            <p className="text-xs text-slate-500">
              Dashed reference indicates 75% mandatory threshold
            </p>
          </div>
          <MonthlyTrendChart points={metrics.monthlyPoints} />
        </section>
      </div>
    </div>
  );
}

export function DepartmentManagementPage() {
  const { classes, staff, students, attendanceRecords, calendarEvents, navigate } = useAttendance();
  const [search, setSearch] = useState('');

  const filteredClasses = classes.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return c.id.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            CSE Department Classes ({classes.length})
          </h2>
          <p className="text-xs text-slate-500">
            Authorized to monitor all classes in Department of CSE only
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter classes..."
            className="w-full h-10 rounded-lg border border-slate-200 pl-9 pr-3 text-sm"
          />
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filteredClasses.map((cls) => {
          const incharge = staff.find((s) => s.id === cls.inchargeId);
          const classStudents = students.filter((s) => s.classId === cls.id);
          const classStats = calculateAttendanceStats(
            attendanceRecords.filter((r) => r.classId === cls.id),
            calendarEvents
          );

          return (
            <div key={cls.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-indigo-700">{cls.id}</span>
                  <h3 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                    {cls.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Year {cls.year} · Sem {cls.semester} · {cls.room}
                  </p>
                </div>
                <Building2 className="h-5 w-5 text-slate-400 shrink-0" />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
                <div>
                  <p className="text-slate-500">Enrolled</p>
                  <p className="font-mono text-base font-semibold text-slate-900">
                    {classStudents.length}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Attendance</p>
                  <p className="font-mono text-base font-semibold text-slate-900">
                    {formatPercent(classStats.percentage)}
                  </p>
                </div>
              </div>

              <div className="text-xs text-slate-600">
                Incharge: <span className="font-medium text-slate-900">{incharge?.name ?? 'Unassigned'}</span>
              </div>

              <button
                type="button"
                onClick={() => navigate('student-management')}
                className="w-full h-9 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Inspect Class Students
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InchargeManagementPage() {
  const { staff, classes, students, correctionRequests } = useAttendance();
  const incharges = staff.filter((s) => s.role === 'incharge');

  return (
    <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="p-5 border-b border-slate-200">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Class Incharge Directory ({incharges.length})
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Department faculty assigned to class-level attendance and QR roll call
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <th className="py-3 pl-5 pr-4">Faculty Code</th>
              <th className="py-3 px-4">Name & Email</th>
              <th className="py-3 px-4">Assigned Class</th>
              <th className="py-3 px-4 text-right">Students</th>
              <th className="py-3 pl-4 pr-5 text-right">Correction Requests</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {incharges.map((inc) => {
              const cls = classes.find((c) => c.id === inc.assignedClassId);
              const studentCount = students.filter((s) => s.classId === inc.assignedClassId).length;
              const reqCount = correctionRequests.filter((c) => c.requestedById === inc.id).length;

              return (
                <tr key={inc.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-semibold text-slate-900">
                    {inc.facultyCode}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-slate-900">{inc.name}</p>
                    <p className="text-xs text-slate-500">
                      {inc.email} · {inc.phone}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-mono text-xs font-semibold text-indigo-700">
                      {inc.assignedClassId ?? 'Unassigned'}
                    </p>
                    <p className="text-xs text-slate-500">{cls?.name}</p>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums">{studentCount}</td>
                  <td className="py-3.5 pl-4 pr-5 text-right font-mono tabular-nums">{reqCount}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function CorrectionApprovalPage() {
  const { correctionRequests, reviewCorrectionRequest } = useAttendance();
  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    decision: 'Approved' | 'Rejected';
    label: string;
  } | null>(null);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Attendance Correction Approvals
              </h2>
              <p className="text-xs text-slate-500">
                Approving a request immediately updates attendance and writes an Audit Log entry
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {correctionRequests.map((req) => (
            <div
              key={req.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-mono text-xs font-semibold text-indigo-700">{req.id}</span>
                  <span className="font-semibold text-slate-900">{req.studentName}</span>
                  <span className="font-mono text-xs text-slate-500">
                    ({req.rollNumber} · {req.classId})
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-600">
                  {req.date} · {req.session} Session · Change: {req.previousStatus} →{' '}
                  <span className="font-semibold text-slate-900">{req.requestedStatus}</span>
                </p>
                <p className="text-sm text-slate-700">{req.reason}</p>
                <p className="text-xs text-slate-500">
                  Requested by {req.requestedBy} at {req.requestedAt}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {req.status === 'Pending' ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({
                          id: req.id,
                          decision: 'Approved',
                          label: `Approve correction ${req.id} for ${req.studentName}?`,
                        })
                      }
                      className="h-9 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-xs font-medium text-white hover:bg-emerald-800"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({
                          id: req.id,
                          decision: 'Rejected',
                          label: `Reject correction ${req.id} for ${req.studentName}?`,
                        })
                      }
                      className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </button>
                  </>
                ) : (
                  <span
                    className={`text-xs font-semibold ${
                      req.status === 'Approved' ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {req.status} {req.reviewedBy ? `by ${req.reviewedBy}` : ''}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title="Confirm Correction Decision"
        message={confirmAction?.label ?? ''}
        confirmLabel={confirmAction?.decision === 'Approved' ? 'Approve & Update' : 'Reject Request'}
        onConfirm={() => {
          if (confirmAction) {
            reviewCorrectionRequest(confirmAction.id, confirmAction.decision);
            setConfirmAction(null);
          }
        }}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}

export function AuditLogsPage() {
  const { auditLogs } = useAttendance();
  const [query, setQuery] = useState('');

  const filtered = auditLogs.filter((log) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      log.studentRollNumber.toLowerCase().includes(q) ||
      log.studentName.toLowerCase().includes(q) ||
      log.editedBy.toLowerCase().includes(q) ||
      log.reason.toLowerCase().includes(q)
    );
  });

  return (
    <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Attendance Modification Audit Logs ({filtered.length})
          </h2>
          <p className="text-xs text-slate-500">
            Complete record of attendance edits and approved corrections
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search roll no, editor, reason..."
            className="w-full h-10 rounded-lg border border-slate-200 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <th className="py-3 pl-5 pr-4">Roll No</th>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Session</th>
              <th className="py-3 px-4">Previous → New</th>
              <th className="py-3 px-4">Edited By (Role)</th>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 pl-4 pr-5">Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/70">
                <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                  {log.studentRollNumber}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">{log.studentName}</td>
                <td className="py-3.5 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                  {log.date} · {log.session}
                </td>
                <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                  <span className="text-slate-500">{log.previousStatus}</span> →{' '}
                  <span className="font-semibold text-slate-900">{log.newStatus}</span>
                </td>
                <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                  <span className="font-medium text-slate-900">{log.editedBy}</span> ·{' '}
                  <span className="text-indigo-700">{log.userRole}</span>
                </td>
                <td className="py-3.5 px-4 font-mono text-xs text-slate-500 whitespace-nowrap">
                  {log.timestamp}
                </td>
                <td className="py-3.5 pl-4 pr-5 text-xs text-slate-700 min-w-[200px]">
                  {log.reason}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
