import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';
import { UserRole } from '../../types/attendance';

export function LoginPage() {
  const { loginStudent, loginStaff, navigate } = useAttendance();
  const [roleTab, setRoleTab] = useState<UserRole>('student');
  const [identifier, setIdentifier] = useState('23CS101');
  const [password, setPassword] = useState('student123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTabSwitch = (role: UserRole) => {
    setRoleTab(role);
    setError(null);
    if (role === 'student') {
      setIdentifier('23CS101');
      setPassword('student123');
    } else if (role === 'incharge') {
      setIdentifier('incharge.cse2a@college.edu');
      setPassword('incharge123');
    } else {
      setIdentifier('hod.cse@college.edu');
      setPassword('hodadmin123');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setError('Please enter both your login credential and password.');
      return;
    }

    if (roleTab === 'student') {
      const res = loginStudent(identifier, password);
      if (!res.ok) setError(res.error ?? 'Authentication failed.');
      return;
    }

    const res = loginStaff(identifier, password, roleTab);
    if (!res.ok) setError(res.error ?? 'Authentication failed.');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row items-stretch">
      {/* Left institutional navy showcase */}
      <div className="lg:w-[46%] xl:w-[48%] bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-8 sm:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-display text-lg font-semibold tracking-tight">
            Smart Student Attendance Monitoring System
          </span>
        </div>

        <div className="my-10 lg:my-0 space-y-6 max-w-lg">
          <div className="space-y-3">
            <p className="text-xs font-mono text-indigo-300">
              Northbridge Institute of Technology · Dept. of CSE
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-balance">
              Dual-session college attendance, QR roll call, and academic governance.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Unified platform for Students, Class Incharges, and Heads of Department with 5-minute
              dynamic QR tokens, 100m campus geofence verification, leave workflows, and audit
              trails.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5 space-y-1">
              <p className="font-medium text-white">Morning & Afternoon Sessions</p>
              <p className="font-mono text-slate-400">9:30 AM–1:10 PM · 2:00 PM–4:30 PM</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5 space-y-1">
              <p className="font-medium text-white">Dynamic Edit Window</p>
              <p className="font-mono text-slate-400">Last 2 calendar days per month</p>
            </div>
          </div>

          {/* Sample Demo Credentials Panel */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
            <p className="text-xs font-semibold text-indigo-300">
              Demo Test Credentials (Click to Autofill)
            </p>
            <div className="grid grid-cols-1 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleTabSwitch('student')}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-left hover:border-indigo-500 transition-colors"
              >
                <span className="font-medium text-slate-200">Student (CSE-2A)</span>
                <span className="font-mono text-slate-400">23CS101 / student123</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRoleTab('student');
                  setIdentifier('23CS104');
                  setPassword('student123');
                  setError(null);
                }}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-left hover:border-indigo-500 transition-colors"
              >
                <span className="font-medium text-slate-200">Student Below 75% (CSE-2A)</span>
                <span className="font-mono text-slate-400">23CS104 / student123</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabSwitch('incharge')}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-left hover:border-indigo-500 transition-colors"
              >
                <span className="font-medium text-slate-200">Class Incharge (CSE-2A)</span>
                <span className="font-mono text-slate-400">incharge.cse2a@college.edu / incharge123</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRoleTab('incharge');
                  setIdentifier('incharge.cse2b@college.edu');
                  setPassword('incharge123');
                  setError(null);
                }}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-left hover:border-indigo-500 transition-colors"
              >
                <span className="font-medium text-slate-200">Class Incharge (CSE-2B)</span>
                <span className="font-mono text-slate-400">incharge.cse2b@college.edu / incharge123</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabSwitch('hod')}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-left hover:border-indigo-500 transition-colors"
              >
                <span className="font-medium text-slate-200">HOD (CSE Department)</span>
                <span className="font-mono text-slate-400">hod.cse@college.edu / hodadmin123</span>
              </button>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Prototype Notice: In-memory session state resets on browser refresh. Frontend role
          restrictions are for demonstration; production authorization must be enforced on the server.
        </p>
      </div>

      {/* Right Sign-in Form */}
      <div className="flex-1 bg-white flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
              Sign in to Portal
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select your institutional role to continue.
            </p>
          </div>

          {/* Role Selector Tabs */}
          <div
            role="tablist"
            aria-label="Select user role"
            className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1"
          >
            {[
              { id: 'student' as UserRole, label: 'Student', icon: Users },
              { id: 'incharge' as UserRole, label: 'Incharge', icon: UserCheck },
              { id: 'hod' as UserRole, label: 'HOD', icon: ShieldCheck },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = roleTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabSwitch(tab.id)}
                  className={`h-10 inline-flex items-center justify-center gap-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="auth-identifier"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                {roleTab === 'student' ? 'Roll Number' : 'Institutional Email'}
              </label>
              <input
                id="auth-identifier"
                type={roleTab === 'student' ? 'text' : 'email'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  roleTab === 'student'
                    ? 'e.g. 23CS101'
                    : roleTab === 'incharge'
                      ? 'incharge.cse2a@college.edu'
                      : 'hod.cse@college.edu'
                }
                className="w-full h-11 rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-11 rounded-lg border border-slate-300 bg-white pl-3.5 pr-11 text-sm text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 transition-colors"
            >
              <span>
                Sign in as{' '}
                {roleTab === 'student'
                  ? 'Student'
                  : roleTab === 'incharge'
                    ? 'Class Incharge'
                    : 'HOD'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-sm">
            <span className="text-slate-600">New Class Incharge?</span>
            <button
              type="button"
              onClick={() => navigate('register')}
              className="font-medium text-indigo-700 hover:text-indigo-800 hover:underline"
            >
              Register Class Incharge
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
