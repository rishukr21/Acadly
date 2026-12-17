import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Plus, LayoutGrid, List } from 'lucide-react';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import FilterBar from '../../components/common/FilterBar';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import SubjectCard from '../../components/subjects/SubjectCard';
import SubjectFormModal from '../../components/subjects/SubjectFormModal';
import { subjectService } from '../../services/subjectService';
import { useToast } from '../../context/ToastContext';

export const MySubjectsPage = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');

  // Filters & sorting
  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deletingSubject, setDeletingSubject] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const response = await subjectService.getAll({
        search,
        semester: semesterFilter,
        difficulty: difficultyFilter,
        sort: sortBy,
      });
      if (response.success) {
        setSubjects(response.data?.subjects || []);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load subjects.');
    } finally {
      setLoading(false);
    }
  }, [search, semesterFilter, difficultyFilter, sortBy, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSubjects();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchSubjects]);

  const handleOpenCreate = () => {
    setEditingSubject(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (subject) => {
    setEditingSubject(subject);
    setFormOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (editingSubject) {
        const res = await subjectService.update(editingSubject._id, payload);
        if (res.success) {
          toast.success('Subject updated successfully!');
          setFormOpen(false);
          fetchSubjects();
        }
      } else {
        const res = await subjectService.create(payload);
        if (res.success) {
          toast.success('Subject added successfully!');
          setFormOpen(false);
          fetchSubjects();
        }
      }
    } catch (err) {
      toast.error(err.message || 'Failed to save subject.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingSubject) return;
    setDeleting(true);
    try {
      const res = await subjectService.remove(deletingSubject._id);
      if (res.success) {
        toast.success(`Deleted "${deletingSubject.name}".`);
        setDeletingSubject(null);
        fetchSubjects();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to delete subject.');
    } finally {
      setDeleting(false);
    }
  };

  const buildDeleteWarning = (subject) => {
    if (!subject) return '';
    const parts = [];
    if (subject.totalUnits > 0) parts.push(`${subject.totalUnits} unit(s)`);
    if (subject.totalTopics > 0) parts.push(`${subject.totalTopics} topic(s)`);
    if (subject.linkedTasksCount > 0) parts.push(`${subject.linkedTasksCount} study task(s)`);
    if (subject.linkedExamsCount > 0) parts.push(`${subject.linkedExamsCount} exam(s)`);

    if (parts.length === 0) {
      return 'This action cannot be undone.';
    }
    return `Cascade deletion warning: Removing this subject will permanently delete ${parts.join(', ')}.`;
  };

  const hasActiveFilters = search.trim() || semesterFilter !== 'all' || difficultyFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            My Subjects
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your semester courses, syllabus coverage, credits, and exam readiness.
          </p>
        </div>

        <Button onClick={handleOpenCreate} leftIcon={<Plus className="w-4 h-4" />}>
          Add Subject
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, code, or faculty..."
        rightActions={
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-subtle'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              aria-label="Grid view"
              title="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-brand-600 shadow-subtle'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
              aria-label="List view"
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        }
      >
        <select
          value={semesterFilter}
          onChange={(e) => setSemesterFilter(e.target.value)}
          aria-label="Filter by semester"
          className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        >
          <option value="all">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={s}>
              Semester {s}
            </option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value)}
          aria-label="Filter by difficulty"
          className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        >
          <option value="all">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort subjects"
          className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        >
          <option value="recent">Newest First</option>
          <option value="name">Name (A–Z)</option>
          <option value="code">Code (A–Z)</option>
          <option value="semester">Semester</option>
          <option value="credits">Credits (High–Low)</option>
          <option value="progress_desc">Progress (High–Low)</option>
          <option value="progress_asc">Progress (Low–High)</option>
        </select>
      </FilterBar>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 animate-pulse space-y-4"
            >
              <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-3 w-1/2 bg-slate-100 dark:bg-slate-800 rounded" />
              <div className="pt-6 space-y-2">
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full" />
                <div className="h-3 w-1/3 bg-slate-100 dark:bg-slate-800 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-7 h-7" />}
          title={hasActiveFilters ? 'No matching subjects found' : "You haven't added any subjects yet"}
          description={
            hasActiveFilters
              ? 'Try clearing your search or adjusting the semester and difficulty filters.'
              : 'Add your semester courses to organize syllabus units, track topic mastery, and link study tasks and exams.'
          }
          actionLabel={hasActiveFilters ? 'Clear Filters' : 'Add Your First Subject'}
          onAction={
            hasActiveFilters
              ? () => {
                  setSearch('');
                  setSemesterFilter('all');
                  setDifficultyFilter('all');
                }
              : handleOpenCreate
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject._id}
              subject={subject}
              viewMode="grid"
              onOpen={(s) => navigate(`/dashboard/subjects/${s._id}`)}
              onEdit={handleOpenEdit}
              onDelete={setDeletingSubject}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {subjects.map((subject) => (
            <SubjectCard
              key={subject._id}
              subject={subject}
              viewMode="list"
              onOpen={(s) => navigate(`/dashboard/subjects/${s._id}`)}
              onEdit={handleOpenEdit}
              onDelete={setDeletingSubject}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Subject Modal */}
      <SubjectFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingSubject}
        isLoading={submitting}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={Boolean(deletingSubject)}
        onClose={() => setDeletingSubject(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Subject"
        message={`Are you sure you want to delete "${deletingSubject?.name}" (${deletingSubject?.code})?`}
        warningDetails={buildDeleteWarning(deletingSubject)}
        confirmLabel="Delete Subject"
        isLoading={deleting}
      />
    </div>
  );
};

export default MySubjectsPage;
