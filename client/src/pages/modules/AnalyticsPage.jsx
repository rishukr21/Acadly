import React from 'react';
import { BarChart3 } from 'lucide-react';
import ModulePlaceholder from './ModulePlaceholder';
import { useToast } from '../../context/ToastContext';

export const AnalyticsPage = () => {
  const toast = useToast();
  return (
    <ModulePlaceholder
      icon={<BarChart3 className="w-7 h-7" />}
      title="Productivity & Readiness Analytics"
      subtitle="Deep insights into your study habits, syllabus burn-down velocity, and exam confidence."
      emptyTitle="Insufficient study data collected"
      emptyDescription="After completing your first week of study sessions and subject topic milestones, rich charts and analytics will populate here."
      actionLabel="Learn About Velocity Metrics"
      badge="Phase 3 Module"
      onAction={() => toast.info('Analytics engine is scheduled for Phase 3.')}
    />
  );
};

export default AnalyticsPage;
