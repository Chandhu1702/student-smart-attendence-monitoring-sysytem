import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
  ScanLine,
  ShieldAlert,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { QRScanOutcome, useAttendance } from '../../context/AttendanceContext';
import { CURRENT_MONTH_PREFIX, PREVIOUS_MONTH_PREFIX } from '../../data/mockData';
import {
  calculateAttendanceStats,
  COLLEGE_GEOFENCE,
  formatPercent,
  getDaysInMonth,
  resolveEffectiveStatus,
  SESSION_TIMINGS,
} from '../../services/attendanceEngine';
import { SessionType } from '../../types/attendance';
import { AttendanceStatusDisplay, StatCard } from '../common/StatusUI';

function useStudentComputedData() {
  const { currentUser, attendanceRecords, calendarEvents, leaveRequests } = useAttendance();
  const student = currentUser?.role === 'student' ? currentUser.profile : null;

  return useMemo(() => {
    if (!student) return null;
    const myRecords = attendanceRecords.filter((r) => r.studentId === student.id);
    const overall = calculateAttendanceStats(myRecords, calendarEvents);
    const currentMonth = calculateAttendanceStats(
      myRecords.filter((r) => r.date.startsWith(CURRENT_MONTH_PREFIX)),
      calendarEvents
    );
    const prevMonth = calculateAttendanceStats(
      myRecords.filter((r) => r.date.startsWith(PREVIOUS_MONTH_PREFIX)),
      calendarEvents
    );
    const morning = calculateAttendanceStats(
      myRecords.filter((r) => r.session === 'Morning'),
      calendarEvents
    );
    const afternoon = calculateAttendanceStats(
      myRecords.filter((r) => r.session === 'Afternoon'),
      calendarEvents
    );
    const myLeaves = leaveRequests.filter((l) => l.studentId === student.id);

    return {
      student,
      myRecords,
      overall,
      currentMonth,
      prevMonth,
      morning,
      afternoon,
      myLeaves,
    };
  }, [student, attendanceRecords, calendarEvents, leaveRequests]);
}

export function StudentDashboardPage() {
  const data = useStudentComputedData();
  const { navigate, systemDate, calendarEvents } = useAttendance();

  if (!data) return null;
  const { student, myRecords, overall, currentMonth, prevMonth, morning, afternoon } = data;
  const isLowAttendance = overall.percentage < 75;

  // Build current month quick calendar preview
  const [yr, mo] = systemDate.split('-').map(Number);
  const daysInMonth = getDaysInMonth(yr, mo);
  const monthPrefix = systemDate.slice(0, 7);

  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = `${monthPrefix}-${String(dayNum).padStart(2, '0')}`;
    const mRec = myRecords.find((r) => r.date === dateStr && r.session === 'Morning');
    const aRec = myRecords.find((r) => r.date === dateStr && r.session === 'Afternoon');
    const mStatus = resolveEffectiveStatus(mRec?.status, dateStr, 'Morning', calendarEvents);
    const aStatus = resolveEffectiveStatus(aRec?.status, dateStr, 'Afternoon', calendarEvents);
    return { dayNum, dateStr, mStatus, aStatus };
  });

  return (
    <div className="space-y-6">
      {/* Student Profile Header Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-indigo-700 font-medium">
            {student.rollNumber} · {student.classId}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
            {student.name}
          </h2>
          <p className="text-sm text-slate-600">
            Branch: <span className="font-medium text-slate-900">{student.branch}</span> · Year{' '}
            <span className="font-medium text-slate-900">{student.year}</span> · Section{' '}
            <span className="font-medium text-slate-900">{student.section}</span> · Semester{' '}
            <span className="font-medium text-slate-900">{student.semester}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('student-qr')}
            className="h-10 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            <ScanLine className="h-4 w-4" />
            <span>Scan QR Attendance</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('student-leaves')}
            className="h-10 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <CalendarCheck className="h-4 w-4 text-slate-500" />
            <span>Apply Leave</span>
          </button>
        </div>
      </section>

      {/* Low attendance warning (<75%) */}
      {isLowAttendance && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3"
        >
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-red-900">
              Attendance Warning: Below 75.00% Threshold ({formatPercent(overall.percentage)})
            </h3>
            <p className="text-xs sm:text-sm text-red-800">
              Your overall attendance is below the mandatory 75.00% college requirement. Attend
              upcoming Morning and Afternoon sessions regularly or submit valid medical leave
              documentation.
            </p>
          </div>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Overall Attendance"
          value={formatPercent(overall.percentage)}
          subtext={`${overall.presentSessions} present of ${overall.conductedSessions} conducted`}
          icon={TrendingUp}
          accent={overall.percentage < 75 ? 'red' : 'indigo'}
        />
        <StatCard
          label="Current Month (Dec)"
          value={formatPercent(currentMonth.percentage)}
          subtext={`${currentMonth.presentSessions} present · ${currentMonth.absentSessions} absent`}
          icon={Calendar}
          accent="navy"
        />
        <StatCard
          label="Previous Month (Nov)"
          value={formatPercent(prevMonth.percentage)}
          subtext={`${prevMonth.presentSessions} present · ${prevMonth.absentSessions} absent`}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Approved Leaves"
          value={overall.approvedLeaveSessions}
          subtext="Excluded from conducted denominator"
          icon={CalendarCheck}
          accent="blue"
        />
      </div>

      {/* Session Breakdown + Counts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Morning Session Rate"
          value={formatPercent(morning.percentage)}
          subtext={SESSION_TIMINGS.Morning.display}
          icon={Clock}
          accent="indigo"
        />
        <StatCard
          label="Afternoon Session Rate"
          value={formatPercent(afternoon.percentage)}
          subtext={SESSION_TIMINGS.Afternoon.display}
          icon={Clock}
          accent="navy"
        />
        <StatCard
          label="Present Sessions"
          value={overall.presentSessions}
          subtext="Counted across Morning & Afternoon"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Absent Sessions"
          value={overall.absentSessions}
          subtext="Unexcused conducted sessions"
          icon={XCircle}
          accent="red"
        />
      </div>

      {/* Monthly Attendance Calendar */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Monthly Attendance Calendar ({monthPrefix})
            </h3>
            <p className="text-xs text-slate-500">
              Each day shows Morning (M) and Afternoon (A) session indicators.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('student-history')}
            className="text-xs font-medium text-indigo-700 hover:underline self-start sm:self-auto"
          >
            Open Full Attendance Table →
          </button>
        </div>

        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {calendarDays.map((d) => {
            const dotColor = (st: string) => {
              if (st === 'Present') return 'bg-emerald-600 text-white';
              if (st === 'Absent') return 'bg-red-600 text-white';
              if (st === 'Approved Leave') return 'bg-blue-600 text-white';
              if (st === 'Holiday / Session Cancelled') return 'bg-slate-300 text-slate-700';
              return 'bg-slate-100 text-slate-500';
            };
            const isToday = d.dateStr === systemDate;
            return (
              <div
                key={d.dateStr}
                className={`rounded-lg border p-2 text-xs space-y-1.5 ${
                  isToday ? 'border-indigo-500 bg-indigo-50/40' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between font-mono">
                  <span className="font-semibold text-slate-800">{d.dayNum}</span>
                  {isToday && <span className="text-[10px] text-indigo-700 font-medium">Today</span>}
                </div>
                <div className="grid grid-cols-2 gap-1 font-mono text-[10px] text-center">
                  <span className={`rounded px-1 py-0.5 ${dotColor(d.mStatus)}`} title={`Morning: ${d.mStatus}`}>
                    M
                  </span>
                  <span className={`rounded px-1 py-0.5 ${dotColor(d.aStatus)}`} title={`Afternoon: ${d.aStatus}`}>
                    A
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-600 border-t border-slate-100">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" /> Present
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-red-600" /> Absent
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" /> Approved Leave
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-slate-300" /> Holiday / Cancelled
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-slate-100 border border-slate-300" /> Not Marked
          </span>
        </div>
      </section>
    </div>
  );
}

export function StudentHistoryPage() {
  const data = useStudentComputedData();
  const { calendarEvents } = useAttendance();
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedMonth, setSelectedMonth] = useState('12');

  if (!data) return null;
  const { myRecords } = data;
  const filterPrefix = `${selectedYear}-${selectedMonth}`;

  const uniqueDates = Array.from(
    new Set(
      myRecords
        .filter((r) => (selectedMonth === 'ALL' ? r.date.startsWith(selectedYear) : r.date.startsWith(filterPrefix)))
        .map((r) => r.date)
    )
  ).sort((a, b) => b.localeCompare(a));

  const filteredStats = calculateAttendanceStats(
    myRecords.filter((r) =>
      selectedMonth === 'ALL' ? r.date.startsWith(selectedYear) : r.date.startsWith(filterPrefix)
    ),
    calendarEvents
  );

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Session-by-Session Attendance History
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Filtered Rate: <span className="font-mono font-semibold text-slate-900">{formatPercent(filteredStats.percentage)}</span> ({filteredStats.presentSessions}/{filteredStats.conductedSessions} conducted sessions)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label="Filter month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:border-indigo-600"
          >
            <option value="12">December</option>
            <option value="11">November</option>
            <option value="ALL">All Months</option>
          </select>

          <select
            aria-label="Filter year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-mono text-slate-800 focus:outline-none focus:border-indigo-600"
          >
            <option value="2026">2026</option>
          </select>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {uniqueDates.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No session records found for the selected month and year.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-4 whitespace-nowrap">Date</th>
                  <th className="py-3 px-4 whitespace-nowrap">Day</th>
                  <th className="py-3 px-4 whitespace-nowrap">
                    Morning Session (9:30 AM – 1:10 PM)
                  </th>
                  <th className="py-3 pl-4 pr-5 whitespace-nowrap">
                    Afternoon Session (2:00 PM – 4:30 PM)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {uniqueDates.map((dateStr) => {
                  const morningRec = myRecords.find(
                    (r) => r.date === dateStr && r.session === 'Morning'
                  );
                  const afternoonRec = myRecords.find(
                    (r) => r.date === dateStr && r.session === 'Afternoon'
                  );
                  const morningStatus = resolveEffectiveStatus(
                    morningRec?.status,
                    dateStr,
                    'Morning',
                    calendarEvents
                  );
                  const afternoonStatus = resolveEffectiveStatus(
                    afternoonRec?.status,
                    dateStr,
                    'Afternoon',
                    calendarEvents
                  );
                  const dayName = new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', {
                    weekday: 'long',
                  });

                  return (
                    <tr key={dateStr} className="hover:bg-slate-50/70">
                      <td className="py-3.5 pl-5 pr-4 font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                        {dateStr}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{dayName}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <AttendanceStatusDisplay status={morningStatus} />
                      </td>
                      <td className="py-3.5 pl-4 pr-5 whitespace-nowrap">
                        <AttendanceStatusDisplay status={afternoonStatus} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export function StudentQRScannerPage() {
  const { currentUser, qrSessions, processStudentQRScan, navigate, showToast } = useAttendance();
  const student = currentUser?.role === 'student' ? currentUser.profile : null;

  const [tokenInput, setTokenInput] = useState('');
  const [gpsMode, setGpsMode] = useState<'on_campus' | 'off_campus' | 'denied' | 'browser'>('on_campus');
  const [browserCoords, setBrowserCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraMessage, setCameraMessage] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<QRScanOutcome | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeClassQR = useMemo(() => {
    if (!student) return null;
    return qrSessions.find(
      (q) => q.classId === student.classId && !q.isRevoked && Date.now() <= q.expiresAtMs
    );
  }, [qrSessions, student]);

  useEffect(() => {
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  if (!student) return null;

  const startCameraScanner = async () => {
    setCameraMessage(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraMessage('Browser camera API unavailable here. Use the token entry or active QR autofill below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setCameraMessage('Camera permission denied or no camera device detected. Use demo token entry below.');
    }
  };

  const requestRealGPS = () => {
    if (!navigator.geolocation) {
      showToast('error', 'Geolocation API not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBrowserCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setGpsMode('browser');
        showToast('success', 'Browser GPS coordinates captured.');
      },
      () => {
        setGpsMode('denied');
        showToast('error', 'Location permission denied by browser.');
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  const handleSubmitScan = (e: React.FormEvent) => {
    e.preventDefault();

    let permissionGranted = true;
    let latitude: number | undefined = COLLEGE_GEOFENCE.latitude + 0.00018; // ~20m inside radius
    let longitude: number | undefined = COLLEGE_GEOFENCE.longitude + 0.00012;

    if (gpsMode === 'denied') {
      permissionGranted = false;
      latitude = undefined;
      longitude = undefined;
    } else if (gpsMode === 'off_campus') {
      latitude = COLLEGE_GEOFENCE.latitude + 0.004; // ~440m away
      longitude = COLLEGE_GEOFENCE.longitude + 0.002;
    } else if (gpsMode === 'browser' && browserCoords) {
      latitude = browserCoords.lat;
      longitude = browserCoords.lon;
    }

    const res = processStudentQRScan({
      token: tokenInput,
      permissionGranted,
      latitude,
      longitude,
    });
    setOutcome(res);
  };

  if (outcome?.ok && outcome.receipt) {
    const r = outcome.receipt;
    return (
      <div className="max-w-lg mx-auto py-4">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm space-y-6">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600 text-white animate-check-pop">
            <svg viewBox="0 0 36 36" className="h-10 w-10 fill-none stroke-current" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 18.5l7 7 13-14" className="animate-draw-check" />
            </svg>
          </div>

          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Attendance Marked Successfully
            </h2>
            <p className="text-sm text-emerald-700 font-medium">
              Verified within campus geofence ({r.distanceMeters}m from {COLLEGE_GEOFENCE.name})
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm space-y-2.5">
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Student Name</span>
              <span className="font-medium text-slate-900">{r.studentName}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Roll Number</span>
              <span className="font-mono font-medium text-slate-900">{r.rollNumber}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Date</span>
              <span className="font-mono text-slate-900">{r.date}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Session</span>
              <span className="font-medium text-slate-900">{r.session} Session</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Attendance Status</span>
              <span className="font-semibold text-emerald-700">{r.status}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('student-dashboard')}
              className="flex-1 h-11 rounded-lg bg-slate-900 text-sm font-medium text-white hover:bg-slate-800"
            >
              View Updated Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                setOutcome(null);
                setTokenInput('');
              }}
              className="flex-1 h-11 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Scan Another QR
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Scan Session QR Code
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Valid for 5 minutes from generation · Scoped to {student.classId}
            </p>
          </div>
          <button
            type="button"
            onClick={startCameraScanner}
            className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Enable Camera</span>
          </button>
        </div>

        {cameraActive && (
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-950 aspect-video relative">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            <div className="absolute bottom-3 left-3 right-3 rounded-lg bg-slate-950/75 px-3 py-2 text-xs text-white">
              Camera preview active. Paste decoded QR token below if your browser lacks native BarcodeDetector.
            </div>
          </div>
        )}

        {cameraMessage && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
            {cameraMessage}
          </p>
        )}

        {outcome && !outcome.ok && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
            <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-900">{outcome.errorTitle}</p>
              <p className="text-xs text-red-800 mt-0.5">{outcome.errorMessage}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmitScan} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="qr-token-input" className="text-sm font-medium text-slate-700">
                Session QR Token
              </label>
              {activeClassQR ? (
                <button
                  type="button"
                  onClick={() => setTokenInput(activeClassQR.token)}
                  className="text-xs font-medium text-indigo-700 hover:underline"
                >
                  Fill Active {activeClassQR.session} QR Token
                </button>
              ) : (
                <span className="text-xs text-slate-400">No active QR for {student.classId}</span>
              )}
            </div>
            <div className="relative">
              <QrCode className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="qr-token-input"
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="SSAMS-CSE-2A-M-20261216-XXXXXX"
                className="w-full h-11 rounded-lg border border-slate-300 pl-9 pr-3 text-sm font-mono text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>
          </div>

          {/* Location Verification Control */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                <MapPin className="h-4 w-4 text-indigo-600" />
                <span>Campus Geofence Verification (100m Radius)</span>
              </div>
              <button
                type="button"
                onClick={requestRealGPS}
                className="text-xs font-medium text-indigo-700 hover:underline"
              >
                Use Browser GPS
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'on_campus' as const, label: 'On Campus (~24m)' },
                { id: 'off_campus' as const, label: 'Outside (~490m)' },
                { id: 'denied' as const, label: 'Deny Permission' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGpsMode(opt.id)}
                  className={`h-9 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                    gpsMode === opt.id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <p className="text-xs text-slate-500 font-mono">
              College Anchor: {COLLEGE_GEOFENCE.latitude}° N, {COLLEGE_GEOFENCE.longitude}° E · Max{' '}
              {COLLEGE_GEOFENCE.radiusMeters}m
            </p>
          </div>

          <button
            type="submit"
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            <ScanLine className="h-4 w-4" />
            <span>Verify Location & Mark Attendance</span>
          </button>
        </form>
      </div>

      {/* Right info & anti-proxy architecture panel */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Active QR Sessions for {student.classId}
          </h3>
          {qrSessions.filter((q) => q.classId === student.classId).length === 0 ? (
            <p className="text-xs text-slate-500 leading-relaxed">
              No QR session has been generated yet for {student.classId}. Log in as Class Incharge
              for {student.classId} (`incharge.cse2a@college.edu`) to generate a 5-minute QR code,
              then return here to scan it.
            </p>
          ) : (
            <div className="space-y-2">
              {qrSessions
                .filter((q) => q.classId === student.classId)
                .slice(0, 4)
                .map((q) => {
                  const expired = q.isRevoked || Date.now() > q.expiresAtMs;
                  return (
                    <div
                      key={q.id}
                      className="rounded-lg border border-slate-200 p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold text-slate-900">{q.token}</span>
                        <span className={expired ? 'text-red-600 font-medium' : 'text-emerald-700 font-medium'}>
                          {q.isRevoked ? 'Replaced' : expired ? 'Expired' : 'Active'}
                        </span>
                      </div>
                      <p className="text-slate-500">
                        {q.date} · {q.session} Session · Issued by {q.createdBy}
                      </p>
                      <button
                        type="button"
                        onClick={() => setTokenInput(q.token)}
                        className="text-indigo-700 font-medium hover:underline"
                      >
                        Test this token
                      </button>
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-5 space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
            <ShieldAlert className="h-4 w-4 text-amber-700" />
            <span>Prototype Anti-Proxy Architecture Note</span>
          </div>
          <p className="text-xs text-amber-900 leading-relaxed">
            This frontend prototype verifies 5-minute expiry, token revocation, duplicate session
            locks, and 100m GPS distance. Because screenshots of QR codes and client GPS coordinates
            can be spoofed on frontend-only apps, production deployment requires server-signed
            rotating short-lived tokens, device attestation, IP/Wi-Fi BSSID checks, and rate
            limiting.
          </p>
        </div>
      </div>
    </div>
  );
}

export function StudentLeaveRequestsPage() {
  const data = useStudentComputedData();
  const { submitLeaveRequest, systemDate } = useAttendance();
  const [fromDate, setFromDate] = useState(systemDate);
  const [toDate, setToDate] = useState(systemDate);
  const [sessions, setSessions] = useState<'Both' | SessionType>('Both');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!data) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitLeaveRequest({ fromDate, toDate, sessions, reason });
    if (!res.ok) {
      setError(res.error ?? 'Could not submit leave request.');
    } else {
      setError(null);
      setReason('');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Submit Leave Request
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Approved Leave is excluded from your attendance denominator per college policy.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="lv-from" className="block text-xs font-medium text-slate-700 mb-1">
                From Date
              </label>
              <input
                id="lv-from"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono"
              />
            </div>
            <div>
              <label htmlFor="lv-to" className="block text-xs font-medium text-slate-700 mb-1">
                To Date
              </label>
              <input
                id="lv-to"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lv-sess" className="block text-xs font-medium text-slate-700 mb-1">
              Session(s)
            </label>
            <select
              id="lv-sess"
              value={sessions}
              onChange={(e) => setSessions(e.target.value as 'Both' | SessionType)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="Both">Both Sessions (Full Day)</option>
              <option value="Morning">Morning Session Only</option>
              <option value="Afternoon">Afternoon Session Only</option>
            </select>
          </div>

          <div>
            <label htmlFor="lv-reason" className="block text-xs font-medium text-slate-700 mb-1">
              Reason
            </label>
            <textarea
              id="lv-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Medical, academic event, or family emergency..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-none focus:border-indigo-600"
            />
          </div>

          <button
            type="submit"
            className="w-full h-10 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Submit Leave Request
          </button>
        </form>
      </section>

      <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-display text-base font-semibold text-slate-900">
            My Leave History ({data.myLeaves.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-200">
          {data.myLeaves.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">No leave requests submitted yet.</p>
          ) : (
            data.myLeaves.map((lv) => (
              <div key={lv.id} className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs font-semibold text-slate-900">
                    {lv.id} · {lv.fromDate} to {lv.toDate} ({lv.sessions})
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      lv.status === 'Approved'
                        ? 'text-emerald-700'
                        : lv.status === 'Rejected'
                          ? 'text-red-700'
                          : 'text-amber-700'
                    }`}
                  >
                    {lv.status}
                  </span>
                </div>
                <p className="text-sm text-slate-700">{lv.reason}</p>
                {lv.reviewNote && (
                  <p className="text-xs text-slate-500">
                    Reviewer ({lv.reviewedBy}): {lv.reviewNote}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
