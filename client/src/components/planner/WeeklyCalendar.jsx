import React from 'react';
import { ChevronLeft, ChevronRight, Plus, CheckCircle2 } from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import { getWeekDays, toLocalDateStr, formatMinutesLabel } from '../../utils/dateUtils';

export const WeeklyCalendar = ({
  anchorDate,
  tasks = [],
  onPrevWeek,
  onNextWeek,
  onTodayWeek,
  onAddTaskForDate,
  onToggleComplete,
  onEditTask,
}) => {
  const days = getWeekDays(anchorDate);
  const todayStr = toLocalDateStr();

  return (
    <Card className="overflow-hidden">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Weekly Study Schedule
          </h3>
          <p className="text-xs text-slate-400">
            {days[0].monthShort} {days[0].dayNum} &ndash; {days[6].monthShort} {days[6].dayNum}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={onPrevWeek} aria-label="Previous week">
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="secondary" onClick={onTodayWeek}>
            This Week
          </Button>
          <Button size="sm" variant="outline" onClick={onNextWeek} aria-label="Next week">
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
        {days.map((day) => {
          const dayTasks = tasks.filter((t) => t.scheduledDate === day.dateStr);
          const isToday = day.dateStr === todayStr;

          return (
            <div
              key={day.dateStr}
              className={`p-3 min-h-[180px] flex flex-col justify-between ${
                isToday ? 'bg-brand-50/40 dark:bg-brand-950/20' : ''
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold uppercase text-slate-400">
                      {day.dayShort}
                    </span>
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        isToday
                          ? 'bg-brand-600 text-white'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {day.dayNum}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddTaskForDate(day.dateStr)}
                    className="p-1 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50"
                    title={`Add task on ${day.dateStr}`}
                    aria-label={`Add task on ${day.dateStr}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {dayTasks.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic py-4 text-center">No tasks</p>
                ) : (
                  <div className="space-y-1.5">
                    {dayTasks.map((t) => (
                      <div
                        key={t._id}
                        onClick={() => onEditTask(t)}
                        className={`p-2 rounded-lg border text-[11px] cursor-pointer transition-colors ${
                          t.status === 'Completed'
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/40 opacity-75'
                            : t.isOverdue
                            ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/50'
                            : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-brand-500/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span
                            className={`font-semibold leading-tight line-clamp-2 ${
                              t.status === 'Completed'
                                ? 'line-through text-slate-400'
                                : 'text-slate-800 dark:text-slate-100'
                            }`}
                          >
                            {t.title}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleComplete(t);
                            }}
                            className={`shrink-0 ${
                              t.status === 'Completed' ? 'text-emerald-500' : 'text-slate-300 hover:text-brand-600'
                            }`}
                            aria-label={`Toggle ${t.title}`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                          <span
                            className="font-mono font-bold"
                            style={{ color: t.subjectId?.color || '#7c3aed' }}
                          >
                            {t.subjectId?.code || 'TASK'}
                          </span>
                          <span>
                            {t.startTime ? `${t.startTime} • ` : ''}
                            {formatMinutesLabel(t.estimatedMinutes)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default WeeklyCalendar;
