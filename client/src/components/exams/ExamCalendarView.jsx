import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import { toLocalDateStr } from '../../utils/dateUtils';

export const ExamCalendarView = ({ exams = [], onEditExam }) => {
  const [cursor, setCursor] = useState(() => {
    if (exams.length > 0) {
      const next = exams.find((e) => !e.isPast) || exams[0];
      const [y, m] = next.examDate.split('-').map(Number);
      return new Date(y, m - 1, 1);
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const todayStr = toLocalDateStr();

  const firstWeekday = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push({ day: d, dateStr: `${year}-${mm}-${dd}` });
  }

  return (
    <Card className="overflow-hidden">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{monthLabel}</h3>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              const n = new Date();
              setCursor(new Date(n.getFullYear(), n.getMonth(), 1));
            }}
          >
            Today
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-center text-[11px] font-bold uppercase text-slate-400 py-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="min-h-[96px] bg-slate-50/30 dark:bg-slate-950/20" />;
          }
          const dayExams = exams.filter((e) => e.examDate === cell.dateStr);
          const isToday = cell.dateStr === todayStr;

          return (
            <div
              key={cell.dateStr}
              className={`min-h-[96px] p-1.5 sm:p-2 space-y-1 ${
                isToday ? 'bg-brand-50/40 dark:bg-brand-950/20' : ''
              }`}
            >
              <span
                className={`inline-flex w-6 h-6 rounded-full items-center justify-center text-xs font-bold ${
                  isToday
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {cell.day}
              </span>

              <div className="space-y-1">
                {dayExams.map((exam) => (
                  <button
                    key={exam._id}
                    type="button"
                    onClick={() => onEditExam(exam)}
                    className="w-full text-left px-1.5 py-1 rounded text-[10px] font-semibold text-white truncate hover:opacity-90 transition-opacity"
                    style={{ backgroundColor: exam.subjectId?.color || '#7c3aed' }}
                    title={`${exam.title} (${exam.startTime})`}
                  >
                    {exam.subjectId?.code || 'EXAM'} • {exam.startTime}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default ExamCalendarView;
