import React from 'react';
import { Calendar, Clock, MapPin, Award, Edit2, Trash2, BookOpen } from 'lucide-react';
import Card from '../common/Card';
import ProgressBar from '../common/ProgressBar';
import CountdownTimer, { getCountdownParts } from './CountdownTimer';
import { formatDisplayDate, formatMinutesLabel } from '../../utils/dateUtils';

export const ExamCard = ({ exam, onEdit, onDelete }) => {
  const subject = exam.subjectId;
  const { urgency, isPast } = getCountdownParts(exam.examDateTime);
  const progress = exam.subjectProgress?.progressPercentage || 0;

  const urgencyBorder =
    isPast
      ? 'border-slate-200/80 dark:border-slate-800 opacity-85'
      : urgency === 'critical'
      ? 'border-rose-300 dark:border-rose-900/70'
      : urgency === 'warning'
      ? 'border-amber-300 dark:border-amber-900/70'
      : 'border-emerald-200/80 dark:border-emerald-900/40';

  return (
    <Card className={`p-5 transition-all ${urgencyBorder}`}>
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-2.5 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {subject && (
              <span
                className="text-[11px] font-mono font-bold px-2 py-0.5 rounded text-white"
                style={{ backgroundColor: subject.color || '#7c3aed' }}
              >
                {subject.code}
              </span>
            )}
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {exam.examType}
            </span>
            <CountdownTimer targetDateTime={exam.examDateTime} />
          </div>

          <div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
              {exam.title}
            </h4>
            {subject && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {subject.name} (Semester {subject.semester})
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
              <Calendar className="w-3.5 h-3.5 text-brand-500" />
              {formatDisplayDate(exam.examDate)} at {exam.startTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {formatMinutesLabel(exam.durationMinutes)}
            </span>
            {exam.venue && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {exam.venue}
              </span>
            )}
            {exam.maxMarks && (
              <span className="inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                {exam.maxMarks} Marks
              </span>
            )}
          </div>

          {exam.instructions && (
            <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
              {exam.instructions}
            </p>
          )}
        </div>

        {/* Right: Syllabus Readiness & Actions */}
        <div className="flex flex-col justify-between gap-3 md:w-52 shrink-0">
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => onEdit(exam)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50 transition-colors"
              aria-label={`Edit ${exam.title}`}
              title="Edit exam"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(exam)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              aria-label={`Delete ${exam.title}`}
              title="Delete exam"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                <BookOpen className="w-3 h-3 text-brand-500" />
                Syllabus Covered
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{progress}%</span>
            </div>
            <ProgressBar
              percentage={progress}
              color={subject?.color || '#7c3aed'}
              height="h-1.5"
            />
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ExamCard;
