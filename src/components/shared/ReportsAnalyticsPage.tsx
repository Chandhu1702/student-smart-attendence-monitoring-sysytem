import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';
import {
  calculateAttendanceStats,
  exportRowsToCsv,
  formatPercent,
} from '../../services/attendanceEngine';
import { AttendanceStatusDisplay } from '../common/StatusUI';

type ReportTab =
  | 'daily'
  | 'monthly'
  | 'student-wise'
  | 'class-wise'
  | 'morning'
  | 'afternoon'
  | 'below-75'
  | 'corrections'
  | 'leaves';

export function ReportsAnalyticsPage() {
  const {
    currentUser,
    classes,
    students,
    attendanceRecords,
    calendarEvents,
    correctionRequests,
    leaveRequests,
    systemDate,
    showToast,
  } = useAttendance();

  const isIncharge = currentUser?.role === 'incharge';
  const assignedClassId = isIncharge ? currentUser.profile.assignedClassId : undefined;

  const [reportTab, setReportTab] = useState<ReportTab>('daily');
  const [dateFrom, setDateFrom] = useState('2026-12-01');
  const [dateTo, setDateTo] = useState(systemDate);
  const [monthFilter, setMonthFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('2026');
  const [classFilter, setClassFilter] = useState(assignedClassId ?? 'ALL');
  const [semesterFilter, setSemesterFilter] = useState('ALL');

  const scopedClassFilter = isIncharge ? assignedClassId ?? 'ALL' : classFilter;

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (scopedClassFilter !== 'ALL' && s.classId !== scopedClassFilter) return false;
      if (semesterFilter !== 'ALL' && String(s.semester) !== semesterFilter) return false;
      return true;
    });
  }, [students, scopedClassFilter, semesterFilter]);

  const filteredStudentIds = useMemo(
    () => new Set(filteredStudents.map((s) => s.id)),
    [filteredStudents]
  );

  const filteredRecords = useMemo(() => {
    return attendanceRecords.filter((r) => {
      if (!filteredStudentIds.has(r.studentId)) return false;
      if (yearFilter !== 'ALL' && !r.date.startsWith(yearFilter)) return false;
      if (monthFilter !== 'ALL' && r.date.slice(5, 7) !== monthFilter) return false;
      if (dateFrom && r.date < dateFrom) return false;
      if (dateTo && r.date > dateTo) return false;
      return true;
    });
  }, [attendanceRecords, filteredStudentIds, yearFilter, monthFilter, dateFrom, dateTo]);

  const dailyRows = useMemo(() => {
    const dates = Array.from(new Set(filteredRecords.map((r) => r.date))).sort((a, b) =>
      b.localeCompare(a)
    );
    return dates.map((d) => {
      const dayRecs = filteredRecords.filter((r) => r.date === d);
      const stats = calculateAttendanceStats(dayRecs, calendarEvents);
      const morn = calculateAttendanceStats(
        dayRecs.filter((r) => r.session === 'Morning'),
        calendarEvents
      );
      const aft = calculateAttendanceStats(
        dayRecs.filter((r) => r.session === 'Afternoon'),
        calendarEvents
      );
      return { date: d, stats, morn, aft };
    });
  }, [filteredRecords, calendarEvents]);

  const monthlyRows = useMemo(() => {
    const months = Array.from(new Set(filteredRecords.map((r) => r.date.slice(0, 7)))).sort((a, b) =>
      b.localeCompare(a)
    );
    return months.map((m) => {
      const mRecs = filteredRecords.filter((r) => r.date.startsWith(m));
      const stats = calculateAttendanceStats(mRecs, calendarEvents);
      return { month: m, stats };
    });
  }, [filteredRecords, calendarEvents]);

  const studentWiseRows = useMemo(() => {
    return filteredStudents.map((st) => {
      const stRecs = filteredRecords.filter((r) => r.studentId === st.id);
      const stats = calculateAttendanceStats(stRecs, calendarEvents);
      const morn = calculateAttendanceStats(
        stRecs.filter((r) => r.session === 'Morning'),
        calendarEvents
      );
      const aft = calculateAttendanceStats(
        stRecs.filter((r) => r.session === 'Afternoon'),
        calendarEvents
      );
      return { student: st, stats, morn, aft };
    });
  }, [filteredStudents, filteredRecords, calendarEvents]);

  const classWiseRows = useMemo(() => {
    const targetClasses = isIncharge
      ? classes.filter((c) => c.id === assignedClassId)
      : classes;
    return targetClasses.map((cls) => {
      const clsRecs = filteredRecords.filter((r) => r.classId === cls.id);
      const stats = calculateAttendanceStats(clsRecs, calendarEvents);
      const morn = calculateAttendanceStats(
        clsRecs.filter((r) => r.session === 'Morning'),
        calendarEvents
      );
      const aft = calculateAttendanceStats(
        clsRecs.filter((r) => r.session === 'Afternoon'),
        calendarEvents
      );
      return { cls, stats, morn, aft };
    });
  }, [classes, isIncharge, assignedClassId, filteredRecords, calendarEvents]);

  const below75Rows = studentWiseRows.filter((r) => r.stats.percentage < 75);

  const filteredCorrections = correctionRequests.filter((c) =>
    scopedClassFilter === 'ALL' ? true : c.classId === scopedClassFilter
  );

  const filteredLeaves = leaveRequests.filter((l) =>
    scopedClassFilter === 'ALL' ? true : l.classId === scopedClassFilter
  );

  const handleExportCsv = () => {
    if (reportTab === 'daily') {
      exportRowsToCsv(
        'daily-attendance-report.csv',
        ['Date', 'Present', 'Absent', 'Morning %', 'Afternoon %', 'Overall %'],
        dailyRows.map((r) => [
          r.date,
          r.stats.presentSessions,
          r.stats.absentSessions,
          r.morn.percentage.toFixed(2),
          r.aft.percentage.toFixed(2),
          r.stats.percentage.toFixed(2),
        ])
      );
    } else if (reportTab === 'monthly') {
      exportRowsToCsv(
        'monthly-attendance-report.csv',
        ['Month', 'Conducted Sessions', 'Present', 'Absent', 'Approved Leave', 'Attendance %'],
        monthlyRows.map((r) => [
          r.month,
          r.stats.conductedSessions,
          r.stats.presentSessions,
          r.stats.absentSessions,
          r.stats.approvedLeaveSessions,
          r.stats.percentage.toFixed(2),
        ])
      );
    } else if (reportTab === 'class-wise') {
      exportRowsToCsv(
        'class-wise-attendance-report.csv',
        ['Class', 'Morning %', 'Afternoon %', 'Overall %'],
        classWiseRows.map((r) => [
          r.cls.id,
          r.morn.percentage.toFixed(2),
          r.aft.percentage.toFixed(2),
          r.stats.percentage.toFixed(2),
        ])
      );
    } else if (reportTab === 'corrections') {
      exportRowsToCsv(
        'correction-history-report.csv',
        ['ID', 'Roll No', 'Student', 'Date', 'Session', 'Previous', 'Requested', 'Status'],
        filteredCorrections.map((c) => [
          c.id,
          c.rollNumber,
          c.studentName,
          c.date,
          c.session,
          c.previousStatus,
          c.requestedStatus,
          c.status,
        ])
      );
    } else if (reportTab === 'leaves') {
      exportRowsToCsv(
        'leave-report.csv',
        ['ID', 'Roll No', 'Student', 'From', 'To', 'Sessions', 'Status', 'Reason'],
        filteredLeaves.map((l) => [
          l.id,
          l.rollNumber,
          l.studentName,
          l.fromDate,
          l.toDate,
          l.sessions,
          l.status,
          l.reason,
        ])
      );
    } else {
      const targetRows = reportTab === 'below-75' ? below75Rows : studentWiseRows;
      exportRowsToCsv(
        `${reportTab}-attendance-report.csv`,
        ['Roll Number', 'Student Name', 'Class', 'Semester', 'Morning %', 'Afternoon %', 'Overall %'],
        targetRows.map((r) => [
          r.student.rollNumber,
          r.student.name,
          r.student.classId,
          r.student.semester,
          r.morn.percentage.toFixed(2),
          r.aft.percentage.toFixed(2),
          r.stats.percentage.toFixed(2),
        ])
      );
    }
    showToast('success', 'Report exported to CSV.');
  };

  const TABS: { id: ReportTab; label: string }[] = [
    { id: 'daily', label: 'Daily' },
    { id: 'monthly', label: 'Monthly' },
    { id: 'student-wise', label: 'Student-Wise' },
    { id: 'class-wise', label: 'Class-Wise' },
    { id: 'morning', label: 'Morning Session' },
    { id: 'afternoon', label: 'Afternoon Session' },
    { id: 'below-75', label: 'Below 75%' },
    { id: 'corrections', label: 'Corrections' },
    { id: 'leaves', label: 'Leave Reports' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {isIncharge ? `Class Reports (${assignedClassId})` : 'Department Reports & Analytics'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dynamic calculations excluding holidays, cancelled sessions, and approved leaves
            </p>
          </div>

          <div className="flex items-center gap-2.5 no-print">
            <button
              type="button"
              onClick={handleExportCsv}
              className="h-10 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-slate-500" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-10 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
            >
              <Printer className="h-4 w-4" />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        {/* Report Type Tabs */}
        <div className="flex flex-wrap gap-1.5 no-print">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setReportTab(t.id)}
              className={`h-9 rounded-lg px-3 text-xs font-medium transition-colors ${
                reportTab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-100 no-print">
          <div>
            <label htmlFor="rep-from" className="block text-[11px] text-slate-500 mb-1">
              From Date
            </label>
            <input
              id="rep-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-mono"
            />
          </div>
          <div>
            <label htmlFor="rep-to" className="block text-[11px] text-slate-500 mb-1">
              To Date
            </label>
            <input
              id="rep-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-mono"
            />
          </div>
          <div>
            <label htmlFor="rep-month" className="block text-[11px] text-slate-500 mb-1">
              Month
            </label>
            <select
              id="rep-month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
            >
              <option value="ALL">All Months</option>
              <option value="11">November</option>
              <option value="12">December</option>
            </select>
          </div>
          <div>
            <label htmlFor="rep-year" className="block text-[11px] text-slate-500 mb-1">
              Year
            </label>
            <select
              id="rep-year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-mono"
            >
              <option value="2026">2026</option>
              <option value="ALL">All</option>
            </select>
          </div>
          <div>
            <label htmlFor="rep-class" className="block text-[11px] text-slate-500 mb-1">
              Class / Section
            </label>
            <select
              id="rep-class"
              disabled={isIncharge}
              value={scopedClassFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs disabled:bg-slate-100"
            >
              {!isIncharge && <option value="ALL">All CSE Classes</option>}
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rep-sem" className="block text-[11px] text-slate-500 mb-1">
              Semester
            </label>
            <select
              id="rep-sem"
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
            >
              <option value="ALL">All Semesters</option>
              <option value="3">Semester 3</option>
              <option value="5">Semester 5</option>
            </select>
          </div>
        </div>
      </section>

      {/* Report Table Output */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          {reportTab === 'daily' && (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-4">Date</th>
                  <th className="py-3 px-4 text-right">Present</th>
                  <th className="py-3 px-4 text-right">Absent</th>
                  <th className="py-3 px-4 text-right">Morning %</th>
                  <th className="py-3 px-4 text-right">Afternoon %</th>
                  <th className="py-3 pl-4 pr-5 text-right">Daily Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {dailyRows.map((r) => (
                  <tr key={r.date} className="hover:bg-slate-50/70">
                    <td className="py-3 pl-5 pr-4 font-mono text-xs font-semibold">{r.date}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{r.stats.presentSessions}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{r.stats.absentSessions}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{formatPercent(r.morn.percentage)}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{formatPercent(r.aft.percentage)}</td>
                    <td className="py-3 pl-4 pr-5 text-right font-mono text-xs font-semibold tabular-nums">{formatPercent(r.stats.percentage)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportTab === 'monthly' && (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-4">Month</th>
                  <th className="py-3 px-4 text-right">Conducted Sessions</th>
                  <th className="py-3 px-4 text-right">Present</th>
                  <th className="py-3 px-4 text-right">Absent</th>
                  <th className="py-3 px-4 text-right">Approved Leave</th>
                  <th className="py-3 pl-4 pr-5 text-right">Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {monthlyRows.map((r) => (
                  <tr key={r.month}>
                    <td className="py-3 pl-5 pr-4 font-mono text-xs font-semibold">{r.month}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{r.stats.conductedSessions}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{r.stats.presentSessions}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{r.stats.absentSessions}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{r.stats.approvedLeaveSessions}</td>
                    <td className="py-3 pl-4 pr-5 text-right font-mono text-xs font-semibold tabular-nums">{formatPercent(r.stats.percentage)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(reportTab === 'student-wise' ||
            reportTab === 'morning' ||
            reportTab === 'afternoon' ||
            reportTab === 'below-75') && (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-4">Roll No</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4 text-right">Morning %</th>
                  <th className="py-3 px-4 text-right">Afternoon %</th>
                  <th className="py-3 pl-4 pr-5 text-right">Overall %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {(reportTab === 'below-75' ? below75Rows : studentWiseRows).map((r) => (
                  <tr key={r.student.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pl-5 pr-4 font-mono text-xs font-semibold">{r.student.rollNumber}</td>
                    <td className="py-3 px-4 font-medium">{r.student.name}</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600">{r.student.classId}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{formatPercent(r.morn.percentage)}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{formatPercent(r.aft.percentage)}</td>
                    <td
                      className={`py-3 pl-4 pr-5 text-right font-mono text-xs font-semibold tabular-nums ${
                        r.stats.percentage < 75 ? 'text-red-700' : 'text-emerald-700'
                      }`}
                    >
                      {formatPercent(r.stats.percentage)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportTab === 'class-wise' && (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-4">Class</th>
                  <th className="py-3 px-4">Semester</th>
                  <th className="py-3 px-4 text-right">Morning %</th>
                  <th className="py-3 px-4 text-right">Afternoon %</th>
                  <th className="py-3 pl-4 pr-5 text-right">Overall %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {classWiseRows.map((r) => (
                  <tr key={r.cls.id}>
                    <td className="py-3 pl-5 pr-4 font-medium">
                      <span className="font-mono text-xs font-semibold text-indigo-700">{r.cls.id}</span> · {r.cls.name}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">{r.cls.semester}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{formatPercent(r.morn.percentage)}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{formatPercent(r.aft.percentage)}</td>
                    <td className="py-3 pl-4 pr-5 text-right font-mono text-xs font-semibold tabular-nums">{formatPercent(r.stats.percentage)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportTab === 'corrections' && (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-4">ID</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Date & Session</th>
                  <th className="py-3 px-4">Previous</th>
                  <th className="py-3 px-4">Requested</th>
                  <th className="py-3 pl-4 pr-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredCorrections.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pl-5 pr-4 font-mono text-xs">{c.id}</td>
                    <td className="py-3 px-4">{c.studentName} ({c.rollNumber})</td>
                    <td className="py-3 px-4 font-mono text-xs">{c.date} · {c.session}</td>
                    <td className="py-3 px-4"><AttendanceStatusDisplay status={c.previousStatus} /></td>
                    <td className="py-3 px-4"><AttendanceStatusDisplay status={c.requestedStatus} /></td>
                    <td className="py-3 pl-4 pr-5 text-xs font-semibold">{c.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportTab === 'leaves' && (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-4">ID</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Dates & Sessions</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 pl-4 pr-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredLeaves.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 pl-5 pr-4 font-mono text-xs">{l.id}</td>
                    <td className="py-3 px-4">{l.studentName} ({l.rollNumber})</td>
                    <td className="py-3 px-4 font-mono text-xs">{l.fromDate} → {l.toDate} ({l.sessions})</td>
                    <td className="py-3 px-4 text-xs text-slate-700">{l.reason}</td>
                    <td className="py-3 pl-4 pr-5 text-xs font-semibold">{l.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
}
