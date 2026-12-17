/**
 * Shared Syllabus Progress Calculation Utilities
 *
 * Rules:
 * - Total topics = all topics in scope (chapter, unit, subject, or semester).
 * - Covered topics = status === 'Completed' OR status === 'Needs Revision'
 *   (Needs Revision is treated as previously studied and included in syllabus coverage,
 *    while revision requirements are tracked separately in `needsRevisionTopics`).
 * - Empty scopes return 0% cleanly (no division-by-zero).
 * - Overall semester progress is weighted by total topics across all subjects,
 *   never by averaging subject percentages.
 */

export const calculateTopicStats = (topics = []) => {
  const totalTopics = topics.length;
  let completedTopics = 0;
  let needsRevisionTopics = 0;
  let inProgressTopics = 0;
  let notStartedTopics = 0;

  for (const topic of topics) {
    switch (topic.status) {
      case 'Completed':
        completedTopics += 1;
        break;
      case 'Needs Revision':
        needsRevisionTopics += 1;
        break;
      case 'In Progress':
        inProgressTopics += 1;
        break;
      default:
        notStartedTopics += 1;
        break;
    }
  }

  const coveredTopics = completedTopics + needsRevisionTopics;
  const pendingTopics = notStartedTopics + inProgressTopics;
  const progressPercentage =
    totalTopics === 0 ? 0 : Math.round((coveredTopics / totalTopics) * 100);

  return {
    totalTopics,
    completedTopics,
    needsRevisionTopics,
    coveredTopics,
    inProgressTopics,
    notStartedTopics,
    pendingTopics,
    progressPercentage,
  };
};

/**
 * Compute weighted overall progress across multiple subject stats objects
 */
export const calculateWeightedOverallProgress = (subjectStatsList = []) => {
  let totalTopics = 0;
  let completedTopics = 0;
  let needsRevisionTopics = 0;
  let coveredTopics = 0;
  let inProgressTopics = 0;
  let notStartedTopics = 0;
  let pendingTopics = 0;

  for (const s of subjectStatsList) {
    totalTopics += s.totalTopics || 0;
    completedTopics += s.completedTopics || 0;
    needsRevisionTopics += s.needsRevisionTopics || 0;
    coveredTopics += s.coveredTopics || 0;
    inProgressTopics += s.inProgressTopics || 0;
    notStartedTopics += s.notStartedTopics || 0;
    pendingTopics += s.pendingTopics || 0;
  }

  const progressPercentage =
    totalTopics === 0 ? 0 : Math.round((coveredTopics / totalTopics) * 100);

  return {
    totalTopics,
    completedTopics,
    needsRevisionTopics,
    coveredTopics,
    inProgressTopics,
    notStartedTopics,
    pendingTopics,
    progressPercentage,
  };
};
