import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ListTodo,
  BookOpen,
} from 'lucide-react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import FilterBar from '../../components/common/FilterBar';
import ProgressBar from '../../components/common/ProgressBar';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TaskCard from '../../components/planner/TaskCard';
import TaskFormModal from '../../components/planner/TaskFormModal';
import WeeklyCalendar from '../../components/planner/WeeklyCalendar';
import { taskService } from '../../services/taskService';
import { subjectService } from '../../services/subjectService';
import { syllabusService } from '../../services/syllabusService';
import { useToast } from '../../context/ToastContext';
import {
  toLocalDateStr,
  addDaysToDateStr,
  formatDisplayDate,
  formatMinutesLabel,
} from '../../utils/dateUtils';

const VIEWS = [
  { id: 'today', label: "Today's Tasks" },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Completed' },
  { id: 'weekly', label: 'Weekly Calendar' },
];

export const StudyPlannerPage = () => {
  const toast = useToast();
  const todayStr = toLocalDateStr();

  const [view, setView] = useState('today');
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals
  const [modalState, setModalState] = useState({
    open: false,
    mode: 'full',
    initial: null,
    defaultDate: todayStr,
  });
  const [saving, setSaving] = useState(false);
  const [deletingTask, setDeletingTask] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [tasksRes, subjectsRes] = await Promise.all([
        taskService.getAll({
          subjectId: subjectFilter,
          priority: priorityFilter,
          status: statusFilter,
        }),
        subjectService.getAll(),
      ]);

      if (tasksRes.success) setTasks(tasksRes.data?.tasks || []);
      if (subjectsRes.success) setSubjects(subjectsRes.data?.subjects || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load study planner.');
    } finally {
      setLoading(false);
    }
  }, [subjectFilter, priorityFilter, statusFilter, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Daily stats for selectedDate (defaults to Today)
  const dayTasks = useMemo(
    () => tasks.filter((t) => t.scheduledDate === selectedDate),
    [tasks, selectedDate]
  );

  const dailyStats = useMemo(() => {
    const active = dayTasks.filter((t) => t.status !== 'Cancelled');
    const total = active.length;
    const completed = active.filter((t) => t.status === 'Completed').length;
    const remaining = total - completed;
    const plannedMinutes = active.reduce((acc, t) => acc + (t.estimatedMinutes || 0), 0);
    const completionPct = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, remaining, plannedMinutes, completionPct };
  }, [dayTasks]);

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = tasks.filter((t) => {
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (t.subjectId?.name || '').toLowerCase().includes(q) ||
        (t.subjectId?.code || '').toLowerCase().includes(q)
      );
    });

    switch (view) {
      case 'today':
        return filtered.filter((t) => t.scheduledDate === selectedDate);
      case 'upcoming':
        return filtered.filter(
          (t) =>
            t.scheduledDate > todayStr &&
            t.status !== 'Completed' &&
            t.status !== 'Cancelled'
        );
      case 'overdue':
        return filtered.filter((t) => t.isOverdue);
      case 'completed':
        return filtered.filter((t) => t.status === 'Completed');
      default:
        return filtered;
    }
  }, [tasks, search, view, selectedDate, todayStr]);

  const overdueCount = useMemo(() => tasks.filter((t) => t.isOverdue).length, [tasks]);

  const handleSaveTask = async (payload) => {
    setSaving(true);
    try {
      if (modalState.initial) {
        await taskService.update(modalState.initial._id, payload);
        toast.success(
          modalState.mode === 'reschedule' ? 'Task rescheduled!' : 'Study task updated!'
        );
      } else {
        await taskService.create(payload);
        toast.success('Study task created!');
      }
      setModalState({ open: false, mode: 'full', initial: null, defaultDate: selectedDate });
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Could not save study task.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await taskService.update(task._id, { status: nextStatus });
      toast.success(
        nextStatus === 'Completed'
          ? 'Task marked completed!'
          : 'Task reopened.'
      );
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update task.');
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      await taskService.update(task._id, { status: newStatus });
      toast.success(`Updated status to ${newStatus}`);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    }
  };

  const handleMarkTopicComplete = async (task) => {
    const topicId = task.topicId?._id || task.topicId;
    if (!topicId) return;
    try {
      await syllabusService.updateTopic(topicId, { status: 'Completed' });
      toast.success(`Marked syllabus topic "${task.topicId?.title}" as Completed!`);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to mark topic complete.');
    }
  };

  const handleDeleteTask = async () => {
    if (!deletingTask) return;
    setSaving(true);
    try {
      await taskService.remove(deletingTask._id);
      toast.success('Study task deleted.');
      setDeletingTask(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to delete task.');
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
            Daily &amp; Weekly Study Planner
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Schedule study sessions, link syllabus topics, and keep track of pending or overdue tasks.
          </p>
        </div>

        <Button
          onClick={() => {
            if (subjects.length === 0) {
              toast.info('Please add a subject first before scheduling study tasks.');
              return;
            }
            setModalState({
              open: true,
              mode: 'full',
              initial: null,
              defaultDate: selectedDate,
            });
          }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Quick Add Task
        </Button>
      </div>

      {/* No subjects banner */}
      {!loading && subjects.length === 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-800 dark:text-amber-200">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Add at least one subject in My Subjects so you can organize study tasks by course.</span>
          </div>
          <Link to="/dashboard/subjects">
            <Button size="sm" variant="secondary">
              Go to My Subjects
            </Button>
          </Link>
        </div>
      )}

      {/* Daily Summary Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <Card className="p-4">
          <span className="text-[11px] font-semibold text-slate-400 block">
            {selectedDate === todayStr ? "Today's Tasks" : formatDisplayDate(selectedDate)}
          </span>
          <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
            {dailyStats.total}
          </span>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] font-semibold text-slate-400 block">Completed</span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block">
            {dailyStats.completed}
          </span>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] font-semibold text-slate-400 block">Remaining</span>
          <span className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1 block">
            {dailyStats.remaining}
          </span>
        </Card>

        <Card className="p-4">
          <span className="text-[11px] font-semibold text-slate-400 block">
            Planned Duration
          </span>
          <span className="text-2xl font-black text-brand-600 dark:text-brand-400 mt-1 block">
            {formatMinutesLabel(dailyStats.plannedMinutes)}
          </span>
          <span className="text-[10px] text-slate-400">Scheduled (not logged hrs)</span>
        </Card>

        <Card className="p-4 col-span-2 sm:col-span-1 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-slate-400">Daily Completion</span>
            <span className="text-slate-900 dark:text-white">{dailyStats.completionPct}%</span>
          </div>
          <ProgressBar percentage={dailyStats.completionPct} height="h-2" className="mt-2" />
        </Card>
      </div>

      {/* View Switcher & Date Stepper */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setView(v.id)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                view === v.id
                  ? 'bg-brand-600 text-white shadow-subtle'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>{v.label}</span>
              {v.id === 'overdue' && overdueCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-bold">
                  {overdueCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {view === 'today' && (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedDate(addDaysToDateStr(selectedDate, -1))}
              aria-label="Previous day"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              aria-label="Select planner date"
              className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold px-3 py-1.5 text-slate-800 dark:text-slate-100"
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setSelectedDate(todayStr)}
            >
              Today
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSelectedDate(addDaysToDateStr(selectedDate, 1))}
              aria-label="Next day"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Filters */}
      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search tasks or subjects..."
      >
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          aria-label="Filter by subject"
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
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
          className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 px-3 py-2"
        >
          <option value="all">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 px-3 py-2"
        >
          <option value="all">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </FilterBar>

      {/* Main Content */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : view === 'weekly' ? (
        <WeeklyCalendar
          anchorDate={selectedDate}
          tasks={visibleTasks}
          onPrevWeek={() => setSelectedDate(addDaysToDateStr(selectedDate, -7))}
          onNextWeek={() => setSelectedDate(addDaysToDateStr(selectedDate, 7))}
          onTodayWeek={() => setSelectedDate(todayStr)}
          onAddTaskForDate={(dateStr) => {
            if (subjects.length === 0) {
              toast.info('Add a subject first to schedule a task.');
              return;
            }
            setModalState({
              open: true,
              mode: 'full',
              initial: null,
              defaultDate: dateStr,
            });
          }}
          onToggleComplete={handleToggleComplete}
          onEditTask={(task) =>
            setModalState({
              open: true,
              mode: 'full',
              initial: task,
              defaultDate: task.scheduledDate,
            })
          }
        />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          icon={<ListTodo className="w-7 h-7" />}
          title={
            view === 'overdue'
              ? 'Zero overdue tasks!'
              : view === 'completed'
              ? 'No completed tasks yet'
              : `No study tasks for ${view === 'today' ? formatDisplayDate(selectedDate) : view}`
          }
          description={
            view === 'overdue'
              ? 'Great job staying on top of your planned study schedule.'
              : 'Create a study task to allocate dedicated time toward your syllabus topics.'
          }
          actionLabel={subjects.length > 0 ? 'Add Study Task' : undefined}
          onAction={
            subjects.length > 0
              ? () =>
                  setModalState({
                    open: true,
                    mode: 'full',
                    initial: null,
                    defaultDate: selectedDate,
                  })
              : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {visibleTasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onStatusChange={handleStatusChange}
              onReschedule={(t) =>
                setModalState({
                  open: true,
                  mode: 'reschedule',
                  initial: t,
                  defaultDate: t.scheduledDate,
                })
              }
              onEdit={(t) =>
                setModalState({
                  open: true,
                  mode: 'full',
                  initial: t,
                  defaultDate: t.scheduledDate,
                })
              }
              onDelete={setDeletingTask}
              onMarkTopicComplete={handleMarkTopicComplete}
            />
          ))}
        </div>
      )}

      {/* Task Modal */}
      <TaskFormModal
        isOpen={modalState.open}
        onClose={() =>
          setModalState({ open: false, mode: 'full', initial: null, defaultDate: selectedDate })
        }
        onSubmit={handleSaveTask}
        subjects={subjects}
        initialData={modalState.initial}
        defaultDate={modalState.defaultDate}
        mode={modalState.mode}
        isLoading={saving}
      />

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleDeleteTask}
        title="Delete Study Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"?`}
        confirmLabel="Delete Task"
        isLoading={saving}
      />
    </div>
  );
};

export default StudyPlannerPage;
