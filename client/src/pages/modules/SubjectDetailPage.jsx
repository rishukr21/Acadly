import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Layers,
  Calendar,
  BookOpen,
  RotateCcw,
  CheckCircle2,
  Clock,
  ChevronsUpDown,
} from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import EmptyState from '../../components/common/EmptyState';
import FilterBar from '../../components/common/FilterBar';
import ProgressRing from '../../components/common/ProgressRing';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SyllabusAccordion from '../../components/syllabus/SyllabusAccordion';
import {
  HierarchyNodeModal,
  TopicFormModal,
  BulkTopicsModal,
} from '../../components/syllabus/SyllabusModals';
import { subjectService } from '../../services/subjectService';
import { syllabusService } from '../../services/syllabusService';
import { useToast } from '../../context/ToastContext';

const FILTER_TABS = [
  { id: 'all', label: 'All Topics' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'revision', label: 'Needs Revision' },
  { id: 'high', label: 'High Priority' },
];

export const SubjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [subject, setSubject] = useState(null);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [expandedUnits, setExpandedUnits] = useState(new Set());
  const [expandedChapters, setExpandedChapters] = useState(new Set());

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [nodeModal, setNodeModal] = useState({ open: false, type: 'unit', parentId: null, initial: null });
  const [topicModal, setTopicModal] = useState({ open: false, chapterId: null, initial: null });
  const [bulkModal, setBulkModal] = useState({ open: false, chapter: null });
  const [confirmDelete, setConfirmDelete] = useState(null); // { type: 'unit'|'chapter'|'topic', item }
  const [saving, setSaving] = useState(false);

  const loadSyllabus = useCallback(async (preserveExpanded = true) => {
    try {
      const res = await subjectService.getById(id);
      if (res.success) {
        setSubject(res.data.subject);
        const loadedUnits = res.data.units || [];
        setUnits(loadedUnits);

        if (!preserveExpanded) {
          setExpandedUnits(new Set(loadedUnits.map((u) => u._id)));
          const allChapIds = loadedUnits.flatMap((u) => (u.chapters || []).map((c) => c._id));
          setExpandedChapters(new Set(allChapIds));
        }
      }
    } catch (err) {
      toast.error(err.message || 'Could not load subject syllabus.');
      navigate('/dashboard/subjects', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    loadSyllabus(false);
  }, [loadSyllabus]);

  const toggleUnit = (unitId) => {
    setExpandedUnits((prev) => {
      const next = new Set(prev);
      if (next.has(unitId)) next.delete(unitId);
      else next.add(unitId);
      return next;
    });
  };

  const toggleChapter = (chapterId) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chapterId)) next.delete(chapterId);
      else next.add(chapterId);
      return next;
    });
  };

  const expandCollapseAll = () => {
    if (expandedUnits.size === units.length && units.length > 0) {
      setExpandedUnits(new Set());
      setExpandedChapters(new Set());
    } else {
      setExpandedUnits(new Set(units.map((u) => u._id)));
      setExpandedChapters(new Set(units.flatMap((u) => (u.chapters || []).map((c) => c._id))));
    }
  };

  const topicFilterFn = (topic) => {
    const matchesSearch =
      !searchQuery.trim() ||
      topic.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      (topic.notes || '').toLowerCase().includes(searchQuery.trim().toLowerCase());

    if (!matchesSearch) return false;

    switch (activeFilter) {
      case 'pending':
        return topic.status === 'Not Started' || topic.status === 'In Progress';
      case 'completed':
        return topic.status === 'Completed';
      case 'revision':
        return topic.status === 'Needs Revision';
      case 'high':
        return topic.priority === 'High';
      default:
        return true;
    }
  };

  // Handlers
  const handleNodeSubmit = async (payload) => {
    setSaving(true);
    try {
      if (nodeModal.type === 'unit') {
        if (nodeModal.initial) {
          await syllabusService.updateUnit(nodeModal.initial._id, payload);
          toast.success('Unit updated');
        } else {
          const res = await syllabusService.createUnit(subject._id, payload);
          toast.success('Unit created');
          if (res.data?.unit?._id) {
            setExpandedUnits((prev) => new Set(prev).add(res.data.unit._id));
          }
        }
      } else {
        if (nodeModal.initial) {
          await syllabusService.updateChapter(nodeModal.initial._id, payload);
          toast.success('Chapter updated');
        } else {
          const res = await syllabusService.createChapter(nodeModal.parentId, payload);
          toast.success('Chapter created');
          setExpandedUnits((prev) => new Set(prev).add(nodeModal.parentId));
          if (res.data?.chapter?._id) {
            setExpandedChapters((prev) => new Set(prev).add(res.data.chapter._id));
          }
        }
      }
      setNodeModal({ open: false, type: 'unit', parentId: null, initial: null });
      await loadSyllabus(true);
    } catch (err) {
      toast.error(err.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleTopicSubmit = async (payload) => {
    setSaving(true);
    try {
      if (topicModal.initial) {
        await syllabusService.updateTopic(topicModal.initial._id, payload);
        toast.success('Topic updated');
      } else {
        await syllabusService.createTopic(topicModal.chapterId, payload);
        toast.success('Topic added');
        setExpandedChapters((prev) => new Set(prev).add(topicModal.chapterId));
      }
      setTopicModal({ open: false, chapterId: null, initial: null });
      await loadSyllabus(true);
    } catch (err) {
      toast.error(err.message || 'Could not save topic');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkSubmit = async (payload) => {
    if (!bulkModal.chapter) return;
    setSaving(true);
    try {
      const res = await syllabusService.bulkCreateTopics(bulkModal.chapter._id, payload);
      toast.success(res.message || 'Topics imported');
      setExpandedChapters((prev) => new Set(prev).add(bulkModal.chapter._id));
      setBulkModal({ open: false, chapter: null });
      await loadSyllabus(true);
    } catch (err) {
      toast.error(err.message || 'Bulk import failed');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (topic, newStatus) => {
    try {
      await syllabusService.updateTopic(topic._id, { status: newStatus });
      toast.success(`Marked "${topic.title}" as ${newStatus}`);
      await loadSyllabus(true);
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  const handleMoveUnit = async (fromIdx, toIdx) => {
    const next = [...units];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setUnits(next);
    try {
      await syllabusService.reorderUnits(subject._id, next.map((u) => u._id));
    } catch (err) {
      toast.error('Failed to reorder units');
      loadSyllabus(true);
    }
  };

  const handleMoveChapter = async (unit, fromIdx, toIdx) => {
    const nextChapters = [...(unit.chapters || [])];
    const [moved] = nextChapters.splice(fromIdx, 1);
    nextChapters.splice(toIdx, 0, moved);
    try {
      await syllabusService.reorderChapters(unit._id, nextChapters.map((c) => c._id));
      await loadSyllabus(true);
    } catch (err) {
      toast.error('Failed to reorder chapters');
    }
  };

  const handleMoveTopic = async (chapter, fromIdx, toIdx) => {
    const visibleTopics = (chapter.topics || []).filter(topicFilterFn);
    const a = visibleTopics[fromIdx];
    const b = visibleTopics[toIdx];
    if (!a || !b) return;
    const fullTopics = [...(chapter.topics || [])];
    const idxA = fullTopics.findIndex((t) => t._id === a._id);
    const idxB = fullTopics.findIndex((t) => t._id === b._id);
    if (idxA === -1 || idxB === -1) return;
    [fullTopics[idxA], fullTopics[idxB]] = [fullTopics[idxB], fullTopics[idxA]];
    try {
      await syllabusService.reorderTopics(chapter._id, fullTopics.map((t) => t._id));
      await loadSyllabus(true);
    } catch (err) {
      toast.error('Failed to reorder topics');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      if (confirmDelete.type === 'unit') {
        await syllabusService.deleteUnit(confirmDelete.item._id);
        toast.success('Unit deleted');
      } else if (confirmDelete.type === 'chapter') {
        await syllabusService.deleteChapter(confirmDelete.item._id);
        toast.success('Chapter deleted');
      } else {
        await syllabusService.deleteTopic(confirmDelete.item._id);
        toast.success('Topic deleted');
      }
      setConfirmDelete(null);
      await loadSyllabus(true);
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading syllabus hierarchy..." />;
  }

  if (!subject) return null;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/dashboard/subjects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Subjects</span>
        </Link>
      </div>

      {/* Subject Overview Card */}
      <Card className="overflow-hidden">
        <div className="h-2 w-full" style={{ backgroundColor: subject.color || '#7c3aed' }} />
        <div className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-md text-white"
                style={{ backgroundColor: subject.color || '#7c3aed' }}
              >
                {subject.code}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Semester {subject.semester} • {subject.credits} Credits • {subject.difficulty}
              </span>
              {subject.nextExam && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300">
                  <Calendar className="w-3.5 h-3.5" />
                  Next Exam: {subject.nextExam.examDate}
                </span>
              )}
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {subject.name}
            </h2>
            {subject.description && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
                {subject.description}
              </p>
            )}

            {/* Stats Row */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                <Layers className="w-4 h-4 text-brand-500" />
                {subject.totalUnits || 0} Units
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                {subject.completedTopics || 0} Completed
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
                <RotateCcw className="w-4 h-4" />
                {subject.needsRevisionTopics || 0} Needs Revision
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400">
                <Clock className="w-4 h-4" />
                {subject.pendingTopics || 0} Pending
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <ProgressRing
              percentage={subject.progressPercentage}
              color={subject.color || '#7c3aed'}
              size={92}
              label="Covered"
            />
            <div className="flex flex-col gap-2">
              <Button
                onClick={() =>
                  setNodeModal({ open: true, type: 'unit', parentId: subject._id, initial: null })
                }
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Add Unit
              </Button>
              {units.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={expandCollapseAll}
                  leftIcon={<ChevronsUpDown className="w-3.5 h-3.5" />}
                >
                  {expandedUnits.size === units.length ? 'Collapse All' : 'Expand All'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Filter Bar */}
      <FilterBar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Filter topics or personal notes..."
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                activeFilter === tab.id
                  ? 'bg-brand-600 text-white shadow-subtle'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </FilterBar>

      {/* Hierarchical Syllabus Tree */}
      {units.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-7 h-7" />}
          title="No syllabus units created yet"
          description="Structure your syllabus into Units → Chapters → Topics to track completion, store notes, and schedule study tasks."
          actionLabel="Add First Unit"
          onAction={() =>
            setNodeModal({ open: true, type: 'unit', parentId: subject._id, initial: null })
          }
        />
      ) : (
        <SyllabusAccordion
          units={units}
          subjectColor={subject.color}
          expandedUnits={expandedUnits}
          expandedChapters={expandedChapters}
          toggleUnit={toggleUnit}
          toggleChapter={toggleChapter}
          topicFilterFn={topicFilterFn}
          onAddChapter={(unit) =>
            setNodeModal({ open: true, type: 'chapter', parentId: unit._id, initial: null })
          }
          onEditUnit={(unit) =>
            setNodeModal({ open: true, type: 'unit', parentId: subject._id, initial: unit })
          }
          onDeleteUnit={(unit) => setConfirmDelete({ type: 'unit', item: unit })}
          onMoveUnit={handleMoveUnit}
          onAddTopic={(chapter) =>
            setTopicModal({ open: true, chapterId: chapter._id, initial: null })
          }
          onBulkAddTopics={(chapter) => setBulkModal({ open: true, chapter })}
          onEditChapter={(chapter) =>
            setNodeModal({ open: true, type: 'chapter', parentId: chapter.unitId, initial: chapter })
          }
          onDeleteChapter={(chapter) => setConfirmDelete({ type: 'chapter', item: chapter })}
          onMoveChapter={handleMoveChapter}
          onStatusChange={handleStatusChange}
          onEditTopic={(topic) =>
            setTopicModal({ open: true, chapterId: topic.chapterId, initial: topic })
          }
          onDeleteTopic={(topic) => setConfirmDelete({ type: 'topic', item: topic })}
          onMoveTopic={handleMoveTopic}
        />
      )}

      {/* Modals */}
      <HierarchyNodeModal
        isOpen={nodeModal.open}
        onClose={() => setNodeModal({ open: false, type: 'unit', parentId: null, initial: null })}
        onSubmit={handleNodeSubmit}
        type={nodeModal.type}
        initialData={nodeModal.initial}
        isLoading={saving}
      />

      <TopicFormModal
        isOpen={topicModal.open}
        onClose={() => setTopicModal({ open: false, chapterId: null, initial: null })}
        onSubmit={handleTopicSubmit}
        initialData={topicModal.initial}
        isLoading={saving}
      />

      <BulkTopicsModal
        isOpen={bulkModal.open}
        onClose={() => setBulkModal({ open: false, chapter: null })}
        onSubmit={handleBulkSubmit}
        chapterTitle={bulkModal.chapter?.title}
        isLoading={saving}
      />

      <ConfirmationDialog
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title={`Delete ${confirmDelete?.type || 'Item'}`}
        message={`Are you sure you want to delete "${confirmDelete?.item?.title}"?`}
        warningDetails={
          confirmDelete?.type === 'unit'
            ? 'All chapters and topics inside this unit will be permanently deleted. Linked study tasks will remain intact without topic links.'
            : confirmDelete?.type === 'chapter'
            ? 'All topics inside this chapter will be permanently deleted. Linked study tasks will remain intact without topic links.'
            : 'Any study tasks linked to this topic will be unlinked safely.'
        }
        isLoading={saving}
      />
    </div>
  );
};

export default SubjectDetailPage;
