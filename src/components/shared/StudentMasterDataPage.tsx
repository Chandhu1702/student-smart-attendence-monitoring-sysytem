import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';
import { CURRENT_MONTH_PREFIX, PREVIOUS_MONTH_PREFIX } from '../../data/mockData';
import {
  calculateAttendanceStats,
  exportRowsToCsv,
  formatPercent,
} from '../../services/attendanceEngine';

export function StudentMasterDataPage() {
  const { currentUser, students, classes, attendanceRecords, calendarEvents, showToast } =
    useAttendance();

  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('ALL');
  const [classFilter, setClassFilter] = useState('ALL');
  const [attendanceFilter, setAttendanceFilter] = useState<'ALL' | 'BELOW_75' | 'ABOVE_75'>('ALL');

  const isIncharge = currentUser?.role === 'incharge';
  const assignedClassId = isIncharge ? currentUser.profile.assignedClassId : undefined;

  const rows = useMemo(() => {
    const scopedStudents = isIncharge
      ? students.filter((s) => s.classId === assignedClassId)
      : students;

    return scopedStudents
      .map((st) => {
        const myRecs = attendanceRecords.filter((r) => r.studentId === st.id);
        const prevStats = calculateAttendanceStats(
          myRecs.filter((r) => r.date.startsWith(PREVIOUS_MONTH_PREFIX)),
          calendarEvents
        );
        const currStats = calculateAttendanceStats(
          myRecs.filter((r) => r.date.startsWith(CURRENT_MONTH_PREFIX)),
          calendarEvents
        );
        const overallStats = calculateAttendanceStats(myRecs, calendarEvents);
        return {
          student: st,
          prevPct: prevStats.percentage,
          currPct: currStats.percentage,
          overallPct: overallStats.percentage,
        };
      })
      .filter(({ student, overallPct }) => {
        if (!isIncharge && classFilter !== 'ALL' && student.classId !== classFilter) {
          return false;
        }
        if (semesterFilter !== 'ALL' && String(student.semester) !== semesterFilter) {
          return false;
        }
        if (attendanceFilter === 'BELOW_75' && overallPct >= 75) {
          return false;
        }
        if (attendanceFilter === 'ABOVE_75' && overallPct < 75) {
          return false;
        }
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          student.rollNumber.toLowerCase().includes(q) ||
          student.name.toLowerCase().includes(q) ||
          student.studentPhone.includes(q)
        );
      });
  }, [
    isIncharge,
    assignedClassId,
    students,
    attendanceRecords,
    calendarEvents,
    classFilter,
    semesterFilter,
    attendanceFilter,
    search,
  ]);

  const handleExport = () => {
    exportRowsToCsv(
      `student-master-data-${isIncharge ? assignedClassId : 'CSE-DEPT'}.csv`,
      [
        'Sl. No.',
        'Roll Number',
        'Student Name',
        'Year',
        'Branch',
        'Section',
        'Semester',
        'Student Phone Number',
        'Parent Phone Number',
        'Previous Month Attendance %',
        'Current Month Attendance %',
        'Overall Attendance %',
      ],
      rows.map((r, idx) => [
        idx + 1,
        r.student.rollNumber,
        r.student.name,
        r.student.year,
        r.student.branch,
        r.student.section,
        r.student.semester,
        r.student.studentPhone,
        r.student.parentPhone,
        r.prevPct.toFixed(2),
        r.currPct.toFixed(2),
        r.overallPct.toFixed(2),
      ])
    );
    showToast('success', 'Student Master Data exported to CSV.');
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="p-5 border-b border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Student Master Data ({rows.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isIncharge
                ? `Restricted to assigned class: ${assignedClassId}`
                : 'Department-wide CSE master roster'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="h-10 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roll no or name..."
              className="w-full h-10 rounded-lg border border-slate-200 pl-9 pr-3 text-sm"
            />
          </div>

          {!isIncharge && (
            <select
              aria-label="Filter by class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="ALL">All CSE Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} · {c.name}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Filter by semester"
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="ALL">All Semesters</option>
            <option value="3">Semester 3</option>
            <option value="5">Semester 5</option>
          </select>

          <select
            aria-label="Filter by attendance percentage"
            value={attendanceFilter}
            onChange={(e) =>
              setAttendanceFilter(e.target.value as 'ALL' | 'BELOW_75' | 'ABOVE_75')
            }
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="ALL">All Attendance %</option>
            <option value="BELOW_75">Below 75.00% (Alert)</option>
            <option value="ABOVE_75">75.00% & Above</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <th className="py-3 pl-5 pr-3 whitespace-nowrap">Sl. No.</th>
              <th className="py-3 px-3 whitespace-nowrap">Roll Number</th>
              <th className="py-3 px-3 whitespace-nowrap">Student Name</th>
              <th className="py-3 px-3 whitespace-nowrap text-center">Year</th>
              <th className="py-3 px-3 whitespace-nowrap">Branch</th>
              <th className="py-3 px-3 whitespace-nowrap text-center">Section</th>
              <th className="py-3 px-3 whitespace-nowrap text-center">Sem</th>
              <th className="py-3 px-3 whitespace-nowrap">Student Phone</th>
              <th className="py-3 px-3 whitespace-nowrap">Parent Phone</th>
              <th className="py-3 px-3 whitespace-nowrap text-right">Prev Month %</th>
              <th className="py-3 px-3 whitespace-nowrap text-right">Curr Month %</th>
              <th className="py-3 pl-3 pr-5 whitespace-nowrap text-right">Overall %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {rows.map((r, idx) => (
              <tr key={r.student.id} className="hover:bg-slate-50/70">
                <td className="py-3 pl-5 pr-3 font-mono text-xs text-slate-500 tabular-nums">
                  {idx + 1}
                </td>
                <td className="py-3 px-3 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                  {r.student.rollNumber}
                </td>
                <td className="py-3 px-3 font-medium text-slate-900 whitespace-nowrap">
                  {r.student.name}
                </td>
                <td className="py-3 px-3 text-center font-mono text-xs tabular-nums">
                  {r.student.year}
                </td>
                <td className="py-3 px-3 text-xs text-slate-700">{r.student.branch}</td>
                <td className="py-3 px-3 text-center font-mono text-xs">{r.student.section}</td>
                <td className="py-3 px-3 text-center font-mono text-xs tabular-nums">
                  {r.student.semester}
                </td>
                <td className="py-3 px-3 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                  {r.student.studentPhone}
                </td>
                <td className="py-3 px-3 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                  {r.student.parentPhone}
                </td>
                <td className="py-3 px-3 text-right font-mono text-xs tabular-nums">
                  {formatPercent(r.prevPct)}
                </td>
                <td className="py-3 px-3 text-right font-mono text-xs tabular-nums">
                  {formatPercent(r.currPct)}
                </td>
                <td
                  className={`py-3 pl-3 pr-5 text-right font-mono text-xs font-semibold tabular-nums ${
                    r.overallPct < 75 ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {formatPercent(r.overallPct)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
