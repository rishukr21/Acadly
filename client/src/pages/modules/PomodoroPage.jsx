import React from 'react';
import { Timer } from 'lucide-react';
import ModulePlaceholder from './ModulePlaceholder';
import { useToast } from '../../context/ToastContext';

export const PomodoroPage = () => {
  const toast = useToast();
  return (
    <ModulePlaceholder
      icon={<Timer className="w-7 h-7" />}
      title="Pomodoro Focus Timer"
      subtitle="Deep-work intervals with automatic break triggers and study streak logs."
      emptyTitle="Ready for a deep study sprint?"
      emptyDescription="Boost your concentration with customizable 25-minute study sessions and 5-minute restorative intervals."
      actionLabel="Start Focus Sprint"
      badge="Phase 3 Module"
      onAction={() => toast.info('Pomodoro focus timer will be enabled in Phase 3.')}
    />
  );
};

export default PomodoroPage;
