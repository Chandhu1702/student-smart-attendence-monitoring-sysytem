import React, { useState } from 'react';
import { Calendar, CalendarCheck, Check, Plus, X } from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';
import { CalendarEventType, SessionType } from '../../types/attendance';

export function CollegeCalendarPage() {
  const { currentUser, calendarEvents, addCalendarEvent, systemDate } = useAttendance();
  const canEdit = currentUser?.role === 'incharge' || currentUser?.role === 'hod';

  const [date, setDate] = useState(systemDate);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<CalendarEventType>('College Holiday');
  const [affectedSession, setAffectedSession] = useState<'Both' | SessionType>('Both');
  const [description, setDescription] = useState('');

  const sortedEvents = [...calendarEvents].sort((a, b) => a.date.localeCompare(b.date));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addCalendarEvent({
      date,
      title,
      type,
      affectedSession,
      description: description || `${type} scheduled by administration.`,
    });
    setTitle('');
    setDescription('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section className={`${canEdit ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-xl border border-slate-200 bg-white overflow-hidden`}>
        <div className="p-5 border-b border-slate-200 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-indigo-600" />
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              College Academic Calendar
            </h2>
            <p className="text-xs text-slate-500">
              Public Holidays, College Holidays, and Cancelled Sessions are automatically excluded from attendance denominators.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {sortedEvents.map((ev) => (
            <div key={ev.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-slate-900">{ev.date}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-medium ${
                      ev.type === 'Public Holiday' || ev.type === 'College Holiday'
                        ? 'text-slate-600'
                        : ev.type === 'Cancelled Session'
                          ? 'text-amber-700'
                          : ev.type === 'Examination Day'
                            ? 'text-indigo-700'
                            : 'text-emerald-700'
                    }`}
                  >
                    {ev.type}
                  </span>
                  {ev.affectedSession && ev.affectedSession !== 'Both' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-500">{ev.affectedSession} Only</span>
                    </>
                  )}
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{ev.title}</h3>
                <p className="text-xs text-slate-600">{ev.description}</p>
              </div>
              <span className="text-xs text-slate-400 shrink-0">By {ev.createdBy}</span>
            </div>
          ))}
        </div>
      </section>

      {canEdit && (
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-4 self-start">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-indigo-600" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Add Calendar Entry
            </h3>
          </div>

          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label htmlFor="cal-date" className="block text-xs font-medium text-slate-700 mb-1">
                Date
              </label>
              <input
                id="cal-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="cal-title" className="block text-xs font-medium text-slate-700 mb-1">
                Event Title
              </label>
              <input
                id="cal-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Founders Day Holiday"
                required
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cal-type" className="block text-xs font-medium text-slate-700 mb-1">
                  Event Type
                </label>
                <select
                  id="cal-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as CalendarEventType)}
                  className="w-full h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                >
                  <option value="Public Holiday">Public Holiday</option>
                  <option value="College Holiday">College Holiday</option>
                  <option value="Special Working Day">Special Working Day</option>
                  <option value="Cancelled Session">Cancelled Session</option>
                  <option value="Examination Day">Examination Day</option>
                </select>
              </div>

              <div>
                <label htmlFor="cal-sess" className="block text-xs font-medium text-slate-700 mb-1">
                  Affected Session
                </label>
                <select
                  id="cal-sess"
                  value={affectedSession}
                  onChange={(e) => setAffectedSession(e.target.value as 'Both' | SessionType)}
                  className="w-full h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-sm"
                >
                  <option value="Both">Both Sessions</option>
                  <option value="Morning">Morning Only</option>
                  <option value="Afternoon">Afternoon Only</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="cal-desc" className="block text-xs font-medium text-slate-700 mb-1">
                Description
              </label>
              <textarea
                id="cal-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional circular note..."
                className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Add to College Calendar
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

export function LeaveManagementPage() {
  const { currentUser, leaveRequests, reviewLeaveRequest } = useAttendance();
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Pending' | 'Approved' | 'Rejected'>('ALL');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  const isIncharge = currentUser?.role === 'incharge';
  const assignedClass = isIncharge ? currentUser.profile.assignedClassId : undefined;

  const visibleLeaves = leaveRequests.filter((lv) => {
    if (isIncharge && lv.classId !== assignedClass) return false;
    if (statusFilter !== 'ALL' && lv.status !== statusFilter) return false;
    return true;
  });

  return (
    <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <CalendarCheck className="h-5 w-5 text-indigo-600" />
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Leave Requests ({visibleLeaves.length})
            </h2>
            <p className="text-xs text-slate-500">
              {isIncharge
                ? `Reviewing leave applications for ${assignedClass}`
                : 'Monitoring leave applications across all CSE classes'}
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          {(['ALL', 'Pending', 'Approved', 'Rejected'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                statusFilter === tab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {tab === 'ALL' ? 'All' : tab}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-slate-200">
        {visibleLeaves.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No leave requests match this filter.</p>
        ) : (
          visibleLeaves.map((lv) => (
            <div
              key={lv.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-mono text-xs font-semibold text-indigo-700">{lv.id}</span>
                  <span className="font-semibold text-slate-900">{lv.studentName}</span>
                  <span className="font-mono text-xs text-slate-500">
                    ({lv.rollNumber} · {lv.classId})
                  </span>
                </div>
                <p className="text-xs font-mono text-slate-600">
                  {lv.fromDate} to {lv.toDate} · {lv.sessions} Session(s) · Submitted {lv.submittedAt}
                </p>
                <p className="text-sm text-slate-700">{lv.reason}</p>
                {lv.reviewNote && (
                  <p className="text-xs text-slate-500">
                    Decision note ({lv.reviewedBy}): {lv.reviewNote}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                {lv.status === 'Pending' ? (
                  <>
                    <input
                      type="text"
                      value={reviewNotes[lv.id] ?? ''}
                      onChange={(e) =>
                        setReviewNotes((prev) => ({ ...prev, [lv.id]: e.target.value }))
                      }
                      placeholder="Optional remark..."
                      className="h-9 rounded-lg border border-slate-200 px-3 text-xs w-full sm:w-44"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        reviewLeaveRequest(lv.id, 'Approved', reviewNotes[lv.id] ?? '')
                      }
                      className="h-9 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        reviewLeaveRequest(lv.id, 'Rejected', reviewNotes[lv.id] ?? '')
                      }
                      className="h-9 inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </button>
                  </>
                ) : (
                  <span
                    className={`text-xs font-semibold ${
                      lv.status === 'Approved' ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {lv.status}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
