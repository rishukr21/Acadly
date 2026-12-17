import React from 'react';
import { FileText } from 'lucide-react';
import ModulePlaceholder from './ModulePlaceholder';
import { useToast } from '../../context/ToastContext';

export const NotesResourcesPage = () => {
  const toast = useToast();
  return (
    <ModulePlaceholder
      icon={<FileText className="w-7 h-7" />}
      title="Notes & Resources"
      subtitle="Centralized repository for textbook chapters, lecture slides, and handwritten notes."
      emptyTitle="No study materials uploaded yet"
      emptyDescription="Upload lecture PDFs, organize topic-wise cheatsheets, and attach question banks for quick access."
      actionLabel="Upload Resource"
      badge="Phase 3 Module"
      onAction={() => toast.info('Notes & resource uploads will be enabled in Phase 3.')}
    />
  );
};

export default NotesResourcesPage;
