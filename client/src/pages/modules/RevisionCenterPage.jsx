import React from 'react';
import { RotateCcw } from 'lucide-react';
import ModulePlaceholder from './ModulePlaceholder';
import { useToast } from '../../context/ToastContext';

export const RevisionCenterPage = () => {
  const toast = useToast();
  return (
    <ModulePlaceholder
      icon={<RotateCcw className="w-7 h-7" />}
      title="Revision Center"
      subtitle="Spaced repetition algorithms to ensure long-term retention of technical concepts."
      emptyTitle="No revision cycles queued"
      emptyDescription="As you complete syllabus topics, Acadly will intelligently prompt you for 1-day, 3-day, and 7-day memory consolidation reviews."
      actionLabel="Queue Quick Revision"
      badge="Phase 3 Module"
      onAction={() => toast.info('Spaced revision scheduling will be enabled in Phase 3.')}
    />
  );
};

export default RevisionCenterPage;
