import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  Clock,
  Sparkles,
  Flame,
  Plus,
  CheckCircle2,
  Circle,
  Timer,
  BarChart3,
  ArrowRight,
  RotateCcw,
  ChevronRight,
  ListTodo,
} from 'lucide-react';
import Card, { CardHeader, CardTitle, CardContent } from '../components/common/Card';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ProgressBar from '../components/common/ProgressBar';
import ProgressRing from '../components/common/ProgressRing';
import CountdownTimer from '../components/exams/CountdownTimer';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { dashboardService } from '../services/dashboardService';
import { taskService } from '../services/taskService';
import { formatDisplayDate, formatMinutesLabel } from '../utils/dateUtils';

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = useCallback(async () => {
    try {
      const res = await dashboardService.getSummary();
      if (res.success) {
        setSummary(res.data);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load dashboard summary.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleToggleTodayTask = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await taskService.update(task._id, { status: nextStatus });
      toast.success(nextStatus === 'Completed' ? 'Task completed!' : 'Task reopened.');
      loadSummary();
    } catch (err) {
      toast.error(err.message || 'Could not update task.');
    }
  };

  const syllabus = summary?.syllabus || {
    totalSubjects: 0,
    totalTopics: 0,
    completedTopics: 0,
    needsRevisionTopics: 0,
    pendingTopics: 0,
    progressPercentage: 0,
  };
  const subjectList = summary?.subjects || [];
  const tasksSummary = summary?.tasks || {
    total: 0,
    completed: 0,
    remaining: 0,
    plannedMinutes: 0,
    completionPercentage: 0,
    items: [],
  };
  const nearestExam = summary?.exams?.nearestExam || null;
  const upcomingExams = summary?.exams?.upcoming || [];

  // Choose primary subject to "Continue preparation"
  const activeSubject =
    subjectList.find((s) => s.totalTopics > 0 && s.progressPercentage < 100) || subjectList[0];

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Nearest Exam Spotlight */}
      <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-brand-900 via-indigo-950 to-slate-950 text-white relative overflow-hidden shadow-elevated border border-brand-850">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-semibold text-brand-200">
              <Sparkles className="w-3.5 h-3.5 text-brand-300" />
              <span>
                {user?.degree || 'B.Tech'} {user?.branch || 'Engineering'} • Semester {user?.semester || 1}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome to your study hub,{' '}
              <span className="whitespace-nowrap">{user?.name?.split(' ')[0] || 'Student'}! 👋</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              {syllabus.totalSubjects === 0
                ? 'Start by adding your semester subjects, syllabus topics, study tasks, and exam timetable.'
                : `You have ${syllabus.totalSubjects} active subject(s) with ${syllabus.progressPercentage}% weighted syllabus coverage.`}
            </p>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button
                size="sm"
                variant="inverted"
                onClick={() => navigate('/dashboard/subjects')}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Subject
              </Button>
              <Button
                size="sm"
                variant="outlineLight"
                onClick={() => navigate('/dashboard/planner')}
                leftIcon={<CalendarDays className="w-3.5 h-3.5" />}
              >
                Create Study Task
              </Button>
              <Button
                size="sm"
                variant="outlineLight"
                onClick={() => navigate('/dashboard/exams')}
                leftIcon={<Clock className="w-3.5 h-3.5" />}
              >
                Add Examination
              </Button>
              {activeSubject && (
                <Button
                  size="sm"
                  variant="outlineLight"
                  onClick={() => navigate(`/dashboard/subjects/${activeSubject._id}`)}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Continue {activeSubject.code}
                </Button>
              )}
            </div>
          </div>

          {/* Nearest Examination Countdown Widget */}
          <div className="shrink-0">
            {nearestExam ? (
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2.5">
                <span className="text-[10px] uppercase font-bold tracking-wider text-brand-200 block">
                  Nearest Examination
                </span>
                <div>
                  <p className="text-sm font-bold text-white leading-tight">
                    {nearestExam.subjectId?.code} — {nearestExam.title}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    {formatDisplayDate(nearestExam.examDate)} at {nearestExam.startTime}
                  </p>
                </div>
                <CountdownTimer targetDateTime={nearestExam.examDateTime} variant="blocks" />
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 max-w-xs">
                <span className="font-semibold text-white block mb-1">No Upcoming Exams</span>
                Schedule your exam dates in Exam Schedule to display a live countdown here.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Weighted Syllabus Completion */}
        <Card className="p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Overall Syllabus
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {loading ? '—' : `${syllabus.progressPercentage}%`}
              </span>
              <span className="text-xs text-slate-400">Weighted</span>
            </div>
            <p className="text-[11px] text-slate-400">
              {syllabus.totalSubjects} subject(s) • {syllabus.totalTopics} topics
            </p>
          </div>
          <ProgressRing
            percentage={syllabus.progressPercentage}
            size={68}
            strokeWidth={6}
          />
        </Card>

        {/* Topic Breakdown */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Syllabus Topics
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {loading ? '—' : `${syllabus.completedTopics} / ${syllabus.totalTopics}`}
              </span>
              <span className="text-xs text-slate-400">Completed</span>
            </div>
            <div className="flex items-center gap-3 text-[11px] mt-2">
              <span className="text-slate-500 dark:text-slate-400">
                Pending: <strong className="text-slate-700 dark:text-slate-200">{syllabus.pendingTopics}</strong>
              </span>
              <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                <RotateCcw className="w-3 h-3" />
                Revision: <strong>{syllabus.needsRevisionTopics}</strong>
              </span>
            </div>
          </div>
        </Card>

        {/* Today's Tasks Completion */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Today&apos;s Study Tasks
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <ListTodo className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {loading ? '—' : `${tasksSummary.completionPercentage}%`}
              </span>
              <span className="text-xs text-slate-400">
                ({tasksSummary.completed}/{tasksSummary.total} done)
              </span>
            </div>
            <ProgressBar
              percentage={tasksSummary.completionPercentage}
              height="h-1.5"
              className="mt-2"
            />
            <p className="text-[11px] text-slate-400 mt-1.5">
              Planned: {formatMinutesLabel(tasksSummary.plannedMinutes)}
            </p>
          </div>
        </Card>

        {/* Future Phase Placeholder Card: Streaks & Study Hours */}
        <Card className="p-5 border-dashed">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Study Hours &amp; Streak
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-300">
              Phase 3
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950/40 flex items-center justify-center text-orange-500 shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Pomodoro &amp; Streak Tracking
              </p>
              <p className="text-[11px] text-slate-400">
                Logged study hours &amp; streaks activate in Phase 3.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Subject-wise Progress + Today's Tasks */}
        <div className="lg:col-span-8 space-y-6">
          {/* Subject-wise Progress */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Subject-wise Preparation</CardTitle>
                <p className="text-xs text-slate-400 mt-0.5">
                  Click any subject to manage units, chapters, and topics
                </p>
              </div>
              <Link to="/dashboard/subjects">
                <Button size="sm" variant="outline" leftIcon={<Plus className="w-3.5 h-3.5" />}>
                  Manage
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {subjectList.length === 0 ? (
                <EmptyState
                  icon={<BookOpen className="w-6 h-6" />}
                  title="You haven't added any subjects yet"
                  description="Add your semester subjects to build your syllabus hierarchy and monitor completion progress."
                  actionLabel="Add First Subject"
                  onAction={() => navigate('/dashboard/subjects')}
                />
              ) : (
                <div className="space-y-3">
                  {subjectList.map((sub) => (
                    <Link
                      key={sub._id}
                      to={`/dashboard/subjects/${sub._id}`}
                      className="block p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800 hover:border-brand-500/40 transition-all group"
                    >
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="text-[11px] font-mono font-bold px-2 py-0.5 rounded text-white shrink-0"
                            style={{ backgroundColor: sub.color || '#7c3aed' }}
                          >
                            {sub.code}
                          </span>
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-brand-600 dark:group-hover:text-brand-400">
                            {sub.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 text-xs">
                          <span className="text-slate-400">
                            {sub.completedTopics}/{sub.totalTopics} topics
                          </span>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {sub.progressPercentage}%
                          </span>
                        </div>
                      </div>
                      <ProgressBar
                        percentage={sub.progressPercentage}
                        color={sub.color}
                        height="h-1.5"
                      />
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Today's Study Tasks */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Today&apos;s Study Tasks</CardTitle>
                <p className="text-xs text-slate-400 mt-0.5">
                  {tasksSummary.remaining} remaining • {formatMinutesLabel(tasksSummary.plannedMinutes)} planned
                </p>
              </div>
              <Link to="/dashboard/planner">
                <Button size="sm" variant="outline" rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Open Planner
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {tasksSummary.items.length === 0 ? (
                <EmptyState
                  icon={<CalendarDays className="w-6 h-6" />}
                  title="No study tasks scheduled for today"
                  description="Schedule focused tasks in your Study Planner to organize your daily preparation."
                  actionLabel="Open Study Planner"
                  onAction={() => navigate('/dashboard/planner')}
                />
              ) : (
                <div className="space-y-2.5">
                  {tasksSummary.items.map((task) => (
                    <div
                      key={task._id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => handleToggleTodayTask(task)}
                          className={`shrink-0 ${
                            task.status === 'Completed'
                              ? 'text-emerald-500'
                              : 'text-slate-400 hover:text-brand-600'
                          }`}
                          aria-label={`Toggle ${task.title}`}
                        >
                          {task.status === 'Completed' ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold truncate ${
                              task.status === 'Completed'
                                ? 'line-through text-slate-400'
                                : 'text-slate-800 dark:text-slate-100'
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {task.subjectId?.code}
                            {task.startTime ? ` • ${task.startTime}` : ''} •{' '}
                            {formatMinutesLabel(task.estimatedMinutes)}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                        {task.priority}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column (4 cols): Upcoming Exams + Future Phase Notice */}
        <div className="lg:col-span-4 space-y-6">
          {/* Upcoming Examinations */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Upcoming Exams</CardTitle>
              <Link
                to="/dashboard/exams"
                className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
              >
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {upcomingExams.length === 0 ? (
                <EmptyState
                  icon={<Clock className="w-6 h-6" />}
                  title="No upcoming exams scheduled"
                  description="Add your mid-term, end-sem, or practical exam dates to track live countdowns."
                  actionLabel="Open Exam Schedule"
                  onAction={() => navigate('/dashboard/exams')}
                />
              ) : (
                <div className="space-y-3">
                  {upcomingExams.map((exam) => (
                    <div
                      key={exam._id}
                      className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-[10px] font-mono font-bold px-2 py-0.5 rounded text-white"
                          style={{ backgroundColor: exam.subjectId?.color || '#7c3aed' }}
                        >
                          {exam.subjectId?.code}
                        </span>
                        <CountdownTimer targetDateTime={exam.examDateTime} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {exam.title}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {formatDisplayDate(exam.examDate)} at {exam.startTime} • Syllabus:{' '}
                          {exam.subjectProgress?.progressPercentage || 0}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Future-Phase Modules Preview (Clearly Labelled) */}
          <Card className="p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Upcoming Phases
            </h4>
            <div className="space-y-2">
              <Link
                to="/dashboard/revision"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 hover:border-brand-500/30 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <RotateCcw className="w-4 h-4 text-amber-500" />
                  <div>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
                      Revision Scheduler
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {syllabus.needsRevisionTopics} topic(s) flagged • Coming Soon
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                to="/dashboard/pomodoro"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 hover:border-brand-500/30 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Timer className="w-4 h-4 text-brand-600" />
                  <div>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
                      Pomodoro Focus Timer
                    </span>
                    <span className="text-[10px] text-slate-400">Phase 3 Study Tracking</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                to="/dashboard/ai-assistant"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 hover:border-brand-500/30 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-brand-600" />
                  <div>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
                      AI Study Recommendations
                    </span>
                    <span className="text-[10px] text-slate-400">Phase 3 AI Tutor</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                to="/dashboard/analytics"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 hover:border-brand-500/30 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <BarChart3 className="w-4 h-4 text-indigo-500" />
                  <div>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
                      Study Hours &amp; Analytics
                    </span>
                    <span className="text-[10px] text-slate-400">Phase 3 Insights</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
