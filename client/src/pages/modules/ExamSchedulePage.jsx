import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Plus, Calendar, BookOpen, Sparkles } from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import FilterBar from '../../components/common/FilterBar';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import CountdownTimer from '../../components/exams/CountdownTimer';
import ExamCard from '../../components/exams/ExamCard';
import ExamFormModal from '../../components/exams/ExamFormModal';
import ExamCalendarView from '../../components/exams/ExamCalendarView';
import { examService } from '../../services/examService';
import { subjectService } from '../../services/subjectService';
import { useToast } from '../../context/ToastContext';
import { formatDisplayDate } from '../../utils/dateUtils';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'timetable', label: 'Chronological Timetable' },
  { id: 'calendar', label: 'Calendar View' },
  { id: 'completed', label: 'Completed' },
];

export const ExamSchedulePage = () => {
  const toast = useToast();

  const [tab, setTab] = useState('upcoming');
  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [deletingExam, setDeletingExam] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [examsRes, subjectsRes] = await Promise.all([
        examService.getAll({ subjectId: subjectFilter, examType: typeFilter }),
        subjectService.getAll(),
      ]);
      if (examsRes.success) setExams(examsRes.data?.exams || []);
      if (subjectsRes.success) setSubjects(subjectsRes.data?.subjects || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load examinations.');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, typeFilter, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const nextUpcomingExam = useMemo(
    () => exams.find((e) => !e.isPast) || null,
    [exams]
  );

  const filteredExams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exams.filter((e) => {
      if (q) {
        const hit =
          e.title.toLowerCase().includes(q) ||
          (e.subjectId?.name || '').toLowerCase().includes(q) ||
          (e.subjectId?.code || '').toLowerCase().includes(q) ||
          (e.venue || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (tab === 'upcoming') return !e.isPast;
      if (tab === 'completed') return e.isPast;
      return true;
    });
  }, [exams, search, tab]);

  const handleSaveExam = async (payload) => {
    setSaving(true);
    try {
      if (editingExam) {
        await examService.update(editingExam._id, payload);
        toast.success('Examination updated successfully!');
      } else {
        await examService.create(payload);
        toast.success('Examination scheduled!');
      }
      setFormOpen(false);
      setEditingExam(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to save examination.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExam = async () => {
    if (!deletingExam) return;
    setSaving(true);
    try {
      await examService.remove(deletingExam._id);
      toast.success('Examination deleted.');
      setDeletingExam(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to delete examination.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Exam Timetable &amp; Countdown
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track upcoming exams, live countdowns, urgency alerts, and subject syllabus readiness.
          </p>
        </div>

        <Button
          onClick={() => {
            if (subjects.length === 0) {
              toast.info('Please add a subject first before scheduling an exam.');
              return;
            }
            setEditingExam(null);
            setFormOpen(true);
          }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add Examination
        </Button>
      </div>

      {/* No subjects hint */}
      {!loading && subjects.length === 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-800 dark:text-amber-200">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Add your subjects first so you can link examinations and view syllabus coverage %.</span>
          </div>
          <Link to="/dashboard/subjects">
            <Button size="sm" variant="secondary">
              Go to My Subjects
            </Button>
          </Link>
        </div>
      )}

      {/* Next Upcoming Exam Spotlight */}
      {nextUpcomingExam && (
        <div className="rounded-2xl p-6 bg-gradient-to-r from-brand-900 via-indigo-950 to-slate-950 text-white shadow-elevated border border-brand-850 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-brand-200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next Upcoming Examination • {nextUpcomingExam.examType}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {nextUpcomingExam.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              {nextUpcomingExam.subjectId?.code} — {nextUpcomingExam.subjectId?.name} •{' '}
              {formatDisplayDate(nextUpcomingExam.examDate)} at {nextUpcomingExam.startTime}
              {nextUpcomingExam.venue ? ` • ${nextUpcomingExam.venue}` : ''}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
            <CountdownTimer targetDateTime={nextUpcomingExam.examDateTime} variant="blocks" />
          </div>
        </div>
      )}

      {/* View Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-brand-600 text-white shadow-subtle'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search exams, codes, or venues..."
      >
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          aria-label="Filter exams by subject"
          className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 px-3 py-2"
        >
          <option value="all">All Subjects</option>
          {subjects.map((s) => (
            <option key={s._id} value={s._id}>
              {s.code} — {s.name}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label="Filter exams by type"
          className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 px-3 py-2"
        >
          <option value="all">All Exam Types</option>
          <option value="Mid Semester">Mid Semester</option>
          <option value="End Semester">End Semester</option>
          <option value="Practical">Practical</option>
          <option value="Internal">Internal</option>
          <option value="Other">Other</option>
        </select>
      </FilterBar>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : tab === 'calendar' ? (
        <ExamCalendarView
          exams={filteredExams}
          onEditExam={(exam) => {
            setEditingExam(exam);
            setFormOpen(true);
          }}
        />
      ) : tab === 'timetable' ? (
        filteredExams.length === 0 ? (
          <EmptyState
            icon={<Calendar className="w-7 h-7" />}
            title="Your exam timetable is empty"
            description="Schedule your mid-semester, end-semester, or practical exams to view a chronological timetable."
            actionLabel={subjects.length > 0 ? 'Add Examination' : undefined}
            onAction={
              subjects.length > 0
                ? () => {
                    setEditingExam(null);
                    setFormOpen(true);
                  }
                : undefined
            }
          />
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                    <th className="py-3 px-4 font-bold">Date &amp; Time</th>
                    <th className="py-3 px-4 font-bold">Subject</th>
                    <th className="py-3 px-4 font-bold">Exam</th>
                    <th className="py-3 px-4 font-bold">Venue</th>
                    <th className="py-3 px-4 font-bold">Syllabus</th>
                    <th className="py-3 px-4 font-bold">Countdown</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredExams.map((exam) => (
                    <tr
                      key={exam._id}
                      onClick={() => {
                        setEditingExam(exam);
                        setFormOpen(true);
                      }}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-900/60 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {formatDisplayDate(exam.examDate)} • {exam.startTime}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className="font-mono font-bold px-2 py-0.5 rounded text-white text-[10px]"
                          style={{ backgroundColor: exam.subjectId?.color || '#7c3aed' }}
                        >
                          {exam.subjectId?.code}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        {exam.title}
                        <span className="block text-[11px] font-normal text-slate-400">
                          {exam.examType}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                        {exam.venue || '—'}
                      </td>
                      <td className="py-3 px-4 font-bold text-brand-600 dark:text-brand-400">
                        {exam.subjectProgress?.progressPercentage || 0}%
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <CountdownTimer targetDateTime={exam.examDateTime} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )
      ) : filteredExams.length === 0 ? (
        <EmptyState
          icon={<Clock className="w-7 h-7" />}
          title={
            tab === 'completed'
              ? 'No completed examinations yet'
              : 'No upcoming examinations scheduled'
          }
          description={
            tab === 'completed'
              ? 'Past examinations automatically appear here once their scheduled time passes.'
              : 'Add your first examination date to activate live countdowns and urgency highlights.'
          }
          actionLabel={tab === 'upcoming' && subjects.length > 0 ? 'Add First Examination' : undefined}
          onAction={
            tab === 'upcoming' && subjects.length > 0
              ? () => {
                  setEditingExam(null);
                  setFormOpen(true);
                }
              : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredExams.map((exam) => (
            <ExamCard
              key={exam._id}
              exam={exam}
              onEdit={(ex) => {
                setEditingExam(ex);
                setFormOpen(true);
              }}
              onDelete={setDeletingExam}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <ExamFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingExam(null);
        }}
        onSubmit={handleSaveExam}
        subjects={subjects}
        initialData={editingExam}
        isLoading={saving}
      />

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={Boolean(deletingExam)}
        onClose={() => setDeletingExam(null)}
        onConfirm={handleDeleteExam}
        title="Delete Examination"
        message={`Are you sure you want to delete "${deletingExam?.title}"?`}
        confirmLabel="Delete Exam"
        isLoading={saving}
      />
    </div>
  );
};

export default ExamSchedulePage;
