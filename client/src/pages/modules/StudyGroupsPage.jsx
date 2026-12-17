import React from 'react';
import { Users2 } from 'lucide-react';
import ModulePlaceholder from './ModulePlaceholder';
import { useToast } from '../../context/ToastContext';

export const StudyGroupsPage = () => {
  const toast = useToast();
  return (
    <ModulePlaceholder
      icon={<Users2 className="w-7 h-7" />}
      title="Collaborative Study Groups"
      subtitle="Peer study rooms, shared exam checklists, and group accountability."
      emptyTitle="You haven't joined any study groups"
      emptyDescription="Create or join peer groups for your semester branch to share notes and hold each other accountable."
      actionLabel="Create Study Group"
      badge="Phase 4 Module"
      onAction={() => toast.info('Collaborative study groups are scheduled for Phase 4.')}
    />
  );
};

export default StudyGroupsPage;
