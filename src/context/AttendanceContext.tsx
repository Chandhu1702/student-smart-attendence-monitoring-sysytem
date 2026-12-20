import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_ATTENDANCE_RECORDS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CLASSES,
  INITIAL_CORRECTION_REQUESTS,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_PARENT_NOTIFICATIONS,
  INITIAL_STAFF,
  INITIAL_STUDENTS,
  SYSTEM_TODAY,
} from '../data/mockData';
import {
  calculateDistanceMeters,
  COLLEGE_GEOFENCE,
  generateQrTokenString,
  getCalendarOverride,
  isLastTwoDaysOfMonth,
  isWithinSessionWindow,
} from '../services/attendanceEngine';
import {
  AttendanceRecord,
  AttendanceStatus,
  AuditLogEntry,
  AuthUser,
  CalendarEventType,
  ClassGroup,
  CollegeCalendarEvent,
  CorrectionRequest,
  LeaveRequest,
  PageId,
  ParentNotification,
  QRSessionToken,
  SessionType,
  StaffProfile,
  StudentProfile,
  UserRole,
} from '../types/attendance';

export interface QRScanOutcome {
  ok: boolean;
  errorTitle?: string;
  errorMessage?: string;
  receipt?: {
    studentName: string;
    rollNumber: string;
    className: string;
    date: string;
    session: SessionType;
    status: AttendanceStatus;
    distanceMeters: number;
    timestamp: string;
  };
}

interface ToastState {
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AttendanceContextValue {
  currentUser: AuthUser | null;
  currentPage: PageId;
  systemDate: string;
  demoTimingOverride: boolean;
  classes: ClassGroup[];
  staff: StaffProfile[];
  students: StudentProfile[];
  attendanceRecords: AttendanceRecord[];
  qrSessions: QRSessionToken[];
  leaveRequests: LeaveRequest[];
  correctionRequests: CorrectionRequest[];
  auditLogs: AuditLogEntry[];
  calendarEvents: CollegeCalendarEvent[];
  parentNotifications: ParentNotification[];
  toast: ToastState | null;
  isEditingAllowedToday: ReturnType<typeof isLastTwoDaysOfMonth>;

  setSystemDate: (date: string) => void;
  setDemoTimingOverride: (enabled: boolean) => void;
  clearToast: () => void;
  showToast: (type: ToastState['type'], message: string) => void;
  navigate: (page: PageId) => void;

  loginStudent: (rollNumber: string, password: string) => { ok: boolean; error?: string };
  loginStaff: (
    email: string,
    password: string,
    expectedRole: 'incharge' | 'hod'
  ) => { ok: boolean; error?: string };
  registerIncharge: (payload: {
    name: string;
    email: string;
    facultyCode: string;
    phone: string;
    assignedClassId: string;
    password: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;

  generateQRSession: (classId: string, session: SessionType) => QRSessionToken;
  processStudentQRScan: (payload: {
    token: string;
    permissionGranted: boolean;
    latitude?: number;
    longitude?: number;
  }) => QRScanOutcome;

  updateAttendanceStatus: (payload: {
    studentId: string;
    date: string;
    session: SessionType;
    newStatus: AttendanceStatus;
    reason: string;
  }) => { ok: boolean; error?: string };

  submitLeaveRequest: (payload: {
    fromDate: string;
    toDate: string;
    sessions: 'Both' | SessionType;
    reason: string;
  }) => { ok: boolean; error?: string };
  reviewLeaveRequest: (
    leaveId: string,
    decision: 'Approved' | 'Rejected',
    reviewNote: string
  ) => void;

  submitCorrectionRequest: (payload: {
    studentId: string;
    date: string;
    session: SessionType;
    requestedStatus: AttendanceStatus;
    reason: string;
  }) => { ok: boolean; error?: string };
  reviewCorrectionRequest: (
    correctionId: string,
    decision: 'Approved' | 'Rejected'
  ) => void;

  addCalendarEvent: (payload: {
    date: string;
    title: string;
    type: CalendarEventType;
    affectedSession: 'Both' | SessionType;
    description: string;
  }) => void;

  resendParentNotification: (notificationId: string) => void;
}

const AttendanceContext = createContext<AttendanceContextValue | null>(null);

const ROLE_ALLOWED_PAGES: Record<UserRole, PageId[]> = {
  student: [
    'student-dashboard',
    'student-history',
    'student-qr',
    'student-leaves',
    'college-calendar',
    'profile-settings',
  ],
  incharge: [
    'incharge-dashboard',
    'student-management',
    'qr-generator',
    'attendance-management',
    'attendance-correction',
    'class-reports',
    'leave-management',
    'college-calendar',
    'notifications',
    'profile-settings',
  ],
  hod: [
    'hod-dashboard',
    'department-management',
    'incharge-management',
    'student-management',
    'correction-approval',
    'audit-logs',
    'college-calendar',
    'leave-management',
    'notifications',
    'reports-analytics',
    'profile-settings',
  ],
};

function getDefaultPageForRole(role: UserRole): PageId {
  if (role === 'student') return 'student-dashboard';
  if (role === 'incharge') return 'incharge-dashboard';
  return 'hod-dashboard';
}

export function isPageAllowedForRole(page: PageId, role: UserRole): boolean {
  return ROLE_ALLOWED_PAGES[role].includes(page);
}

export function AttendanceProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [currentPage, setCurrentPage] = useState<PageId>('login');
  const [systemDate, setSystemDate] = useState<string>(SYSTEM_TODAY);
  const [demoTimingOverride, setDemoTimingOverride] = useState<boolean>(true);

  const [classes, setClasses] = useState<ClassGroup[]>(INITIAL_CLASSES);
  const [staff, setStaff] = useState<StaffProfile[]>(INITIAL_STAFF);
  const [students] = useState<StudentProfile[]>(INITIAL_STUDENTS);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(
    INITIAL_ATTENDANCE_RECORDS
  );
  const [qrSessions, setQrSessions] = useState<QRSessionToken[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [correctionRequests, setCorrectionRequests] = useState<CorrectionRequest[]>(
    INITIAL_CORRECTION_REQUESTS
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [calendarEvents, setCalendarEvents] = useState<CollegeCalendarEvent[]>(
    INITIAL_CALENDAR_EVENTS
  );
  const [parentNotifications, setParentNotifications] = useState<ParentNotification[]>(
    INITIAL_PARENT_NOTIFICATIONS
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  const isEditingAllowedToday = useMemo(() => isLastTwoDaysOfMonth(systemDate), [systemDate]);

  const clearToast = () => setToast(null);

  const showToast = (type: ToastState['type'], message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  };

  const navigate = (page: PageId) => {
    if (!currentUser) {
      if (page === 'login' || page === 'register') {
        setCurrentPage(page);
      } else {
        setCurrentPage('login');
      }
      return;
    }

    if (page === 'login' || page === 'register') {
      setCurrentPage(getDefaultPageForRole(currentUser.role));
      return;
    }

    if (!isPageAllowedForRole(page, currentUser.role)) {
      showToast('error', 'Access denied: your current role is not authorized for that page.');
      return;
    }
    setCurrentPage(page);
  };

  const loginStudent = (rollNumber: string, password: string) => {
    const found = students.find(
      (s) => s.rollNumber.toLowerCase() === rollNumber.trim().toLowerCase()
    );
    if (!found || found.password !== password) {
      return { ok: false, error: 'Invalid student roll number or password.' };
    }
    setCurrentUser({ role: 'student', profile: found });
    setCurrentPage('student-dashboard');
    showToast('success', `Welcome back, ${found.name} (${found.rollNumber}).`);
    return { ok: true };
  };

  const loginStaff = (email: string, password: string, expectedRole: 'incharge' | 'hod') => {
    const found = staff.find(
      (st) => st.email.toLowerCase() === email.trim().toLowerCase() && st.role === expectedRole
    );
    if (!found || found.password !== password) {
      return {
        ok: false,
        error:
          expectedRole === 'hod'
            ? 'Invalid HOD email or password.'
            : 'Invalid Class Incharge email or password.',
      };
    }
    setCurrentUser({ role: found.role, profile: found });
    setCurrentPage(getDefaultPageForRole(found.role));
    showToast('success', `Signed in as ${found.name}.`);
    return { ok: true };
  };

  const registerIncharge = (payload: {
    name: string;
    email: string;
    facultyCode: string;
    phone: string;
    assignedClassId: string;
    password: string;
  }) => {
    const emailExists = staff.some(
      (s) => s.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (emailExists) {
      return { ok: false, error: 'A faculty account with this email already exists.' };
    }

    const newId = `STAFF-INC-${staff.length + 10}`;
    const newStaff: StaffProfile = {
      id: newId,
      facultyCode: payload.facultyCode.trim().toUpperCase(),
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      role: 'incharge',
      department: 'CSE',
      assignedClassId: payload.assignedClassId,
      phone: payload.phone.trim(),
      designation: 'Assistant Professor · Class Incharge',
    };

    setStaff((prev) => [...prev, newStaff]);
    setClasses((prev) =>
      prev.map((cls) =>
        cls.id === payload.assignedClassId ? { ...cls, inchargeId: newId } : cls
      )
    );
    setCurrentUser({ role: 'incharge', profile: newStaff });
    setCurrentPage('incharge-dashboard');
    showToast('success', `Registered Class Incharge account for ${payload.assignedClassId}.`);
    return { ok: true };
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentPage('login');
  };

  const createAbsentNotificationIfNeeded = (
    student: StudentProfile,
    date: string,
    session: SessionType
  ) => {
    const newNotif: ParentNotification = {
      id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      studentName: student.name,
      rollNumber: student.rollNumber,
      classId: student.classId,
      date,
      session,
      message: `Dear ${student.parentName}, your ward ${student.name} (${student.rollNumber}) was marked Absent for the ${session} session on ${date}.`,
      status: 'Sent (Demo)',
      createdAt: `${systemDate} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    };
    setParentNotifications((prev) => [newNotif, ...prev]);
  };

  const generateQRSession = (classId: string, session: SessionType): QRSessionToken => {
    const now = Date.now();
    const cls = classes.find((c) => c.id === classId);
    const token = generateQrTokenString(classId, session, systemDate);

    const newSession: QRSessionToken = {
      id: `QR-${now}`,
      token,
      classId,
      className: cls?.name ?? classId,
      date: systemDate,
      session,
      createdBy:
        currentUser?.role === 'incharge' || currentUser?.role === 'hod'
          ? currentUser.profile.name
          : 'Faculty',
      createdAtMs: now,
      expiresAtMs: now + 5 * 60 * 1000, // Strictly 5 minutes
      isRevoked: false,
      scannedStudentIds: [],
    };

    setQrSessions((prev) => [
      newSession,
      ...prev.map((q) =>
        q.classId === classId && q.session === session && q.date === systemDate
          ? { ...q, isRevoked: true }
          : q
      ),
    ]);

    showToast('success', `Generated 5-minute QR token for ${classId} (${session}).`);
    return newSession;
  };

  const processStudentQRScan = (payload: {
    token: string;
    permissionGranted: boolean;
    latitude?: number;
    longitude?: number;
  }): QRScanOutcome => {
    if (!currentUser || currentUser.role !== 'student') {
      return {
        ok: false,
        errorTitle: 'Unauthorized Role',
        errorMessage: 'Only logged-in students can scan session QR codes.',
      };
    }

    const student = currentUser.profile;

    if (!payload.permissionGranted || payload.latitude == null || payload.longitude == null) {
      return {
        ok: false,
        errorTitle: 'Location Permission Denied',
        errorMessage:
          'GPS access is required to verify campus presence within 100 metres. Enable location permission or select a GPS test coordinate.',
      };
    }

    const distance = calculateDistanceMeters(
      payload.latitude,
      payload.longitude,
      COLLEGE_GEOFENCE.latitude,
      COLLEGE_GEOFENCE.longitude
    );

    if (distance > COLLEGE_GEOFENCE.radiusMeters) {
      return {
        ok: false,
        errorTitle: 'Outside Campus Geofence',
        errorMessage: `Your detected location is ${distance}m away from ${COLLEGE_GEOFENCE.name}, exceeding the ${COLLEGE_GEOFENCE.radiusMeters}m permitted radius.`,
      };
    }

    const cleanToken = payload.token.trim();
    const matchedQR = qrSessions.find((q) => q.token === cleanToken);

    if (!matchedQR) {
      return {
        ok: false,
        errorTitle: 'Invalid QR Token',
        errorMessage: 'The scanned token does not match any active or issued session QR code.',
      };
    }

    if (matchedQR.isRevoked) {
      return {
        ok: false,
        errorTitle: 'Superseded QR Token',
        errorMessage: 'A newer QR code was generated for this session. Please scan the latest QR.',
      };
    }

    if (Date.now() > matchedQR.expiresAtMs) {
      return {
        ok: false,
        errorTitle: 'QR Code Expired',
        errorMessage: 'This QR code exceeded its 5-minute validity window and can no longer be used.',
      };
    }

    if (!demoTimingOverride && !isWithinSessionWindow(matchedQR.session)) {
      return {
        ok: false,
        errorTitle: 'Outside Session Timing',
        errorMessage: `Attendance can only be marked during active ${matchedQR.session} session hours.`,
      };
    }

    if (matchedQR.classId !== student.classId) {
      return {
        ok: false,
        errorTitle: 'Class Mismatch',
        errorMessage: `This QR belongs to ${matchedQR.classId}. You are enrolled in ${student.classId}.`,
      };
    }

    if (getCalendarOverride(matchedQR.date, matchedQR.session, calendarEvents)) {
      return {
        ok: false,
        errorTitle: 'Session Cancelled / Holiday',
        errorMessage: 'This session is marked as a Holiday or Cancelled in the College Calendar.',
      };
    }

    const existingRecord = attendanceRecords.find(
      (r) =>
        r.studentId === student.id &&
        r.date === matchedQR.date &&
        r.session === matchedQR.session
    );

    if (
      matchedQR.scannedStudentIds.includes(student.id) ||
      (existingRecord && existingRecord.status !== 'Not Marked')
    ) {
      return {
        ok: false,
        errorTitle: 'Duplicate Attendance Blocked',
        errorMessage: `Attendance is already recorded (${existingRecord?.status ?? 'Present'}) for ${matchedQR.date} · ${matchedQR.session} session.`,
      };
    }

    const timestampStr = `${matchedQR.date} ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    setQrSessions((prev) =>
      prev.map((q) =>
        q.id === matchedQR.id
          ? { ...q, scannedStudentIds: [...q.scannedStudentIds, student.id] }
          : q
      )
    );

    setAttendanceRecords((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.studentId === student.id &&
          r.date === matchedQR.date &&
          r.session === matchedQR.session
      );
      const updatedRecord: AttendanceRecord = {
        id: idx >= 0 ? prev[idx].id : `ATT-${student.id}-${matchedQR.date}-${matchedQR.session}`,
        studentId: student.id,
        classId: student.classId,
        date: matchedQR.date,
        session: matchedQR.session,
        status: 'Present',
        markedAt: timestampStr,
        markedBy: 'QR Self-Scan',
        method: 'QR',
      };
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updatedRecord;
        return copy;
      }
      return [...prev, updatedRecord];
    });

    return {
      ok: true,
      receipt: {
        studentName: student.name,
        rollNumber: student.rollNumber,
        className: matchedQR.className,
        date: matchedQR.date,
        session: matchedQR.session,
        status: 'Present',
        distanceMeters: distance,
        timestamp: timestampStr,
      },
    };
  };

  const updateAttendanceStatus = (payload: {
    studentId: string;
    date: string;
    session: SessionType;
    newStatus: AttendanceStatus;
    reason: string;
  }) => {
    if (!currentUser || currentUser.role === 'student') {
      return { ok: false, error: 'Students cannot modify attendance records.' };
    }

    const student = students.find((s) => s.id === payload.studentId);
    if (!student) {
      return { ok: false, error: 'Student not found.' };
    }

    if (
      currentUser.role === 'incharge' &&
      currentUser.profile.assignedClassId !== student.classId
    ) {
      return { ok: false, error: 'Class Incharge can only modify students in their assigned class.' };
    }

    if (!isEditingAllowedToday.allowed) {
      return {
        ok: false,
        error: 'Attendance editing is allowed only during the last two days of the month.',
      };
    }

    const existing = attendanceRecords.find(
      (r) =>
        r.studentId === payload.studentId &&
        r.date === payload.date &&
        r.session === payload.session
    );
    const previousStatus: AttendanceStatus = existing?.status ?? 'Not Marked';

    const nowTime = `${systemDate} ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    setAttendanceRecords((prev) => {
      const idx = prev.findIndex(
        (r) =>
          r.studentId === payload.studentId &&
          r.date === payload.date &&
          r.session === payload.session
      );
      const nextRec: AttendanceRecord = {
        id:
          idx >= 0
            ? prev[idx].id
            : `ATT-${payload.studentId}-${payload.date}-${payload.session}`,
        studentId: payload.studentId,
        classId: student.classId,
        date: payload.date,
        session: payload.session,
        status: payload.newStatus,
        markedAt: nowTime,
        markedBy: currentUser.profile.name,
        method: 'Manual',
      };
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = nextRec;
        return copy;
      }
      return [...prev, nextRec];
    });

    const newLog: AuditLogEntry = {
      id: `AUD-${Date.now()}-${Math.floor(Math.random() * 100)}`,
      studentRollNumber: student.rollNumber,
      studentName: student.name,
      classId: student.classId,
      date: payload.date,
      session: payload.session,
      previousStatus,
      newStatus: payload.newStatus,
      editedBy: currentUser.profile.name,
      userRole: currentUser.role === 'hod' ? 'HOD' : 'Class Incharge',
      timestamp: nowTime,
      reason: payload.reason.trim() || 'Authorized attendance update',
    };
    setAuditLogs((prev) => [newLog, ...prev]);

    if (payload.newStatus === 'Absent' && previousStatus !== 'Absent') {
      createAbsentNotificationIfNeeded(student, payload.date, payload.session);
    }

    showToast(
      'success',
      `Updated ${student.rollNumber} (${payload.session}) to ${payload.newStatus}.`
    );
    return { ok: true };
  };

  const submitLeaveRequest = (payload: {
    fromDate: string;
    toDate: string;
    sessions: 'Both' | SessionType;
    reason: string;
  }) => {
    if (!currentUser || currentUser.role !== 'student') {
      return { ok: false, error: 'Only students can submit leave requests.' };
    }
    if (!payload.fromDate || !payload.toDate || payload.toDate < payload.fromDate) {
      return { ok: false, error: 'Please select a valid date range.' };
    }
    if (payload.reason.trim().length < 5) {
      return { ok: false, error: 'Please enter a brief reason (minimum 5 characters).' };
    }

    const st = currentUser.profile;
    const newLeave: LeaveRequest = {
      id: `LV-${leaveRequests.length + 101}`,
      studentId: st.id,
      rollNumber: st.rollNumber,
      studentName: st.name,
      classId: st.classId,
      fromDate: payload.fromDate,
      toDate: payload.toDate,
      sessions: payload.sessions,
      reason: payload.reason.trim(),
      status: 'Pending',
      submittedAt: `${systemDate} ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
    };

    setLeaveRequests((prev) => [newLeave, ...prev]);
    showToast('success', 'Leave request submitted for Class Incharge review.');
    return { ok: true };
  };

  const reviewLeaveRequest = (
    leaveId: string,
    decision: 'Approved' | 'Rejected',
    reviewNote: string
  ) => {
    if (!currentUser || currentUser.role === 'student') return;
    const target = leaveRequests.find((l) => l.id === leaveId);
    if (!target) return;

    setLeaveRequests((prev) =>
      prev.map((l) =>
        l.id === leaveId
          ? {
              ...l,
              status: decision,
              reviewedBy: currentUser.profile.name,
              reviewNote: reviewNote.trim() || `${decision} by ${currentUser.profile.name}`,
            }
          : l
      )
    );

    if (decision === 'Approved') {
      // Apply Approved Leave across the requested date range & sessions
      const sessionsToMark: SessionType[] =
        target.sessions === 'Both' ? ['Morning', 'Afternoon'] : [target.sessions];

      const start = new Date(target.fromDate);
      const end = new Date(target.toDate);
      const affectedDates: string[] = [];
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        affectedDates.push(d.toISOString().slice(0, 10));
      }

      setAttendanceRecords((prev) => {
        const next = [...prev];
        for (const dt of affectedDates) {
          for (const sess of sessionsToMark) {
            const idx = next.findIndex(
              (r) => r.studentId === target.studentId && r.date === dt && r.session === sess
            );
            const rec: AttendanceRecord = {
              id: idx >= 0 ? next[idx].id : `ATT-${target.studentId}-${dt}-${sess}`,
              studentId: target.studentId,
              classId: target.classId,
              date: dt,
              session: sess,
              status: 'Approved Leave',
              markedAt: `${systemDate}`,
              markedBy: currentUser.profile.name,
              method: 'Leave',
            };
            if (idx >= 0) {
              next[idx] = rec;
            } else {
              next.push(rec);
            }
          }
        }
        return next;
      });
    }

    showToast('success', `Leave request ${leaveId} marked as ${decision}.`);
  };

  const submitCorrectionRequest = (payload: {
    studentId: string;
    date: string;
    session: SessionType;
    requestedStatus: AttendanceStatus;
    reason: string;
  }) => {
    if (!currentUser || currentUser.role !== 'incharge') {
      return { ok: false, error: 'Only Class Incharges can submit correction requests.' };
    }
    const st = students.find((s) => s.id === payload.studentId);
    if (!st || st.classId !== currentUser.profile.assignedClassId) {
      return { ok: false, error: 'You can only request corrections for your assigned class.' };
    }
    if (payload.reason.trim().length < 5) {
      return { ok: false, error: 'Please provide a clear reason for the correction request.' };
    }

    const existing = attendanceRecords.find(
      (r) => r.studentId === st.id && r.date === payload.date && r.session === payload.session
    );

    const newReq: CorrectionRequest = {
      id: `COR-${correctionRequests.length + 201}`,
      studentId: st.id,
      rollNumber: st.rollNumber,
      studentName: st.name,
      classId: st.classId,
      date: payload.date,
      session: payload.session,
      previousStatus: existing?.status ?? 'Not Marked',
      requestedStatus: payload.requestedStatus,
      reason: payload.reason.trim(),
      requestedBy: currentUser.profile.name,
      requestedById: currentUser.profile.id,
      requestedAt: `${systemDate} ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      status: 'Pending',
    };

    setCorrectionRequests((prev) => [newReq, ...prev]);
    showToast('success', `Correction request ${newReq.id} sent to HOD for approval.`);
    return { ok: true };
  };

  const reviewCorrectionRequest = (
    correctionId: string,
    decision: 'Approved' | 'Rejected'
  ) => {
    if (!currentUser || currentUser.role !== 'hod') return;
    const req = correctionRequests.find((c) => c.id === correctionId);
    if (!req || req.status !== 'Pending') return;

    const nowTime = `${systemDate} ${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    setCorrectionRequests((prev) =>
      prev.map((c) =>
        c.id === correctionId
          ? {
              ...c,
              status: decision,
              reviewedBy: currentUser.profile.name,
              reviewedAt: nowTime,
            }
          : c
      )
    );

    if (decision === 'Approved') {
      setAttendanceRecords((prev) => {
        const idx = prev.findIndex(
          (r) =>
            r.studentId === req.studentId &&
            r.date === req.date &&
            r.session === req.session
        );
        const updated: AttendanceRecord = {
          id: idx >= 0 ? prev[idx].id : `ATT-${req.studentId}-${req.date}-${req.session}`,
          studentId: req.studentId,
          classId: req.classId,
          date: req.date,
          session: req.session,
          status: req.requestedStatus,
          markedAt: nowTime,
          markedBy: currentUser.profile.name,
          method: 'Manual',
        };
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = updated;
          return copy;
        }
        return [...prev, updated];
      });

      const auditEntry: AuditLogEntry = {
        id: `AUD-${Date.now()}`,
        studentRollNumber: req.rollNumber,
        studentName: req.studentName,
        classId: req.classId,
        date: req.date,
        session: req.session,
        previousStatus: req.previousStatus,
        newStatus: req.requestedStatus,
        editedBy: currentUser.profile.name,
        userRole: 'HOD',
        timestamp: nowTime,
        reason: `Approved correction ${req.id}: ${req.reason}`,
      };
      setAuditLogs((prev) => [auditEntry, ...prev]);

      if (req.requestedStatus === 'Absent') {
        const st = students.find((s) => s.id === req.studentId);
        if (st) createAbsentNotificationIfNeeded(st, req.date, req.session);
      }
    }

    showToast('success', `Correction request ${req.id} ${decision.toLowerCase()}.`);
  };

  const addCalendarEvent = (payload: {
    date: string;
    title: string;
    type: CalendarEventType;
    affectedSession: 'Both' | SessionType;
    description: string;
  }) => {
    if (!currentUser || currentUser.role === 'student') return;
    const newEvent: CollegeCalendarEvent = {
      id: `CAL-${Date.now()}`,
      date: payload.date,
      title: payload.title.trim(),
      type: payload.type,
      affectedSession: payload.affectedSession,
      description: payload.description.trim(),
      createdBy: currentUser.profile.name,
    };
    setCalendarEvents((prev) => [newEvent, ...prev]);
    showToast('success', `Added "${newEvent.title}" to College Calendar.`);
  };

  const resendParentNotification = (notificationId: string) => {
    setParentNotifications((prev) =>
      prev.map((n) =>
        n.id === notificationId
          ? {
              ...n,
              status: 'Sent (Demo)',
              createdAt: `${systemDate} ${new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}`,
            }
          : n
      )
    );
    showToast('info', 'Demo parent SMS/notification dispatched.');
  };

  const value: AttendanceContextValue = {
    currentUser,
    currentPage,
    systemDate,
    demoTimingOverride,
    classes,
    staff,
    students,
    attendanceRecords,
    qrSessions,
    leaveRequests,
    correctionRequests,
    auditLogs,
    calendarEvents,
    parentNotifications,
    toast,
    isEditingAllowedToday,
    setSystemDate,
    setDemoTimingOverride,
    clearToast,
    showToast,
    navigate,
    loginStudent,
    loginStaff,
    registerIncharge,
    logout,
    generateQRSession,
    processStudentQRScan,
    updateAttendanceStatus,
    submitLeaveRequest,
    reviewLeaveRequest,
    submitCorrectionRequest,
    reviewCorrectionRequest,
    addCalendarEvent,
    resendParentNotification,
  };

  return <AttendanceContext.Provider value={value}>{children}</AttendanceContext.Provider>;
}

export function useAttendance() {
  const ctx = useContext(AttendanceContext);
  if (!ctx) {
    throw new Error('useAttendance must be used inside AttendanceProvider');
  }
  return ctx;
}
