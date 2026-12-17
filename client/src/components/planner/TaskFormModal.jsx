import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { subjectService } from '../../services/subjectService';
import { toLocalDateStr } from '../../utils/dateUtils';

export const TaskFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  subjects = [],
  initialData = null,
  defaultDate = null,
  mode = 'full', // 'full' | 'reschedule'
  isLoading = false,
}) => {
  const isEditing = Boolean(initialData?._id);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subjectId: '',
    topicId: '',
    scheduledDate: toLocalDateStr(),
    startTime: '',
    estimatedMinutes: 45,
    priority: 'Medium',
    status: 'Pending',
  });
  const [topicsList, setTopicsList] = useState([]);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          title: initialData.title || '',
          description: initialData.description || '',
          subjectId: initialData.subjectId?._id || initialData.subjectId || '',
          topicId: initialData.topicId?._id || initialData.topicId || '',
          scheduledDate: initialData.scheduledDate || toLocalDateStr(),
          startTime: initialData.startTime || '',
          estimatedMinutes: initialData.estimatedMinutes ?? 45,
          priority: initialData.priority || 'Medium',
          status: initialData.status || 'Pending',
        });
      } else {
        setFormData({
          title: '',
          description: '',
          subjectId: subjects[0]?._id || '',
          topicId: '',
          scheduledDate: defaultDate || toLocalDateStr(),
          startTime: '',
          estimatedMinutes: 45,
          priority: 'Medium',
          status: 'Pending',
        });
      }
      setErrors({});
    }
  }, [isOpen, initialData, subjects, defaultDate]);

  useEffect(() => {
    const fetchTopicsForSubject = async () => {
      if (!isOpen || mode === 'reschedule' || !formData.subjectId) {
        setTopicsList([]);
        return;
      }
      setLoadingTopics(true);
      try {
        const res = await subjectService.getById(formData.subjectId);
        if (res.success && res.data?.units) {
          const flattened = [];
          for (const unit of res.data.units) {
            for (const chap of unit.chapters || []) {
              for (const topic of chap.topics || []) {
                flattened.push({
                  _id: topic._id,
                  label: `${unit.title} › ${chap.title} › ${topic.title}`,
                });
              }
            }
          }
          setTopicsList(flattened);
        }
      } catch {
        setTopicsList([]);
      } finally {
        setLoadingTopics(false);
      }
    };

    fetchTopicsForSubject();
  }, [isOpen, mode, formData.subjectId]);

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'subjectId') next.topicId = '';
      return next;
    });
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (mode !== 'reschedule') {
      if (!formData.title.trim()) newErrors.title = 'Task title is required';
      if (!formData.subjectId) newErrors.subjectId = 'Please select a subject';
    }
    if (!formData.scheduledDate) newErrors.scheduledDate = 'Scheduled date is required';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    if (mode === 'reschedule') {
      onSubmit({
        scheduledDate: formData.scheduledDate,
        startTime: formData.startTime,
      });
      return;
    }

    onSubmit({
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      topicId: formData.topicId || null,
      estimatedMinutes: Number(formData.estimatedMinutes) || 45,
    });
  };

  const modalTitle =
    mode === 'reschedule'
      ? 'Reschedule Study Task'
      : isEditing
      ? 'Edit Study Task'
      : 'Create Study Task';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={modalTitle} maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {mode !== 'reschedule' && (
          <>
            <Input
              label="Task Title"
              placeholder="e.g. Solve 15 AVL Tree Rotation Problems"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              error={errors.title}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Subject <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formData.subjectId}
                  onChange={(e) => handleChange('subjectId', e.target.value)}
                  className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-3 py-2.5 text-slate-900 dark:text-slate-100"
                >
                  <option value="">Select subject...</option>
                  {subjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
                {errors.subjectId && (
                  <p className="mt-1 text-xs text-rose-500">{errors.subjectId}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Syllabus Topic (Optional)
                </label>
                <select
                  value={formData.topicId}
                  onChange={(e) => handleChange('topicId', e.target.value)}
                  disabled={loadingTopics || !formData.subjectId}
                  className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-3 py-2.5 text-slate-900 dark:text-slate-100 disabled:opacity-60"
                >
                  <option value="">
                    {loadingTopics ? 'Loading topics...' : 'No specific topic'}
                  </option>
                  {topicsList.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Scheduled Date"
            type="date"
            value={formData.scheduledDate}
            onChange={(e) => handleChange('scheduledDate', e.target.value)}
            error={errors.scheduledDate}
            required
          />
          <Input
            label="Start Time (Optional)"
            type="time"
            value={formData.startTime}
            onChange={(e) => handleChange('startTime', e.target.value)}
          />
          {mode !== 'reschedule' && (
            <Input
              label="Est. Duration (Mins)"
              type="number"
              min="5"
              max="480"
              value={formData.estimatedMinutes}
              onChange={(e) => handleChange('estimatedMinutes', e.target.value)}
              required
            />
          )}
        </div>

        {mode !== 'reschedule' && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) => handleChange('priority', e.target.value)}
                  className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-3 py-2.5 text-slate-900 dark:text-slate-100"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-3 py-2.5 text-slate-900 dark:text-slate-100"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Description (Optional)
              </label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Page references, practice sets, or study goals..."
                className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </>
        )}

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isLoading}>
            {mode === 'reschedule'
              ? 'Save New Schedule'
              : isEditing
              ? 'Save Changes'
              : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskFormModal;
