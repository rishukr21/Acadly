import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { toLocalDateStr, addDaysToDateStr } from '../../utils/dateUtils';

export const ExamFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  subjects = [],
  initialData = null,
  isLoading = false,
}) => {
  const isEditing = Boolean(initialData?._id);

  const [formData, setFormData] = useState({
    title: '',
    subjectId: '',
    examType: 'End Semester',
    examDate: addDaysToDateStr(toLocalDateStr(), 7),
    startTime: '09:30',
    durationMinutes: 180,
    maxMarks: 100,
    venue: '',
    instructions: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          title: initialData.title || '',
          subjectId: initialData.subjectId?._id || initialData.subjectId || '',
          examType: initialData.examType || 'End Semester',
          examDate: initialData.examDate || toLocalDateStr(),
          startTime: initialData.startTime || '09:30',
          durationMinutes: initialData.durationMinutes ?? 180,
          maxMarks: initialData.maxMarks ?? '',
          venue: initialData.venue || '',
          instructions: initialData.instructions || '',
        });
      } else {
        setFormData({
          title: '',
          subjectId: subjects[0]?._id || '',
          examType: 'End Semester',
          examDate: addDaysToDateStr(toLocalDateStr(), 7),
          startTime: '09:30',
          durationMinutes: 180,
          maxMarks: 100,
          venue: '',
          instructions: '',
        });
      }
      setErrors({});
    }
  }, [isOpen, initialData, subjects]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Exam title is required';
    if (!formData.subjectId) newErrors.subjectId = 'Please select a subject';
    if (!formData.examDate) newErrors.examDate = 'Exam date is required';
    if (!formData.startTime) newErrors.startTime = 'Start time is required';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const localDateTime = new Date(`${formData.examDate}T${formData.startTime}:00`);

    onSubmit({
      ...formData,
      title: formData.title.trim(),
      examDateTime: localDateTime.toISOString(),
      durationMinutes: Number(formData.durationMinutes) || 180,
      maxMarks: formData.maxMarks === '' ? null : Number(formData.maxMarks),
      venue: formData.venue.trim(),
      instructions: formData.instructions.trim(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Examination' : 'Schedule Examination'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Exam Title"
          placeholder="e.g. End Semester Theory Exam — CS301"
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
            {errors.subjectId && <p className="mt-1 text-xs text-rose-500">{errors.subjectId}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Exam Type
            </label>
            <select
              value={formData.examType}
              onChange={(e) => handleChange('examType', e.target.value)}
              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs px-3 py-2.5 text-slate-900 dark:text-slate-100"
            >
              <option value="Mid Semester">Mid Semester</option>
              <option value="End Semester">End Semester</option>
              <option value="Practical">Practical</option>
              <option value="Internal">Internal</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Exam Date"
            type="date"
            value={formData.examDate}
            onChange={(e) => handleChange('examDate', e.target.value)}
            error={errors.examDate}
            required
          />
          <Input
            label="Start Time"
            type="time"
            value={formData.startTime}
            onChange={(e) => handleChange('startTime', e.target.value)}
            error={errors.startTime}
            required
          />
          <Input
            label="Duration (Mins)"
            type="number"
            min="15"
            max="480"
            value={formData.durationMinutes}
            onChange={(e) => handleChange('durationMinutes', e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Maximum Marks (Optional)"
            type="number"
            min="1"
            max="1000"
            placeholder="e.g. 100"
            value={formData.maxMarks}
            onChange={(e) => handleChange('maxMarks', e.target.value)}
          />
          <Input
            label="Venue / Room (Optional)"
            placeholder="e.g. Lecture Hall Complex 204"
            value={formData.venue}
            onChange={(e) => handleChange('venue', e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Additional Instructions (Optional)
          </label>
          <textarea
            rows={2}
            value={formData.instructions}
            onChange={(e) => handleChange('instructions', e.target.value)}
            placeholder="Bring scientific calculator, Units 1–4 included, closed book..."
            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 text-sm px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isLoading}>
            {isEditing ? 'Save Changes' : 'Schedule Exam'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ExamFormModal;
