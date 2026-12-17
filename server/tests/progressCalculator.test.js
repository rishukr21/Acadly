import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTopicStats,
  calculateWeightedOverallProgress,
} from '../src/utils/progressCalculator.js';

describe('progressCalculator', () => {
  it('handles empty topic lists without division-by-zero errors', () => {
    const stats = calculateTopicStats([]);
    assert.equal(stats.totalTopics, 0);
    assert.equal(stats.completedTopics, 0);
    assert.equal(stats.needsRevisionTopics, 0);
    assert.equal(stats.coveredTopics, 0);
    assert.equal(stats.pendingTopics, 0);
    assert.equal(stats.progressPercentage, 0);
  });

  it('includes Needs Revision in syllabus coverage while tracking it separately', () => {
    const topics = [
      { status: 'Completed' },
      { status: 'Needs Revision' },
      { status: 'In Progress' },
      { status: 'Not Started' },
    ];
    const stats = calculateTopicStats(topics);
    assert.equal(stats.totalTopics, 4);
    assert.equal(stats.completedTopics, 1);
    assert.equal(stats.needsRevisionTopics, 1);
    assert.equal(stats.coveredTopics, 2);
    assert.equal(stats.pendingTopics, 2);
    assert.equal(stats.progressPercentage, 50);
  });

  it('calculates weighted overall progress by total topics rather than averaging subject percentages', () => {
    // Subject A: 1/1 = 100%
    // Subject B: 0/9 = 0%
    // Simple average would be 50%, weighted overall MUST be 1/10 = 10%
    const subA = calculateTopicStats([{ status: 'Completed' }]);
    const subB = calculateTopicStats(Array.from({ length: 9 }, () => ({ status: 'Not Started' })));
    const overall = calculateWeightedOverallProgress([subA, subB]);

    assert.equal(subA.progressPercentage, 100);
    assert.equal(subB.progressPercentage, 0);
    assert.equal(overall.totalTopics, 10);
    assert.equal(overall.completedTopics, 1);
    assert.equal(overall.progressPercentage, 10);
  });
});
