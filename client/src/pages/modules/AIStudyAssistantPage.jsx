import React from 'react';
import { Sparkles } from 'lucide-react';
import ModulePlaceholder from './ModulePlaceholder';
import { useToast } from '../../context/ToastContext';

export const AIStudyAssistantPage = () => {
  const toast = useToast();
  return (
    <ModulePlaceholder
      icon={<Sparkles className="w-7 h-7" />}
      title="AI Study Assistant"
      subtitle="Engineering-tuned conversational agent for technical doubts, summaries, and exam prep."
      emptyTitle="Your AI tutor is ready to assist"
      emptyDescription="Ask technical questions, generate practice quizzes for upcoming modules, and clarify tough engineering concepts."
      actionLabel="Start New Conversation"
      badge="Phase 3 Module"
      onAction={() => toast.info('AI Study Assistant integration is scheduled for Phase 3.')}
    />
  );
};

export default AIStudyAssistantPage;
