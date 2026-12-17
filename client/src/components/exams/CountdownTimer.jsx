import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export const getCountdownParts = (targetDateTime, nowMs = Date.now()) => {
  const targetMs = new Date(targetDateTime).getTime();
  if (Number.isNaN(targetMs)) {
    return { isPast: false, days: 0, hours: 0, minutes: 0, totalHours: 0, urgency: 'normal' };
  }

  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return { isPast: true, days: 0, hours: 0, minutes: 0, totalHours: 0, urgency: 'past' };
  }

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  const totalHours = diffMs / 3600000;

  let urgency = 'normal'; // > 7 days (green/neutral)
  if (totalHours <= 72) {
    urgency = 'critical'; // <= 3 days (red)
  } else if (totalHours <= 168) {
    urgency = 'warning'; // <= 7 days (amber)
  }

  return { isPast: false, days, hours, minutes, totalHours, urgency };
};

export const CountdownTimer = ({ targetDateTime, variant = 'pill' }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const parts = getCountdownParts(targetDateTime, now);

  if (parts.isPast) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs font-semibold">
        <Clock className="w-3.5 h-3.5" />
        <span>Completed (0d 0h 0m)</span>
      </span>
    );
  }

  const colorClasses =
    parts.urgency === 'critical'
      ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-900/60'
      : parts.urgency === 'warning'
      ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/60'
      : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60';

  if (variant === 'blocks') {
    return (
      <div className="flex items-center gap-2">
        {[
          { label: 'Days', val: parts.days },
          { label: 'Hrs', val: parts.hours },
          { label: 'Mins', val: parts.minutes },
        ].map((box) => (
          <div
            key={box.label}
            className="min-w-[54px] px-2.5 py-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-center"
          >
            <span className="text-xl font-black text-white block leading-none font-mono">
              {String(box.val).padStart(2, '0')}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-brand-200 font-semibold mt-1 block">
              {box.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold font-mono ${colorClasses}`}
    >
      <Clock className="w-3.5 h-3.5" />
      <span>
        {parts.days}d {parts.hours}h {parts.minutes}m
      </span>
    </span>
  );
};

export default CountdownTimer;
