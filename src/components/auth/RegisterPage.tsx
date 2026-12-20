import React, { useState } from 'react';
import { AlertCircle, ArrowLeft, GraduationCap, UserPlus } from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';

export function RegisterPage() {
  const { classes, registerIncharge, navigate } = useAttendance();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [facultyCode, setFacultyCode] = useState('');
  const [phone, setPhone] = useState('');
  const [assignedClassId, setAssignedClassId] = useState(classes[0]?.id ?? 'CSE-2A');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError('Please enter the faculty member’s full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid college email address.');
      return;
    }
    if (facultyCode.trim().length < 3) {
      setError('Please provide a faculty ID code (e.g. FAC-CSE-120).');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const res = registerIncharge({
      name,
      email,
      facultyCode,
      phone: phone || '+91 98450 55667',
      assignedClassId,
      password,
    });
    if (!res.ok) {
      setError(res.error ?? 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold text-slate-900">
                Class Incharge Registration
              </h1>
              <p className="text-xs text-slate-500">Department of Computer Science & Engineering</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('login')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        </div>

        <p className="text-xs text-slate-600 rounded-lg border border-slate-200 bg-slate-50 p-3">
          Each Class Incharge account is scoped strictly to one assigned class. Student and HOD
          accounts are provisioned by department administration.
        </p>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 mb-1">
                Faculty Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Prof. Kavitha Rao"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>

            <div>
              <label htmlFor="reg-code" className="block text-sm font-medium text-slate-700 mb-1">
                Faculty Code
              </label>
              <input
                id="reg-code"
                type="text"
                value={facultyCode}
                onChange={(e) => setFacultyCode(e.target.value)}
                placeholder="FAC-CSE-120"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 mb-1">
                College Email
              </label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kavitha.rao@college.edu"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-sm font-medium text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98450 55667"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-class" className="block text-sm font-medium text-slate-700 mb-1">
              Assigned Class
            </label>
            <select
              id="reg-class"
              value={assignedClassId}
              onChange={(e) => setAssignedClassId(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:outline-none focus:border-indigo-600"
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.id} · {cls.name} (Sem {cls.semester})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-pass" className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                id="reg-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            <UserPlus className="h-4 w-4" />
            <span>Create Incharge Account & Enter Portal</span>
          </button>
        </form>
      </div>
    </div>
  );
}
