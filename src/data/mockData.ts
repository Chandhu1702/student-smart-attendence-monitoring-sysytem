import {
  AttendanceRecord,
  AttendanceStatus,
  AuditLogEntry,
  ClassGroup,
  CollegeCalendarEvent,
  CorrectionRequest,
  LeaveRequest,
  ParentNotification,
  StaffProfile,
  StudentProfile,
} from '../types/attendance';

export const SYSTEM_TODAY = '2026-12-16';
export const CURRENT_MONTH_PREFIX = '2026-12';
export const PREVIOUS_MONTH_PREFIX = '2026-11';

export const INITIAL_CLASSES: ClassGroup[] = [
  {
    id: 'CSE-2A',
    name: 'II Year CSE - Section A',
    branch: 'CSE',
    year: 2,
    section: 'A',
    semester: 3,
    room: 'Block A · Room 204',
    inchargeId: 'STAFF-INC-1',
  },
  {
    id: 'CSE-2B',
    name: 'II Year CSE - Section B',
    branch: 'CSE',
    year: 2,
    section: 'B',
    semester: 3,
    room: 'Block A · Room 208',
    inchargeId: 'STAFF-INC-2',
  },
  {
    id: 'CSE-3A',
    name: 'III Year CSE - Section A',
    branch: 'CSE',
    year: 3,
    section: 'A',
    semester: 5,
    room: 'Block B · Room 302',
    inchargeId: 'STAFF-INC-3',
  },
];

export const INITIAL_STAFF: StaffProfile[] = [
  {
    id: 'STAFF-HOD-1',
    facultyCode: 'FAC-CSE-001',
    name: 'Dr. Raghavendra Rao',
    email: 'hod.cse@college.edu',
    password: 'hodadmin123',
    role: 'hod',
    department: 'CSE',
    phone: '+91 98450 11220',
    designation: 'Professor & Head of Department',
  },
  {
    id: 'STAFF-INC-1',
    facultyCode: 'FAC-CSE-104',
    name: 'Prof. Ananya Sharma',
    email: 'incharge.cse2a@college.edu',
    password: 'incharge123',
    role: 'incharge',
    department: 'CSE',
    assignedClassId: 'CSE-2A',
    phone: '+91 98450 22331',
    designation: 'Assistant Professor · Class Incharge',
  },
  {
    id: 'STAFF-INC-2',
    facultyCode: 'FAC-CSE-108',
    name: 'Prof. Vikram Nair',
    email: 'incharge.cse2b@college.edu',
    password: 'incharge123',
    role: 'incharge',
    department: 'CSE',
    assignedClassId: 'CSE-2B',
    phone: '+91 98450 33442',
    designation: 'Assistant Professor · Class Incharge',
  },
  {
    id: 'STAFF-INC-3',
    facultyCode: 'FAC-CSE-112',
    name: 'Prof. Meera Krishnan',
    email: 'incharge.cse3a@college.edu',
    password: 'incharge123',
    role: 'incharge',
    department: 'CSE',
    assignedClassId: 'CSE-3A',
    phone: '+91 98450 44553',
    designation: 'Associate Professor · Class Incharge',
  },
];

const CSE_2A_NAMES: [string, string][] = [
  ['Aarav Patel', 'Rajesh Patel'],
  ['Diya Menon', 'Suresh Menon'],
  ['Karthik Reddy', 'Venkatesh Reddy'],
  ['Sneha Kulkarni', 'Prakash Kulkarni'],
  ['Rohan Deshmukh', 'Ajay Deshmukh'],
  ['Ishita Verma', 'Sanjay Verma'],
  ['Aditya Joshi', 'Nitin Joshi'],
  ['Neha Gupta', 'Manoj Gupta'],
  ['Siddharth Rao', 'Mahesh Rao'],
  ['Pooja Iyer', 'Subramanian Iyer'],
  ['Varun Shetty', 'Harish Shetty'],
  ['Kavya Bhat', 'Ramesh Bhat'],
  ['Arjun Malhotra', 'Deepak Malhotra'],
  ['Tanvi Agarwal', 'Alok Agarwal'],
  ['Pranav Kulkarni', 'Shirish Kulkarni'],
];

const CSE_2B_NAMES: [string, string][] = [
  ['Nikhil Hegde', 'Mohan Hegde'],
  ['Anjali Pillai', 'Gopal Pillai'],
  ['Yashwanth Gowda', 'Narayan Gowda'],
  ['Rhea Chatterjee', 'Suman Chatterjee'],
  ['Harshvardhan Singh', 'Rajendra Singh'],
  ['Meghna Choudhary', 'Ashok Choudhary'],
  ['Tejas Kamath', 'Vikas Kamath'],
  ['Shreya Banerjee', 'Debashish Banerjee'],
  ['Gaurav Mishra', 'Pankaj Mishra'],
  ['Lakshmi Narayanan', 'Balaji Narayanan'],
  ['Abhinav Saxena', 'Vinod Saxena'],
  ['Ritika Sen', 'Partha Sen'],
  ['Saurabh Tiwari', 'Rakesh Tiwari'],
  ['Nandini Kapoor', 'Rohit Kapoor'],
  ['Kunal Deshpande', 'Sudhir Deshpande'],
];

const CSE_3A_NAMES: [string, string][] = [
  ['Devansh Bhatt', 'Hitesh Bhatt'],
  ['Aishwarya Krishnan', 'Ravi Krishnan'],
  ['Omkar Joshi', 'Milind Joshi'],
  ['Priyanka Das', 'Tapan Das'],
  ['Vishal Chauhan', 'Dharmendra Chauhan'],
  ['Sanika Gokhale', 'Amol Gokhale'],
  ['Rishabh Jain', 'Mukesh Jain'],
  ['Bhavna Nair', 'Prem Nair'],
  ['Tarun Subramanian', 'Srinivas Subramanian'],
  ['Kriti Srivastava', 'Anil Srivastava'],
  ['Mayank Tripathi', 'Santosh Tripathi'],
  ['Swati Bhardwaj', 'Kamal Bhardwaj'],
  ['Akash Venkataraman', 'Suresh Venkataraman'],
  ['Divya Sood', 'Vikram Sood'],
  ['Chirag Kulkarni', 'Ravindra Kulkarni'],
];

function buildStudentList(): StudentProfile[] {
  const result: StudentProfile[] = [];
  const groups: {
    classId: string;
    year: number;
    section: string;
    semester: number;
    prefix: string;
    startRoll: number;
    names: [string, string][];
  }[] = [
    {
      classId: 'CSE-2A',
      year: 2,
      section: 'A',
      semester: 3,
      prefix: '23CS',
      startRoll: 101,
      names: CSE_2A_NAMES,
    },
    {
      classId: 'CSE-2B',
      year: 2,
      section: 'B',
      semester: 3,
      prefix: '23CS',
      startRoll: 201,
      names: CSE_2B_NAMES,
    },
    {
      classId: 'CSE-3A',
      year: 3,
      section: 'A',
      semester: 5,
      prefix: '22CS',
      startRoll: 301,
      names: CSE_3A_NAMES,
    },
  ];

  let idx = 1;
  for (const g of groups) {
    g.names.forEach(([studentName, parentName], i) => {
      const roll = `${g.prefix}${g.startRoll + i}`;
      const slug = studentName.toLowerCase().replace(/\s+/g, '.');
      result.push({
        id: `STU-${idx}`,
        rollNumber: roll,
        name: studentName,
        email: `${slug}@college.edu`,
        password: 'student123',
        branch: 'CSE',
        year: g.year,
        section: g.section,
        semester: g.semester,
        classId: g.classId,
        studentPhone: `+91 98${String(10000000 + idx * 17321).slice(0, 8)}`,
        parentName,
        parentPhone: `+91 97${String(20000000 + idx * 19457).slice(0, 8)}`,
      });
      idx += 1;
    });
  }
  return result;
}

export const INITIAL_STUDENTS: StudentProfile[] = buildStudentList();

export const INITIAL_CALENDAR_EVENTS: CollegeCalendarEvent[] = [
  {
    id: 'CAL-1',
    date: '2026-11-15',
    title: 'Guru Nanak Jayanti',
    type: 'Public Holiday',
    affectedSession: 'Both',
    description: 'State gazetted holiday. All academic sessions closed.',
    createdBy: 'Dr. Raghavendra Rao',
  },
  {
    id: 'CAL-2',
    date: '2026-11-26',
    title: 'Annual Technical Symposium',
    type: 'College Holiday',
    affectedSession: 'Both',
    description: 'Department symposium — regular classes suspended.',
    createdBy: 'Dr. Raghavendra Rao',
  },
  {
    id: 'CAL-3',
    date: '2026-12-05',
    title: 'Saturday Lab Makeup Day',
    type: 'Special Working Day',
    affectedSession: 'Both',
    description: 'Compensatory working Saturday following Monday timetable.',
    createdBy: 'Dr. Raghavendra Rao',
  },
  {
    id: 'CAL-4',
    date: '2026-12-12',
    title: 'Industry Architecture Colloquium',
    type: 'Cancelled Session',
    affectedSession: 'Afternoon',
    description: 'Afternoon classes cancelled for department keynote.',
    createdBy: 'Dr. Raghavendra Rao',
  },
  {
    id: 'CAL-5',
    date: '2026-12-21',
    title: 'Internal Assessment III Begins',
    type: 'Examination Day',
    affectedSession: 'Both',
    description: 'Theory internal examination schedule.',
    createdBy: 'Dr. Raghavendra Rao',
  },
  {
    id: 'CAL-6',
    date: '2026-12-25',
    title: 'Christmas Day',
    type: 'Public Holiday',
    affectedSession: 'Both',
    description: 'National holiday. Campus closed.',
    createdBy: 'Dr. Raghavendra Rao',
  },
];

function buildWorkingDates(): string[] {
  const dates: string[] = [];
  // November 2026 working days (1..30)
  for (let d = 2; d <= 30; d++) {
    const dt = new Date(2026, 10, d);
    const dow = dt.getDay();
    if (dow === 0 || dow === 6) continue;
    dates.push(`2026-11-${String(d).padStart(2, '0')}`);
  }
  // December 2026 working days up to Dec 16 (plus special working Saturday Dec 5)
  for (let d = 1; d <= 16; d++) {
    const dt = new Date(2026, 11, d);
    const dow = dt.getDay();
    const str = `2026-12-${String(d).padStart(2, '0')}`;
    if (dow === 0) continue;
    if (dow === 6 && str !== '2026-12-05') continue;
    dates.push(str);
  }
  return dates;
}

function buildInitialAttendanceRecords(students: StudentProfile[]): AttendanceRecord[] {
  const dates = buildWorkingDates();
  const records: AttendanceRecord[] = [];

  students.forEach((student, sIdx) => {
    // Assign deterministic target attendance tier per student index so we have >90%, ~82%, ~72%, <68%
    const mod = sIdx % 7;
    const absenceThreshold =
      mod === 0 ? 0.05 : mod === 1 ? 0.1 : mod === 2 ? 0.15 : mod === 3 ? 0.28 : mod === 4 ? 0.33 : mod === 5 ? 0.08 : 0.18;

    dates.forEach((date, dIdx) => {
      // Check calendar holidays
      if (date === '2026-11-15' || date === '2026-11-26') {
        (['Morning', 'Afternoon'] as const).forEach((session) => {
          records.push({
            id: `ATT-${student.id}-${date}-${session}`,
            studentId: student.id,
            classId: student.classId,
            date,
            session,
            status: 'Holiday / Session Cancelled',
            method: 'Calendar',
          });
        });
        return;
      }

      // Specific approved leaves matching sample leave requests
      if (
        (student.rollNumber === '23CS102' && (date === '2026-12-08' || date === '2026-12-09')) ||
        (student.rollNumber === '23CS204' && date === '2026-12-10') ||
        (student.rollNumber === '22CS303' && date === '2026-12-14')
      ) {
        (['Morning', 'Afternoon'] as const).forEach((session) => {
          records.push({
            id: `ATT-${student.id}-${date}-${session}`,
            studentId: student.id,
            classId: student.classId,
            date,
            session,
            status: 'Approved Leave',
            method: 'Leave',
          });
        });
        return;
      }

      // On today (2026-12-16): Morning marked for most, Afternoon mostly Not Marked so QR & marking work live!
      if (date === SYSTEM_TODAY) {
        const morningHash = ((sIdx * 13 + 7) % 10) / 10;
        let morningStatus: AttendanceStatus = morningHash < absenceThreshold ? 'Absent' : 'Present';
        if (sIdx % 11 === 0) morningStatus = 'Not Marked';

        records.push({
          id: `ATT-${student.id}-${date}-Morning`,
          studentId: student.id,
          classId: student.classId,
          date,
          session: 'Morning',
          status: morningStatus,
          markedAt: morningStatus === 'Not Marked' ? undefined : '2026-12-16 09:42 AM',
          markedBy: morningStatus === 'Not Marked' ? undefined : 'Class Incharge',
          method: morningStatus === 'Not Marked' ? undefined : 'Manual',
        });

        records.push({
          id: `ATT-${student.id}-${date}-Afternoon`,
          studentId: student.id,
          classId: student.classId,
          date,
          session: 'Afternoon',
          status: 'Not Marked',
        });
        return;
      }

      // Dec 12 cancelled afternoon
      (['Morning', 'Afternoon'] as const).forEach((session, sessIdx) => {
        if (date === '2026-12-12' && session === 'Afternoon') {
          records.push({
            id: `ATT-${student.id}-${date}-${session}`,
            studentId: student.id,
            classId: student.classId,
            date,
            session,
            status: 'Holiday / Session Cancelled',
            method: 'Calendar',
          });
          return;
        }

        const hash = ((sIdx * 17 + dIdx * 31 + sessIdx * 11) % 100) / 100;
        const status: AttendanceStatus = hash < absenceThreshold ? 'Absent' : 'Present';
        records.push({
          id: `ATT-${student.id}-${date}-${session}`,
          studentId: student.id,
          classId: student.classId,
          date,
          session,
          status,
          markedAt: `${date} ${session === 'Morning' ? '09:40 AM' : '02:15 PM'}`,
          markedBy: 'Class Incharge',
          method: hash > 0.4 ? 'QR' : 'Manual',
        });
      });
    });
  });

  return records;
}

export const INITIAL_ATTENDANCE_RECORDS: AttendanceRecord[] =
  buildInitialAttendanceRecords(INITIAL_STUDENTS);

export const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'LV-101',
    studentId: 'STU-2',
    rollNumber: '23CS102',
    studentName: 'Diya Menon',
    classId: 'CSE-2A',
    fromDate: '2026-12-08',
    toDate: '2026-12-09',
    sessions: 'Both',
    reason: 'Representing college at Inter-University Hackathon in Mysore.',
    status: 'Approved',
    submittedAt: '2026-12-05 10:15 AM',
    reviewedBy: 'Prof. Ananya Sharma',
    reviewNote: 'Participation letter verified.',
  },
  {
    id: 'LV-102',
    studentId: 'STU-4',
    rollNumber: '23CS104',
    studentName: 'Sneha Kulkarni',
    classId: 'CSE-2A',
    fromDate: '2026-12-17',
    toDate: '2026-12-18',
    sessions: 'Both',
    reason: 'Family wedding out of station.',
    status: 'Pending',
    submittedAt: '2026-12-15 04:20 PM',
  },
  {
    id: 'LV-103',
    studentId: 'STU-19',
    rollNumber: '23CS204',
    studentName: 'Rhea Chatterjee',
    classId: 'CSE-2B',
    fromDate: '2026-12-10',
    toDate: '2026-12-10',
    sessions: 'Both',
    reason: 'Medical checkup and fever recovery.',
    status: 'Approved',
    submittedAt: '2026-12-09 08:40 PM',
    reviewedBy: 'Prof. Vikram Nair',
    reviewNote: 'Medical prescription attached.',
  },
  {
    id: 'LV-104',
    studentId: 'STU-23',
    rollNumber: '23CS208',
    studentName: 'Shreya Banerjee',
    classId: 'CSE-2B',
    fromDate: '2026-12-18',
    toDate: '2026-12-18',
    sessions: 'Afternoon',
    reason: 'Passport renewal appointment at regional office.',
    status: 'Pending',
    submittedAt: '2026-12-16 09:05 AM',
  },
  {
    id: 'LV-105',
    studentId: 'STU-33',
    rollNumber: '22CS303',
    studentName: 'Omkar Joshi',
    classId: 'CSE-3A',
    fromDate: '2026-12-14',
    toDate: '2026-12-14',
    sessions: 'Both',
    reason: 'National robotics qualifier preparation.',
    status: 'Approved',
    submittedAt: '2026-12-12 03:10 PM',
    reviewedBy: 'Prof. Meera Krishnan',
    reviewNote: 'Approved under technical activity quota.',
  },
  {
    id: 'LV-106',
    studentId: 'STU-11',
    rollNumber: '23CS111',
    studentName: 'Varun Shetty',
    classId: 'CSE-2A',
    fromDate: '2026-12-11',
    toDate: '2026-12-11',
    sessions: 'Morning',
    reason: 'Personal errand without prior notice.',
    status: 'Rejected',
    submittedAt: '2026-12-11 09:15 AM',
    reviewedBy: 'Prof. Ananya Sharma',
    reviewNote: 'Retroactive leave without supporting documents.',
  },
];

export const INITIAL_CORRECTION_REQUESTS: CorrectionRequest[] = [
  {
    id: 'COR-201',
    studentId: 'STU-4',
    rollNumber: '23CS104',
    studentName: 'Sneha Kulkarni',
    classId: 'CSE-2A',
    date: '2026-12-14',
    session: 'Morning',
    previousStatus: 'Absent',
    requestedStatus: 'Present',
    reason: 'Student attended DBMS lab viva in adjacent lab during roll call.',
    requestedBy: 'Prof. Ananya Sharma',
    requestedById: 'STAFF-INC-1',
    requestedAt: '2026-12-15 11:20 AM',
    status: 'Pending',
  },
  {
    id: 'COR-202',
    studentId: 'STU-20',
    rollNumber: '23CS205',
    studentName: 'Harshvardhan Singh',
    classId: 'CSE-2B',
    date: '2026-12-15',
    session: 'Afternoon',
    previousStatus: 'Absent',
    requestedStatus: 'Present',
    reason: 'QR scanner network timeout in Block A; verified physical presence.',
    requestedBy: 'Prof. Vikram Nair',
    requestedById: 'STAFF-INC-2',
    requestedAt: '2026-12-16 09:35 AM',
    status: 'Pending',
  },
  {
    id: 'COR-203',
    studentId: 'STU-34',
    rollNumber: '22CS304',
    studentName: 'Priyanka Das',
    classId: 'CSE-3A',
    date: '2026-12-11',
    session: 'Morning',
    previousStatus: 'Absent',
    requestedStatus: 'Approved Leave',
    reason: 'Late submission of medical certificate approved by mentor.',
    requestedBy: 'Prof. Meera Krishnan',
    requestedById: 'STAFF-INC-3',
    requestedAt: '2026-12-12 10:15 AM',
    status: 'Approved',
    reviewedBy: 'Dr. Raghavendra Rao',
    reviewedAt: '2026-12-12 03:45 PM',
  },
  {
    id: 'COR-204',
    studentId: 'STU-8',
    rollNumber: '23CS108',
    studentName: 'Neha Gupta',
    classId: 'CSE-2A',
    date: '2026-12-09',
    session: 'Afternoon',
    previousStatus: 'Absent',
    requestedStatus: 'Present',
    reason: 'Requested change without lab attendance sheet proof.',
    requestedBy: 'Prof. Ananya Sharma',
    requestedById: 'STAFF-INC-1',
    requestedAt: '2026-12-10 04:00 PM',
    status: 'Rejected',
    reviewedBy: 'Dr. Raghavendra Rao',
    reviewedAt: '2026-12-11 10:05 AM',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'AUD-501',
    studentRollNumber: '22CS304',
    studentName: 'Priyanka Das',
    classId: 'CSE-3A',
    date: '2026-12-11',
    session: 'Morning',
    previousStatus: 'Absent',
    newStatus: 'Approved Leave',
    editedBy: 'Dr. Raghavendra Rao',
    userRole: 'HOD',
    timestamp: '2026-12-12 03:45 PM',
    reason: 'Approved correction COR-203: Medical certificate verified.',
  },
  {
    id: 'AUD-502',
    studentRollNumber: '23CS102',
    studentName: 'Diya Menon',
    classId: 'CSE-2A',
    date: '2026-12-08',
    session: 'Morning',
    previousStatus: 'Not Marked',
    newStatus: 'Approved Leave',
    editedBy: 'Prof. Ananya Sharma',
    userRole: 'Class Incharge',
    timestamp: '2026-12-06 02:10 PM',
    reason: 'Approved leave LV-101: Inter-University Hackathon.',
  },
  {
    id: 'AUD-503',
    studentRollNumber: '23CS201',
    studentName: 'Nikhil Hegde',
    classId: 'CSE-2B',
    date: '2026-11-30',
    session: 'Afternoon',
    previousStatus: 'Absent',
    newStatus: 'Present',
    editedBy: 'Prof. Vikram Nair',
    userRole: 'Class Incharge',
    timestamp: '2026-11-30 04:55 PM',
    reason: 'Month-end verification against physical lab logbook.',
  },
];

function buildInitialParentNotifications(
  students: StudentProfile[],
  records: AttendanceRecord[]
): ParentNotification[] {
  const recentAbsences = records
    .filter((r) => r.date === SYSTEM_TODAY && r.status === 'Absent')
    .slice(0, 8);

  return recentAbsences.map((rec, i) => {
    const st = students.find((s) => s.id === rec.studentId)!;
    return {
      id: `NOTIF-${i + 1}`,
      parentName: st.parentName,
      parentPhone: st.parentPhone,
      studentName: st.name,
      rollNumber: st.rollNumber,
      classId: st.classId,
      date: rec.date,
      session: rec.session,
      message: `Dear ${st.parentName}, your ward ${st.name} (${st.rollNumber}) was marked Absent for the ${rec.session} session on ${rec.date}.`,
      status: 'Sent (Demo)',
      createdAt: `${rec.date} 09:45 AM`,
    };
  });
}

export const INITIAL_PARENT_NOTIFICATIONS: ParentNotification[] =
  buildInitialParentNotifications(INITIAL_STUDENTS, INITIAL_ATTENDANCE_RECORDS);
