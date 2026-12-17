import api from './api';

export const syllabusService = {
  // Units
  createUnit: async (subjectId, data) => api.post(`/subjects/${subjectId}/units`, data),
  updateUnit: async (unitId, data) => api.patch(`/units/${unitId}`, data),
  deleteUnit: async (unitId) => api.delete(`/units/${unitId}`),
  reorderUnits: async (subjectId, orderedIds) =>
    api.patch(`/subjects/${subjectId}/units/reorder`, { orderedIds }),

  // Chapters
  createChapter: async (unitId, data) => api.post(`/units/${unitId}/chapters`, data),
  updateChapter: async (chapterId, data) => api.patch(`/chapters/${chapterId}`, data),
  deleteChapter: async (chapterId) => api.delete(`/chapters/${chapterId}`),
  reorderChapters: async (unitId, orderedIds) =>
    api.patch(`/units/${unitId}/chapters/reorder`, { orderedIds }),

  // Topics
  createTopic: async (chapterId, data) => api.post(`/chapters/${chapterId}/topics`, data),
  bulkCreateTopics: async (chapterId, data) =>
    api.post(`/chapters/${chapterId}/topics/bulk`, data),
  updateTopic: async (topicId, data) => api.patch(`/topics/${topicId}`, data),
  deleteTopic: async (topicId) => api.delete(`/topics/${topicId}`),
  reorderTopics: async (chapterId, orderedIds) =>
    api.patch(`/chapters/${chapterId}/topics/reorder`, { orderedIds }),
};
