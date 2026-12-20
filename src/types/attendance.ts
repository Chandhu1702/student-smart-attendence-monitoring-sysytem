export type UserRole = 'student' | 'incharge' | 'hod';

export type SessionType = 'Morning' | 'Afternoon';

export type AttendanceStatus =
  | 'Present'
  | 'Absent'
  | 'Not Marked'
  | 'Approved Leave'
  | 'Holiday / Session Cancelled';

export type PageId =
  | 'login'
  | 'register'
  | 'student-dashboard'
  | 'student-history'
  | 'student-qr'
  | 'student-leaves'
  | 'incharge-dashboard'
  | 'student-management'
  | 'qr-generator'
  | 'attendance-management'
  | 'attendance-correction'
  | 'class-reports'
  | 'hod-dashboard'
  | 'department-management'
  | 'incharge-management'
  | 'correction-approval'
  | 'audit-logs'
  | 'college-calendar'
  | 'leave-management'
  | 'notifications'
  | 'reports-analytics'
  | 'profile-settings';

export interface ClassGroup {
  id: string;
  name: string;
  branch: string;
  year: number;
  section: string;
  semester: number;
  room: string;
  inchargeId: string;
}

export interface StudentProfile {
  id: string;
  rollNumber: string;
  name: string;
  email: string;
  password: string;
  branch: string;
  year: number;
  section: string;
  semester: number;
  classId: string;
  studentPhone: string;
  parentName: string;
  parentPhone: string;
}

export interface StaffProfile {
  id: string;
  facultyCode: string;
  name: string;
  email: string;
  password: string;
  role: 'incharge' | 'hod';
  department: string;
  assignedClassId?: string;
  phone: string;
  designation: string;
}

export type AuthUser =
  | {
      role: 'student';
      profile: StudentProfile;
    }
  | {
      role: 'incharge' | 'hod';
      profile: StaffProfile;
    };

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string; // YYYY-MM-DD
  session: SessionType;
  status: AttendanceStatus;
  markedAt?: string;
  markedBy?: string;
  method?: 'QR' | 'Manual' | 'Leave' | 'Calendar';
}

export interface QRSessionToken {
  id: string;
  token: string;
  classId: string;
  className: string;
  date: string;
  session: SessionType;
  createdBy: string;
  createdAtMs: number;
  expiresAtMs: number;
  isRevoked: boolean;
  scannedStudentIds: string[];
}

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface LeaveRequest {
  id: string;
  studentId: string;
  rollNumber: string;
  studentName: string;
  classId: string;
  fromDate: string;
  toDate: string;
  sessions: 'Both' | SessionType;
  reason: string;
  status: LeaveStatus;
  submittedAt: string;
  reviewedBy?: string;
  reviewNote?: string;
}

export type CorrectionStatus = 'Pending' | 'Approved' | 'Rejected';

export interface CorrectionRequest {
  id: string;
  studentId: string;
  rollNumber: string;
  studentName: string;
  classId: string;
  date: string;
  session: SessionType;
  previousStatus: AttendanceStatus;
  requestedStatus: AttendanceStatus;
  reason: string;
  requestedBy: string;
  requestedById: string;
  requestedAt: string;
  status: CorrectionStatus;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface AuditLogEntry {
  id: string;
  studentRollNumber: string;
  studentName: string;
  classId: string;
  date: string;
  session: SessionType;
  previousStatus: AttendanceStatus;
  newStatus: AttendanceStatus;
  editedBy: string;
  userRole: string;
  timestamp: string;
  reason: string;
}

export type CalendarEventType =
  | 'Public Holiday'
  | 'College Holiday'
  | 'Special Working Day'
  | 'Cancelled Session'
  | 'Examination Day';

export interface CollegeCalendarEvent {
  id: string;
  date: string;
  title: string;
  type: CalendarEventType;
  affectedSession?: 'Both' | SessionType;
  description: string;
  createdBy: string;
}

export interface ParentNotification {
  id: string;
  parentName: string;
  parentPhone: string;
  studentName: string;
  rollNumber: string;
  classId: string;
  date: string;
  session: SessionType;
  message: string;
  status: 'Sent (Demo)' | 'Queued (Demo)';
  createdAt: string;
}

export interface AttendanceStatsSummary {
  presentSessions: number;
  absentSessions: number;
  approvedLeaveSessions: number;
  holidayCancelledSessions: number;
  notMarkedSessions: number;
  conductedSessions: number;
  percentage: number;
}
