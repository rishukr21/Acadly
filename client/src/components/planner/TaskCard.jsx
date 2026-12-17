import React from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  Flag,
  Edit2,
  Trash2,
  CalendarClock,
  AlertCircle,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import { formatDisplayDate, formatMinutesLabel } from '../../utils/dateUtils';

const PRIORITY_STYLES = {
  High: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/40',
  Medium:
    'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/40',
  Low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
};

export const TaskCard = ({
  task,
  onToggleComplete,
  onStatusChange,
  onReschedule,
  onEdit,
  onDelete,
  onMarkTopicComplete,
}) => {
  const isCompleted = task.status === 'Completed';
  const isCancelled = task.status === 'Cancelled';
  const subject = task.subjectId;
  const topic = task.topicId;

  const showExplicitTopicPrompt =
    isCompleted && topic && topic.status && topic.status !== 'Completed';

  return (
    <Card
      className={`p-4 transition-all ${
        task.isOverdue
          ? 'border-rose-300/80 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/10'
          : ''
      } ${isCompleted || isCancelled ? 'opacity-80' : ''}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        {/* Left: Check toggle & Details */}
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onToggleComplete(task)}
            className={`mt-0.5 shrink-0 transition-transform hover:scale-110 ${
              isCompleted
                ? 'text-emerald-500'
                : task.isOverdue
                ? 'text-rose-500'
                : 'text-slate-400 hover:text-brand-600'
            }`}
            aria-label={isCompleted ? `Mark "${task.title}" pending` : `Mark "${task.title}" complete`}
            title={isCompleted ? 'Reopen task' : 'Mark completed'}
          >
            {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
          </button>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {subject && (
                <span
                  className="text-[10px] font-mono font-bold px-2 py-0.5 rounded text-white"
                  style={{ backgroundColor: subject.color || '#7c3aed' }}
                >
                  {subject.code}
                </span>
              )}

              <span
                className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
                }`}
              >
                <Flag className="w-2.5 h-2.5" />
                {task.priority}
              </span>

              {task.isOverdue && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                  <AlertCircle className="w-3 h-3" />
                  Overdue
                </span>
              )}
            </div>

            <h4
              className={`text-sm font-bold leading-snug ${
                isCompleted || isCancelled
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {task.title}
            </h4>

            {task.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {task.description}
              </p>
            )}

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatDisplayDate(task.scheduledDate)}
                {task.startTime ? ` at ${task.startTime}` : ''}
              </span>

              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Planned: {formatMinutesLabel(task.estimatedMinutes)}
              </span>

              {topic && (
                <span className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 font-medium">
                  <BookOpen className="w-3.5 h-3.5" />
                  Topic: {topic.title} ({topic.status})
                </span>
              )}
            </div>

            {/* Explicit opt-in to mark linked syllabus topic complete */}
            {showExplicitTopicPrompt && onMarkTopicComplete && (
              <div className="mt-2 p-2.5 rounded-xl bg-brand-50/70 dark:bg-brand-950/40 border border-brand-200/60 dark:border-brand-850/60 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-brand-800 dark:text-brand-200">
                  <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                  Linked topic &ldquo;{topic.title}&rdquo; is still {topic.status}.
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onMarkTopicComplete(task)}
                >
                  Mark Topic Complete
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Status Select & Actions */}
        <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0 pl-8 sm:pl-0">
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task, e.target.value)}
            aria-label={`Status for ${task.title}`}
            className="text-[11px] font-semibold rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button
            type="button"
            onClick={() => onReschedule(task)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50 transition-colors"
            title="Reschedule task"
            aria-label={`Reschedule ${task.title}`}
          >
            <CalendarClock className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50 transition-colors"
            title="Edit task"
            aria-label={`Edit ${task.title}`}
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            title="Delete task"
            aria-label={`Delete ${task.title}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Card>
  );
};

export default TaskCard;
