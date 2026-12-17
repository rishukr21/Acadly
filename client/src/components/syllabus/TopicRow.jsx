import React from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  RotateCcw,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  FileText,
  Flag,
} from 'lucide-react';

const STATUS_CONFIG = {
  'Not Started': {
    icon: Circle,
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    iconColor: 'text-slate-400',
  },
  'In Progress': {
    icon: Clock,
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    iconColor: 'text-indigo-500',
  },
  Completed: {
    icon: CheckCircle2,
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    iconColor: 'text-emerald-500',
  },
  'Needs Revision': {
    icon: RotateCcw,
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    iconColor: 'text-amber-500',
  },
};

const PRIORITY_COLORS = {
  High: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40',
  Medium: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40',
  Low: 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800',
};

export const TopicRow = ({
  topic,
  isFirst,
  isLast,
  onStatusChange,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
}) => {
  const cfg = STATUS_CONFIG[topic.status] || STATUS_CONFIG['Not Started'];
  const StatusIcon = cfg.icon;

  const cycleQuickStatus = () => {
    const order = ['Not Started', 'In Progress', 'Completed', 'Needs Revision'];
    const idx = order.indexOf(topic.status);
    const next = order[(idx + 1) % order.length];
    onStatusChange(topic, next);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 hover:border-brand-500/30 transition-all group">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={cycleQuickStatus}
          className={`mt-0.5 shrink-0 transition-transform hover:scale-110 ${cfg.iconColor}`}
          title="Click to cycle status"
          aria-label={`Cycle status for ${topic.title}`}
        >
          <StatusIcon className="w-5 h-5" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-semibold ${
                topic.status === 'Completed'
                  ? 'line-through text-slate-400 dark:text-slate-500'
                  : 'text-slate-800 dark:text-slate-100'
              }`}
            >
              {topic.title}
            </span>

            <span
              className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                PRIORITY_COLORS[topic.priority] || PRIORITY_COLORS.Medium
              }`}
            >
              <Flag className="w-2.5 h-2.5" />
              {topic.priority}
            </span>

            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              {topic.difficulty}
            </span>

            <span className="text-[10px] font-medium text-slate-400">
              ~{topic.estimatedMinutes || 45}m
            </span>

            {topic.notes && (
              <span
                className="inline-flex items-center gap-1 text-[10px] font-medium text-brand-600 dark:text-brand-400"
                title="Has personal notes"
              >
                <FileText className="w-3 h-3" />
                Notes
              </span>
            )}
          </div>

          {topic.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
              {topic.description}
            </p>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pl-8 sm:pl-0">
        <select
          value={topic.status}
          onChange={(e) => onStatusChange(topic, e.target.value)}
          aria-label={`Status for ${topic.title}`}
          className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/20 ${cfg.badge}`}
        >
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Needs Revision">Needs Revision</option>
        </select>

        <div className="flex items-center gap-0.5">
          {!isFirst && (
            <button
              type="button"
              onClick={onMoveUp}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Move topic up"
              aria-label="Move topic up"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          )}
          {!isLast && (
            <button
              type="button"
              onClick={onMoveDown}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Move topic down"
              aria-label="Move topic down"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onEdit(topic)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50"
            title="Edit topic & notes"
            aria-label={`Edit ${topic.title}`}
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(topic)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            title="Delete topic"
            aria-label={`Delete ${topic.title}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TopicRow;
