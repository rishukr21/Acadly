import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { useAuth } from '../../context/AuthContext';

const SUBJECT_COLORS = [
  '#7c3aed',
  '#4f46e5',
  '#2563eb',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
  '#14b8a6',
];

export const SubjectFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  isLoading = false,
}) => {
  const { user } = useAuth();
  const isEditing = Boolean(initialData?._id);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    semester: user?.semester || 1,
    credits: 4,
    facultyName: '',
    description: '',
    color: '#7c3aed',
    difficulty: 'Medium',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          name: initialData.name || '',
          code: initialData.code || '',
          semester: initialData.semester || user?.semester || 1,
          credits: initialData.credits ?? 4,
          facultyName: initialData.facultyName || '',
          description: initialData.description || '',
          color: initialData.color || '#7c3aed',
          difficulty: initialData.difficulty || 'Medium',
        });
      } else {
        setFormData({
          name: '',
          code: '',
          semester: user?.semester || 1,
          credits: 4,
          facultyName: '',
          description: '',
          color: '#7c3aed',
          difficulty: 'Medium',
        });
      }
      setErrors({});
    }
  }, [isOpen, initialData, user?.semester]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      newErrors.name = 'Subject name must be at least 2 characters';
    }
    if (!formData.code.trim() || formData.code.trim().length < 2) {
      newErrors.code = 'Subject code is required';
    }
    if (!formData.credits || Number(formData.credits) < 0.5 || Number(formData.credits) > 20) {
      newErrors.credits = 'Credits must be between 0.5 and 20';
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    onSubmit({
      ...formData,
      name: formData.name.trim(),
      code: formData.code.trim().toUpperCase(),
      semester: Number(formData.semester),
      credits: Number(formData.credits),
      facultyName: formData.facultyName.trim(),
      description: formData.description.trim(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Subject' : 'Add New Subject'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <Input
              label="Subject Name"
              placeholder="e.g. Data Structures & Algorithms"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              error={errors.name}
              required
            />
          </div>
          <Input
            label="Subject Code"
            placeholder="e.g. CS301"
            value={formData.code}
            onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
            error={errors.code}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="subject-semester"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Semester <span className="text-rose-500">*</span>
            </label>
            <select
              id="subject-semester"
              value={formData.semester}
              onChange={(e) => handleChange('semester', Number(e.target.value))}
              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Credits"
            type="number"
            step="0.5"
            min="0.5"
            max="20"
            value={formData.credits}
            onChange={(e) => handleChange('credits', e.target.value)}
            error={errors.credits}
            required
          />

          <div>
            <label
              htmlFor="subject-difficulty"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Difficulty
            </label>
            <select
              id="subject-difficulty"
              value={formData.difficulty}
              onChange={(e) => handleChange('difficulty', e.target.value)}
              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        <Input
          label="Faculty Name (Optional)"
          placeholder="e.g. Dr. Arvind Verma"
          value={formData.facultyName}
          onChange={(e) => handleChange('facultyName', e.target.value)}
        />

        <div>
          <label
            htmlFor="subject-description"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Description (Optional)
          </label>
          <textarea
            id="subject-description"
            rows={2}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Course objectives, textbook reference, or key focus areas..."
            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 placeholder:text-slate-400"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Subject Color
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {SUBJECT_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => handleChange('color', hex)}
                className={`w-7 h-7 rounded-full transition-transform hover:scale-110 ${
                  formData.color === hex
                    ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-110'
                    : ''
                }`}
                style={{ backgroundColor: hex }}
                aria-label={`Select color ${hex}`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isLoading}>
            {isEditing ? 'Save Changes' : 'Add Subject'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default SubjectFormModal;
