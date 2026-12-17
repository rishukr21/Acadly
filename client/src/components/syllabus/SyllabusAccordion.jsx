import React from 'react';
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  ListPlus,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import ProgressBar from '../common/ProgressBar';
import TopicRow from './TopicRow';

export const SyllabusAccordion = ({
  units,
  subjectColor,
  expandedUnits,
  expandedChapters,
  toggleUnit,
  toggleChapter,
  topicFilterFn,
  onAddChapter,
  onEditUnit,
  onDeleteUnit,
  onMoveUnit,
  onAddTopic,
  onBulkAddTopics,
  onEditChapter,
  onDeleteChapter,
  onMoveChapter,
  onStatusChange,
  onEditTopic,
  onDeleteTopic,
  onMoveTopic,
}) => {
  return (
    <div className="space-y-4">
      {units.map((unit, uIndex) => {
        const isUnitOpen = expandedUnits.has(unit._id);
        return (
          <Card key={unit._id} className="overflow-hidden">
            {/* Unit Header */}
            <div className="p-4 sm:p-5 bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div
                className="flex items-start sm:items-center gap-3 cursor-pointer flex-1 min-w-0"
                onClick={() => toggleUnit(unit._id)}
              >
                <button
                  type="button"
                  className="p-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 mt-0.5 sm:mt-0 shrink-0"
                  aria-label={isUnitOpen ? 'Collapse unit' : 'Expand unit'}
                >
                  {isUnitOpen ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                      Unit {uIndex + 1}
                    </span>
                    <span className="text-xs text-slate-400">
                      • {unit.chapters?.length || 0} chapters • {unit.totalTopics || 0} topics
                    </span>
                    {unit.needsRevisionTopics > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300">
                        <RotateCcw className="w-2.5 h-2.5" />
                        {unit.needsRevisionTopics} revision
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                    {unit.title}
                  </h3>
                  {unit.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                      {unit.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="w-28 hidden md:block">
                  <ProgressBar
                    percentage={unit.progressPercentage}
                    color={subjectColor}
                    showLabel
                    height="h-1.5"
                  />
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onAddChapter(unit)}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add Chapter
                </Button>

                <div className="flex items-center gap-0.5">
                  {uIndex > 0 && (
                    <button
                      type="button"
                      onClick={() => onMoveUnit(uIndex, uIndex - 1)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                      title="Move unit up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {uIndex < units.length - 1 && (
                    <button
                      type="button"
                      onClick={() => onMoveUnit(uIndex, uIndex + 1)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                      title="Move unit down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onEditUnit(unit)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50"
                    title="Edit unit"
                    aria-label={`Edit ${unit.title}`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteUnit(unit)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    title="Delete unit"
                    aria-label={`Delete ${unit.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Chapters List inside Unit */}
            {isUnitOpen && (
              <div className="p-4 sm:p-5 space-y-4 bg-white dark:bg-slate-900/40">
                {(!unit.chapters || unit.chapters.length === 0) ? (
                  <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                      No chapters in this unit yet.
                    </p>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onAddChapter(unit)}
                      leftIcon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Add First Chapter
                    </Button>
                  </div>
                ) : (
                  unit.chapters.map((chapter, cIndex) => {
                    const isChapterOpen = expandedChapters.has(chapter._id);
                    const filteredTopics = (chapter.topics || []).filter(topicFilterFn);

                    return (
                      <div
                        key={chapter._id}
                        className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 overflow-hidden"
                      >
                        {/* Chapter Header */}
                        <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200/60 dark:border-slate-800/80">
                          <div
                            className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0"
                            onClick={() => toggleChapter(chapter._id)}
                          >
                            <button
                              type="button"
                              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                              aria-label={isChapterOpen ? 'Collapse chapter' : 'Expand chapter'}
                            >
                              {isChapterOpen ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </button>
                            <BookOpen className="w-4 h-4 text-brand-500 shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug">
                                  Chapter {cIndex + 1}: {chapter.title}
                                </h4>
                                <span className="text-[11px] font-semibold text-slate-400">
                                  ({chapter.coveredTopics || 0}/{chapter.totalTopics || 0} •{' '}
                                  {chapter.progressPercentage || 0}%)
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => onAddTopic(chapter)}
                              leftIcon={<Plus className="w-3.5 h-3.5" />}
                            >
                              Topic
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => onBulkAddTopics(chapter)}
                              leftIcon={<ListPlus className="w-3.5 h-3.5" />}
                            >
                              Bulk Add
                            </Button>

                            {cIndex > 0 && (
                              <button
                                type="button"
                                onClick={() => onMoveChapter(unit, cIndex, cIndex - 1)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                                title="Move chapter up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {cIndex < unit.chapters.length - 1 && (
                              <button
                                type="button"
                                onClick={() => onMoveChapter(unit, cIndex, cIndex + 1)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                                title="Move chapter down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onEditChapter(chapter)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/50"
                              title="Edit chapter"
                              aria-label={`Edit ${chapter.title}`}
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteChapter(chapter)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                              title="Delete chapter"
                              aria-label={`Delete ${chapter.title}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Topics inside Chapter */}
                        {isChapterOpen && (
                          <div className="p-3 space-y-2">
                            {filteredTopics.length === 0 ? (
                              <div className="text-center py-4 text-xs text-slate-400">
                                {chapter.topics?.length > 0
                                  ? 'No topics match the current filter.'
                                  : 'No topics added yet. Use "+ Topic" or "Bulk Add" above.'}
                              </div>
                            ) : (
                              filteredTopics.map((topic, tIndex) => (
                                <TopicRow
                                  key={topic._id}
                                  topic={topic}
                                  isFirst={tIndex === 0}
                                  isLast={tIndex === filteredTopics.length - 1}
                                  onStatusChange={onStatusChange}
                                  onEdit={onEditTopic}
                                  onDelete={onDeleteTopic}
                                  onMoveUp={() => onMoveTopic(chapter, tIndex, tIndex - 1)}
                                  onMoveDown={() => onMoveTopic(chapter, tIndex, tIndex + 1)}
                                />
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
};

export default SyllabusAccordion;
