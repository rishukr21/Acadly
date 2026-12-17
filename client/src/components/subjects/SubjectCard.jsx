import React from 'react';
import {
  BookOpen,
  Calendar,
  Edit2,
  Trash2,
  Layers,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';

const DIFFICULTY_STYLES = {
  Easy: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/50',
  Medium:
    'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/50',
  Hard: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200/60 dark:border-rose-800/50',
};

export const SubjectCard = ({
  subject,
  viewMode = 'grid',
  onOpen,
  onEdit,
  onDelete,
}) => {
  const formatExamDate = (exam) => {
    if (!exam?.examDate) return null;
    const d = new Date(`${exam.examDate}T00:00:00`);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const examDateFormatted = formatExamDate(subject.nextExam);

  if (viewMode === 'list') {
    return (
      <Card
        hover
        className="p-4 cursor-pointer group"
        onClick={() => onOpen(subject)}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start md:items-center gap-3.5 min-w-0 flex-1">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-subtle"
              style={{ backgroundColor: subject.color || '#7c3aed' }}
            >
              {subject.code.slice(0, 4)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono font-bold text-brand-600 dark:text-brand-400">
                  {subject.code}
                </span>
                <span className="text-[11px] text-slate-400">• Sem {subject.semester}</span>
                <span className="text-[11px] text-slate-400">• {subject.credits} Credits</span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                    DIFFICULTY_STYLES[subject.difficulty] || DIFFICULTY_STYLES.Medium
                  }`}
                >
                  {subject.difficulty}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate mt-0.5 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                {subject.name}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 shrink-0">
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1" title="Total Units">
                <Layers className="w-3.5 h-3.5" />
                {subject.totalUnits || 0} {(subject.totalUnits || 0) === 1 ? 'unit' : 'units'}
              </span>
              <span className="inline-flex items-center gap-1" title="Completed Topics">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                {subject.completedTopics || 0}/{subject.totalTopics || 0}{' '}
                {(subject.totalTopics || 0) === 1 ? 'topic' : 'topics'}
              </span>
              {examDateFormatted && (
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  Exam: {examDateFormatted}
                </span>
              )}
            </div>

            <div className="w-32 hidden sm:block">
              <ProgressBar
                percentage={subject.progressPercentage}
                color={subject.color}
                showLabel
                height="h-1.5"
              />
            </div>

            <div
              className="flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => onEdit(subject)}
                className="p-2 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50 transition-colors"
                aria-label={`Edit ${subject.name}`}
                title="Edit subject"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(subject)}
                className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                aria-label={`Delete ${subject.name}`}
                title="Delete subject"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      hover
      className="flex flex-col justify-between overflow-hidden cursor-pointer group"
      onClick={() => onOpen(subject)}
    >
      {/* Top Color Accent Strip */}
      <div className="h-1.5 w-full" style={{ backgroundColor: subject.color || '#7c3aed' }} />

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md text-white"
                style={{ backgroundColor: subject.color || '#7c3aed' }}
              >
                {subject.code}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Sem {subject.semester} • {subject.credits} Cr
              </span>
            </div>

            <div
              className="flex items-center gap-0.5 shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => onEdit(subject)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50 transition-colors"
                aria-label={`Edit ${subject.name}`}
                title="Edit subject"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(subject)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                aria-label={`Delete ${subject.name}`}
                title="Delete subject"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Subject Title & Faculty */}
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2">
              {subject.name}
            </h3>
            {subject.facultyName && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                Faculty: {subject.facultyName}
              </p>
            )}
          </div>

          {/* Badges: Difficulty & Exam */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                DIFFICULTY_STYLES[subject.difficulty] || DIFFICULTY_STYLES.Medium
              }`}
            >
              {subject.difficulty}
            </span>
            {subject.needsRevisionTopics > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/40">
                <RotateCcw className="w-2.5 h-2.5" />
                {subject.needsRevisionTopics} revision
              </span>
            )}
            {examDateFormatted && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 border border-brand-200/60 dark:border-brand-800/40">
                <Calendar className="w-2.5 h-2.5" />
                {examDateFormatted}
              </span>
            )}
          </div>
        </div>

        {/* Footer Progress & Counts */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <ProgressBar
            percentage={subject.progressPercentage}
            color={subject.color}
            showLabel
            height="h-2"
          />

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                {subject.totalUnits || 0} {(subject.totalUnits || 0) === 1 ? 'unit' : 'units'}
              </span>
              <span className="inline-flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" />
                {subject.completedTopics || 0}/{subject.totalTopics || 0}{' '}
                {(subject.totalTopics || 0) === 1 ? 'topic' : 'topics'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-brand-600 dark:text-brand-400 group-hover:translate-x-0.5 transition-transform">
              Syllabus <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default SubjectCard;
