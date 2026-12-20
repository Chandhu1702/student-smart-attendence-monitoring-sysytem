import {
  AlertTriangle,
  Ban,
  CalendarCheck2,
  CheckCircle2,
  MinusCircle,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import React from 'react';
import { AttendanceStatus } from '../../types/attendance';

export function AttendanceStatusDisplay({ status }: { status: AttendanceStatus }) {
  switch (status) {
    case 'Present':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Present</span>
        </span>
      );
    case 'Absent':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red-700 whitespace-nowrap">
          <XCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>Absent</span>
        </span>
      );
    case 'Approved Leave':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 whitespace-nowrap">
          <CalendarCheck2 className="h-4 w-4 shrink-0 text-blue-600" />
          <span>Approved Leave</span>
        </span>
      );
    case 'Holiday / Session Cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 whitespace-nowrap">
          <Ban className="h-4 w-4 shrink-0 text-slate-500" />
          <span>Holiday / Cancelled</span>
        </span>
      );
    case 'Not Marked':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 whitespace-nowrap">
          <MinusCircle className="h-4 w-4 shrink-0 text-slate-400" />
          <span>Not Marked</span>
        </span>
      );
  }
}

export function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'navy',
}: {
  label: string;
  value: string | number;
  subtext: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: 'navy' | 'indigo' | 'emerald' | 'red' | 'blue';
}) {
  const palette: Record<string, string> = {
    navy: 'bg-slate-100 text-slate-700',
    indigo: 'bg-indigo-50 text-indigo-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-700',
    blue: 'bg-blue-50 text-blue-700',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-600">{label}</span>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${palette[accent]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div>
        <p className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {value}
        </p>
        <p className="text-xs text-slate-500 mt-1 tabular-nums">{subtext}</p>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm Change',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 id="confirm-dialog-title" className="font-display text-base font-semibold text-slate-900">
              {title}
            </h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AccessDeniedView({ onBack }: { onBack: () => void }) {
  return (
    <div className="rounded-xl border border-red-200 bg-white p-10 text-center max-w-lg mx-auto my-8 space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h2 className="font-display text-xl font-semibold text-slate-900">
        Access Restricted
      </h2>
      <p className="text-sm text-slate-600">
        Your active role does not have permission to view this page. In production, access is also
        verified on the server.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="h-10 rounded-lg bg-slate-900 px-5 text-sm font-medium text-white hover:bg-slate-800"
      >
        Return to Dashboard
      </button>
    </div>
  );
}

export function ClassComparisonChart({
  data,
}: {
  data: { classId: string; label: string; percentage: number; morningPct: number; afternoonPct: number }[];
}) {
  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.classId} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <div className="font-medium text-slate-900">
              <span className="font-mono text-indigo-700">{item.classId}</span>{' '}
              <span className="text-slate-500 font-normal">· {item.label}</span>
            </div>
            <div className="font-mono font-semibold text-slate-900 tabular-nums">
              {item.percentage.toFixed(2)}%
            </div>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                item.percentage >= 85
                  ? 'bg-indigo-600'
                  : item.percentage >= 75
                    ? 'bg-amber-500'
                    : 'bg-red-600'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, item.percentage))}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
            <span>Morning: {item.morningPct.toFixed(2)}%</span>
            <span>Afternoon: {item.afternoonPct.toFixed(2)}%</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function MonthlyTrendChart({
  points,
}: {
  points: { label: string; value: number }[];
}) {
  const maxVal = 100;
  const minVal = 50;
  const width = 520;
  const height = 180;
  const padX = 36;
  const padY = 22;

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * (width - padX * 2);
    const clamped = Math.max(minVal, Math.min(maxVal, pt.value));
    const y =
      height - padY - ((clamped - minVal) / (maxVal - minVal)) * (height - padY * 2);
    return { ...pt, x, y };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[380px] h-48"
        role="img"
        aria-label="Monthly attendance trend chart"
      >
        {[50, 75, 100].map((tick) => {
          const y =
            height - padY - ((tick - minVal) / (maxVal - minVal)) * (height - padY * 2);
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke={tick === 75 ? '#FCA5A5' : '#E2E8F0'}
                strokeDasharray={tick === 75 ? '4 4' : undefined}
                strokeWidth="1"
              />
              <text
                x={6}
                y={y + 4}
                fontSize="10"
                fill="#64748B"
                fontFamily="IBM Plex Mono, monospace"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {coords.length > 1 && (
          <polyline
            fill="none"
            stroke="#4F46E5"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {coords.map((pt) => (
          <g key={pt.label}>
            <circle cx={pt.x} cy={pt.y} r="4.5" fill="#4F46E5" stroke="#FFFFFF" strokeWidth="2" />
            <text
              x={pt.x}
              y={pt.y - 10}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#0F172A"
              fontFamily="IBM Plex Mono, monospace"
            >
              {pt.value.toFixed(1)}%
            </text>
            <text
              x={pt.x}
              y={height - 4}
              textAnchor="middle"
              fontSize="10"
              fill="#64748B"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
