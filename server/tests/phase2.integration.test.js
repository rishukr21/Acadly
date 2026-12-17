import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

let mongod;
let server;
let baseUrl;
let cookieUserA;
let cookieUserB;

describe('Phase 2 API Integration & Authorization Tests', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api`;
        resolve();
      });
    });

    // Register User A & User B
    const resA = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice Engineer',
        email: 'alice@college.edu',
        password: 'Password123',
      }),
    });
    cookieUserA = resA.headers.get('set-cookie').split(';')[0];

    const resB = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bob Engineer',
        email: 'bob@college.edu',
        password: 'Password123',
      }),
    });
    cookieUserB = resB.headers.get('set-cookie').split(';')[0];
  });

  after(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.connection.close();
    if (mongod) await mongod.stop();
  });

  it('rejects unauthenticated requests to protected Phase 2 endpoints', async () => {
    const endpoints = ['/subjects', '/tasks', '/exams', '/dashboard/summary'];
    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep}`);
      assert.equal(res.status, 401, `Expected 401 for ${ep}`);
    }
  });

  it('performs full Subject -> Unit -> Chapter -> Topic CRUD, bulk import, and weighted dashboard summary with user isolation', async () => {
    const headersA = { 'Content-Type': 'application/json', Cookie: cookieUserA };
    const headersB = { 'Content-Type': 'application/json', Cookie: cookieUserB };

    // 1. Create two subjects for User A
    const sub1Res = await fetch(`${baseUrl}/subjects`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({ name: 'Operating Systems', code: 'CS401', semester: 4, credits: 4 }),
    });
    assert.equal(sub1Res.status, 201);
    const sub1 = (await sub1Res.json()).data.subject;

    const sub2Res = await fetch(`${baseUrl}/subjects`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({ name: 'Computer Networks', code: 'CS402', semester: 4, credits: 3 }),
    });
    assert.equal(sub2Res.status, 201);
    const sub2 = (await sub2Res.json()).data.subject;

    // 2. Authorization check: User B cannot read, update, or delete User A's subject
    assert.equal((await fetch(`${baseUrl}/subjects/${sub1._id}`, { headers: headersB })).status, 404);
    assert.equal(
      (
        await fetch(`${baseUrl}/subjects/${sub1._id}`, {
          method: 'PATCH',
          headers: headersB,
          body: JSON.stringify({ name: 'Hacked' }),
        })
      ).status,
      404
    );
    assert.equal(
      (await fetch(`${baseUrl}/subjects/${sub1._id}`, { method: 'DELETE', headers: headersB })).status,
      404
    );

    // 3. Create Unit, Chapter, and Bulk Topics in Subject 1
    const unit = (
      await (
        await fetch(`${baseUrl}/subjects/${sub1._id}/units`, {
          method: 'POST',
          headers: headersA,
          body: JSON.stringify({ title: 'Process Management' }),
        })
      ).json()
    ).data.unit;

    const chapter = (
      await (
        await fetch(`${baseUrl}/units/${unit._id}/chapters`, {
          method: 'POST',
          headers: headersA,
          body: JSON.stringify({ title: 'CPU Scheduling' }),
        })
      ).json()
    ).data.chapter;

    const bulkRes = await fetch(`${baseUrl}/chapters/${chapter._id}/topics/bulk`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({
        text: 'FCFS\nSJF\nRound Robin',
        priority: 'High',
      }),
    });
    assert.equal(bulkRes.status, 201);
    const bulkTopics = (await bulkRes.json()).data.topics;
    assert.equal(bulkTopics.length, 3);

    // Mark 1 Completed and 1 Needs Revision in Subject 1
    await fetch(`${baseUrl}/topics/${bulkTopics[0]._id}`, {
      method: 'PATCH',
      headers: headersA,
      body: JSON.stringify({ status: 'Completed' }),
    });
    await fetch(`${baseUrl}/topics/${bulkTopics[1]._id}`, {
      method: 'PATCH',
      headers: headersA,
      body: JSON.stringify({ status: 'Needs Revision' }),
    });

    // Add 1 Not Started topic to Subject 2
    const u2 = (
      await (
        await fetch(`${baseUrl}/subjects/${sub2._id}/units`, {
          method: 'POST',
          headers: headersA,
          body: JSON.stringify({ title: 'Transport Layer' }),
        })
      ).json()
    ).data.unit;
    const c2 = (
      await (
        await fetch(`${baseUrl}/units/${u2._id}/chapters`, {
          method: 'POST',
          headers: headersA,
          body: JSON.stringify({ title: 'TCP' }),
        })
      ).json()
    ).data.chapter;
    await fetch(`${baseUrl}/chapters/${c2._id}/topics`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({ title: 'Congestion Control' }),
    });

    // 4. Create Study Task & Exam for Today
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;

    const taskRes = await fetch(`${baseUrl}/tasks`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({
        title: 'Revise Round Robin',
        subjectId: sub1._id,
        topicId: bulkTopics[2]._id,
        scheduledDate: todayStr,
        estimatedMinutes: 45,
        priority: 'High',
      }),
    });
    assert.equal(taskRes.status, 201);
    const task = (await taskRes.json()).data.task;

    // Completing task does NOT auto-complete topic
    await fetch(`${baseUrl}/tasks/${task._id}`, {
      method: 'PATCH',
      headers: headersA,
      body: JSON.stringify({ status: 'Completed' }),
    });

    const future = new Date(Date.now() + 3 * 24 * 3600 * 1000);
    const futureStr = `${future.getFullYear()}-${String(future.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(future.getDate()).padStart(2, '0')}`;
    const examRes = await fetch(`${baseUrl}/exams`, {
      method: 'POST',
      headers: headersA,
      body: JSON.stringify({
        title: 'OS End Sem',
        subjectId: sub1._id,
        examType: 'End Semester',
        examDate: futureStr,
        startTime: '09:30',
        examDateTime: future.toISOString(),
        durationMinutes: 180,
      }),
    });
    assert.equal(examRes.status, 201);

    // 5. Verify Dashboard Summary
    const dashRes = await fetch(`${baseUrl}/dashboard/summary?clientDate=${todayStr}`, {
      headers: headersA,
    });
    assert.equal(dashRes.status, 200);
    const dash = (await dashRes.json()).data;

    assert.equal(dash.syllabus.totalSubjects, 2);
    assert.equal(dash.syllabus.totalTopics, 4);
    assert.equal(dash.syllabus.completedTopics, 1);
    assert.equal(dash.syllabus.needsRevisionTopics, 1);
    assert.equal(dash.syllabus.coveredTopics, 2);
    assert.equal(dash.syllabus.progressPercentage, 50); // 2/4 = 50% weighted
    assert.equal(dash.tasks.total, 1);
    assert.equal(dash.tasks.completed, 1);
    assert.equal(dash.tasks.completionPercentage, 100);
    assert.equal(dash.exams.nearestExam.title, 'OS End Sem');

    // User B's dashboard must remain completely empty (data isolation)
    const dashB = (
      await (await fetch(`${baseUrl}/dashboard/summary?clientDate=${todayStr}`, { headers: headersB })).json()
    ).data;
    assert.equal(dashB.syllabus.totalSubjects, 0);
    assert.equal(dashB.tasks.total, 0);
    assert.equal(dashB.exams.upcoming.length, 0);

    // 6. Cascade delete Subject 1 cleans up units, chapters, topics, tasks, and exams
    const delRes = await fetch(`${baseUrl}/subjects/${sub1._id}`, {
      method: 'DELETE',
      headers: headersA,
    });
    const deleted = (await delRes.json()).data.deleted;
    assert.equal(deleted.units, 1);
    assert.equal(deleted.chapters, 1);
    assert.equal(deleted.topics, 3);
    assert.equal(deleted.tasks, 1);
    assert.equal(deleted.exams, 1);
  });
});
