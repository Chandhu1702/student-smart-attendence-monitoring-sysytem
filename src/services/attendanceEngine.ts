import {
  AttendanceRecord,
  AttendanceStatsSummary,
  AttendanceStatus,
  CollegeCalendarEvent,
  SessionType,
} from '../types/attendance';

export const COLLEGE_GEOFENCE = {
  name: 'Northbridge Institute of Technology · CSE Block',
  latitude: 12.9716,
  longitude: 77.5946,
  radiusMeters: 100,
};

export const SESSION_TIMINGS: Record<
  SessionType,
  { label: string; startHour: number; startMinute: number; endHour: number; endMinute: number; display: string }
> = {
  Morning: {
    label: 'Morning Session',
    startHour: 9,
    startMinute: 30,
    endHour: 13,
    endMinute: 10,
    display: '9:30 AM – 1:10 PM',
  },
  Afternoon: {
    label: 'Afternoon Session',
    startHour: 14,
    startMinute: 0,
    endHour: 16,
    endMinute: 30,
    display: '2:00 PM – 4:30 PM',
  },
};

/**
 * Computes exact days in a given month (1-12), handling leap years dynamically.
 */
export function getDaysInMonth(year: number, month1Based: number): number {
  return new Date(year, month1Based, 0).getDate();
}

/**
 * Returns true ONLY if dateStr (YYYY-MM-DD) falls on the last two calendar days
 * of its month (e.g. 29/30 for 30-day months, 30/31 for 31-day months,
 * 27/28 for regular Feb, 28/29 for leap-year Feb).
 */
export function isLastTwoDaysOfMonth(dateStr: string): {
  allowed: boolean;
  day: number;
  daysInMonth: number;
  windowLabel: string;
} {
  const [yStr, mStr, dStr] = dateStr.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);

  if (!year || !month || !day) {
    return { allowed: false, day: 0, daysInMonth: 30, windowLabel: '' };
  }

  const daysInMonth = getDaysInMonth(year, month);
  const allowed = day >= daysInMonth - 1 && day <= daysInMonth;
  const monthName = new Date(year, month - 1, 1).toLocaleString('en-US', { month: 'short' });
  return {
    allowed,
    day,
    daysInMonth,
    windowLabel: `${monthName} ${daysInMonth - 1}–${daysInMonth}, ${year}`,
  };
}

export function isWithinSessionWindow(session: SessionType, now: Date = new Date()): boolean {
  const cfg = SESSION_TIMINGS[session];
  const mins = now.getHours() * 60 + now.getMinutes();
  const start = cfg.startHour * 60 + cfg.startMinute;
  const end = cfg.endHour * 60 + cfg.endMinute;
  return mins >= start && mins <= end;
}

/**
 * Haversine distance in metres between two GPS coordinates.
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Checks whether a calendar event cancels a date/session.
 */
export function getCalendarOverride(
  date: string,
  session: SessionType,
  calendarEvents: CollegeCalendarEvent[]
): CollegeCalendarEvent | undefined {
  return calendarEvents.find((ev) => {
    if (ev.date !== date) return false;
    if (ev.type === 'Public Holiday' || ev.type === 'College Holiday') return true;
    if (ev.type === 'Cancelled Session') {
      return !ev.affectedSession || ev.affectedSession === 'Both' || ev.affectedSession === session;
    }
    return false;
  });
}

/**
 * Resolves effective attendance status considering College Calendar holidays/cancelled sessions.
 */
export function resolveEffectiveStatus(
  recordStatus: AttendanceStatus | undefined,
  date: string,
  session: SessionType,
  calendarEvents: CollegeCalendarEvent[]
): AttendanceStatus {
  if (getCalendarOverride(date, session, calendarEvents)) {
    return 'Holiday / Session Cancelled';
  }
  return recordStatus ?? 'Not Marked';
}

/**
 * Computes attendance summary strictly using:
 * Attendance Percentage = (Present Sessions / Total Conducted Sessions) * 100
 * Excludes Holiday / Session Cancelled, Approved Leave, and Not Marked from denominator.
 */
export function calculateAttendanceStats(
  records: AttendanceRecord[],
  calendarEvents: CollegeCalendarEvent[] = []
): AttendanceStatsSummary {
  let presentSessions = 0;
  let absentSessions = 0;
  let approvedLeaveSessions = 0;
  let holidayCancelledSessions = 0;
  let notMarkedSessions = 0;

  for (const rec of records) {
    const status = resolveEffectiveStatus(rec.status, rec.date, rec.session, calendarEvents);
    if (status === 'Present') {
      presentSessions += 1;
    } else if (status === 'Absent') {
      absentSessions += 1;
    } else if (status === 'Approved Leave') {
      approvedLeaveSessions += 1;
    } else if (status === 'Holiday / Session Cancelled') {
      holidayCancelledSessions += 1;
    } else {
      notMarkedSessions += 1;
    }
  }

  const conductedSessions = presentSessions + absentSessions;
  const percentage =
    conductedSessions > 0
      ? Number(((presentSessions / conductedSessions) * 100).toFixed(2))
      : 100.0;

  return {
    presentSessions,
    absentSessions,
    approvedLeaveSessions,
    holidayCancelledSessions,
    notMarkedSessions,
    conductedSessions,
    percentage,
  };
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function generateQrTokenString(classId: string, session: SessionType, date: string): string {
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  const compactDate = date.replace(/-/g, '');
  const sessionCode = session === 'Morning' ? 'M' : 'A';
  return `SSAMS-${classId.toUpperCase()}-${sessionCode}-${compactDate}-${randomPart}`;
}

export function exportRowsToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join(
    '\n'
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
