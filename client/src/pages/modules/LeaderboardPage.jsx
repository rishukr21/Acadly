import React from 'react';
import { Trophy } from 'lucide-react';
import ModulePlaceholder from './ModulePlaceholder';
import { useToast } from '../../context/ToastContext';

export const LeaderboardPage = () => {
  const toast = useToast();
  return (
    <ModulePlaceholder
      icon={<Trophy className="w-7 h-7" />}
      title="Semester Study Leaderboard"
      subtitle="Friendly peer benchmarks based on Pomodoro consistency and topic mastery."
      emptyTitle="Semester rankings are not active yet"
      emptyDescription="Rankings will calibrate as you and your batchmates log study minutes and complete syllabus topics."
      actionLabel="View Scoring Guidelines"
      badge="Phase 4 Module"
      onAction={() => toast.info('Leaderboard rankings are scheduled for Phase 4.')}
    />
  );
};

export default LeaderboardPage;
