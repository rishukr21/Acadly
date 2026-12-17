import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';

export const HierarchyNodeModal = ({
  isOpen,
  onClose,
  onSubmit,
  type = 'unit', // 'unit' | 'chapter'
  initialData = null,
  isLoading = false,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle(initialData?.title || '');
      setDescription(initialData?.description || '');
      setError('');
    }
  }, [isOpen, initialData]);

  const label = type === 'unit' ? 'Unit' : 'Chapter';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError(`${label} title is required`);
      return;
    }
    onSubmit({ title: title.trim(), description: description.trim() });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? `Edit ${label}` : `Add New ${label}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label={`${label} Title`}
          placeholder={
            type === 'unit' ? 'e.g. Linear Data Structures' : 'e.g. Arrays & Linked Lists'
          }
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError('');
          }}
          error={error}
          required
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Description (Optional)
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief scope or syllabus summary..."
            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isLoading}>
            {initialData ? 'Save Changes' : `Create ${label}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export const TopicFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    difficulty: 'Medium',
    estimatedMinutes: 45,
    status: 'Not Started',
    notes: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          title: initialData.title || '',
          description: initialData.description || '',
          priority: initialData.priority || 'Medium',
          difficulty: initialData.difficulty || 'Medium',
          estimatedMinutes: initialData.estimatedMinutes ?? 45,
          status: initialData.status || 'Not Started',
          notes: initialData.notes || '',
        });
      } else {
        setFormData({
          title: '',
          description: '',
          priority: 'Medium',
          difficulty: 'Medium',
          estimatedMinutes: 45,
          status: 'Not Started',
          notes: '',
        });
      }
      setError('');
    }
  }, [isOpen, initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Topic name is required');
      return;
    }
    onSubmit({
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
      notes: formData.notes.trim(),
      estimatedMinutes: Number(formData.estimatedMinutes) || 45,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Topic & Notes' : 'Add Syllabus Topic'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Topic Name"
          placeholder="e.g. Binary Search Trees & AVL Rotations"
          value={formData.title}
          onChange={(e) => {
            setFormData((p) => ({ ...p, title: e.target.value }));
            if (error) setError('');
          }}
          error={error}
          required
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-2.5 py-2.5 text-slate-900 dark:text-slate-100"
            >
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Needs Revision">Needs Revision</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData((p) => ({ ...p, priority: e.target.value }))}
              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-2.5 py-2.5 text-slate-900 dark:text-slate-100"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Difficulty
            </label>
            <select
              value={formData.difficulty}
              onChange={(e) => setFormData((p) => ({ ...p, difficulty: e.target.value }))}
              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-2.5 py-2.5 text-slate-900 dark:text-slate-100"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <Input
            label="Est. Mins"
            type="number"
            min="5"
            max="600"
            value={formData.estimatedMinutes}
            onChange={(e) => setFormData((p) => ({ ...p, estimatedMinutes: e.target.value }))}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Description (Optional)
          </label>
          <textarea
            rows={2}
            value={formData.description}
            onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
            placeholder="Sub-concepts, textbook page numbers, or theorem names..."
            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Personal Study Notes (Optional)
          </label>
          <textarea
            rows={3}
            value={formData.notes}
            onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
            placeholder="Important formulas, tricky edge cases, or past-paper hints..."
            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isLoading}>
            {initialData ? 'Save Topic' : 'Add Topic'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export const BulkTopicsModal = ({
  isOpen,
  onClose,
  onSubmit,
  chapterTitle = '',
  isLoading = false,
}) => {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [difficulty, setDifficulty] = useState('Medium');
  const [estimatedMinutes, setEstimatedMinutes] = useState(45);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setText('');
      setPriority('Medium');
      setDifficulty('Medium');
      setEstimatedMinutes(45);
      setError('');
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setError('Paste or enter at least one topic per line');
      return;
    }
    onSubmit({
      text: text.trim(),
      priority,
      difficulty,
      estimatedMinutes: Number(estimatedMinutes) || 45,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Bulk Add Topics${chapterTitle ? ` — ${chapterTitle}` : ''}`}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Topics (One topic per line) <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={6}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError('');
            }}
            placeholder={'Array operations\nBinary search & time complexity\nMerge sort & Quick sort\nHashing & collision resolution'}
            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-mono"
          />
          {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
          <p className="mt-1 text-[11px] text-slate-400">
            Bullets or numbering prefixes (e.g. &ldquo;- &rdquo; or &ldquo;1. &rdquo;) are cleaned automatically.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Default Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-2.5 py-2.5 text-slate-900 dark:text-slate-100"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Default Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-2.5 py-2.5 text-slate-900 dark:text-slate-100"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
          <Input
            label="Est. Mins Each"
            type="number"
            min="5"
            max="600"
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isLoading}>
            Import Topics
          </Button>
        </div>
      </form>
    </Modal>
  );
};
