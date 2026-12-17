# Acadly - Project Status & Roadmap

**Current Phase:** Phase 2 (Core Exam Preparation)  
**Status:** Phase 2 Complete & Verified ✅  
**Target Audience:** B.Tech/B.E. College Students  
**Design Aesthetic:** Linear / Notion / Vercel-inspired SaaS (Indigo/Violet palette, Light & Dark mode)

---

## 1. Phase 1 Foundation Status
- [x] Auth (Register, Login, Remember Me, Forgot/Reset Password, Logout, JWT HTTP-only cookies, Google OAuth integration)
- [x] Multi-step Student Onboarding (Personal, Academic, Semester, Summary)
- [x] Landing Page, Responsive Sidebar/TopNav, Theme Persistence, Settings Page

---

## 2. Phase 2 Milestone Checklist

### Phase 2A: Subject Management & Database Models
- [x] Created Mongoose schemas: `Subject`, `Unit`, `Chapter`, `Topic`, `StudyTask`, `Exam` with ownership indexes and validation
- [x] Created `progressCalculator.js` (zero-division safe, `Needs Revision` included in coverage & tracked separately, weighted overall progress)
- [x] Created `validateObjectId` middleware and `PATCH` CORS support
- [x] Implemented `/api/subjects` CRUD + enrichment (stats, next exam date, cascade counts)
- [x] Built `MySubjectsPage.jsx`, `SubjectCard.jsx`, `SubjectFormModal.jsx`, `ProgressBar.jsx`, `ProgressRing.jsx`, `FilterBar.jsx`, `ConfirmationDialog.jsx`
- [x] Grid & List views, search, semester/difficulty filtering, sorting, and cascade delete warnings

### Phase 2B: Hierarchical Syllabus Tracker
- [x] Implemented `Unit`, `Chapter`, `Topic` CRUD, bulk multiline topic creation, and reorder endpoints
- [x] Implemented safe cascade deletion (removing nested units/chapters/topics and unlinking `topicId: null` on `StudyTask`)
- [x] Built `SubjectDetailPage.jsx` (`/dashboard/subjects/:id`), `SyllabusAccordion.jsx`, `TopicRow.jsx`, `SyllabusModals.jsx`
- [x] Filter tabs (`All`, `Pending`, `Completed`, `Needs Revision`, `High Priority`), search, expand/collapse all, and personal topic notes

### Phase 2C: Daily & Weekly Study Planner
- [x] Implemented `/api/tasks` CRUD with subject/topic ownership verification and derived `isOverdue`
- [x] Built `StudyPlannerPage.jsx`, `TaskCard.jsx`, `TaskFormModal.jsx`, `WeeklyCalendar.jsx`, `dateUtils.js`
- [x] Views: `Today's Tasks`, `Upcoming`, `Overdue`, `Completed`, `Weekly Calendar`
- [x] Completing a task never auto-completes its linked topic; explicit `"Mark Topic Complete"` prompt provided on task card
- [x] Planned study duration displayed separately (never counted as logged actual study hours)

### Phase 2D: Exam Timetable & Countdown
- [x] Implemented `/api/exams` CRUD enriched with subject syllabus completion percentage
- [x] Built `ExamSchedulePage.jsx`, `ExamCard.jsx`, `ExamFormModal.jsx`, `ExamCalendarView.jsx`, `CountdownTimer.jsx`
- [x] Spotlight card for Next Upcoming Exam + live days/hours/minutes countdown
- [x] Urgency colors (`<=3 days` Red, `<=7 days` Amber, `>7 days` Green) and past exams clamped cleanly to `0d 0h 0m` (`Completed`)
- [x] Chronological Timetable table and Monthly Calendar view

### Phase 2E: Dashboard Integration, Testing & Documentation
- [x] Implemented `GET /api/dashboard/summary` aggregating real Phase 2 metrics
- [x] Updated `DashboardPage.jsx` with weighted syllabus ring, topic breakdown, subject-wise progress, today's tasks, nearest exam countdown, quick actions, and clearly labelled Phase 3 placeholders
- [x] Added automated backend unit & integration test suite (`server/tests/progressCalculator.test.js`, `server/tests/phase2.integration.test.js`)
- [x] Ran end-to-end browser QA across desktop (`1280x800`) and mobile (`375x812`) viewports
- [x] Updated `README.md` and `PROJECT_STATUS.md`

---

## 3. Future Phases (Pending — Do Not Implement Until Approved)
- **Phase 3:** Pomodoro focus timer with logged study hours & streak tracking, Revision scheduler engine, Notes & resources repository, AI Study Assistant, Productivity Analytics.
- **Phase 4:** Collaborative Study Groups, Semester Study Leaderboard.

---

## 4. Commands to Run & Verify
```bash
npm run dev                  # Start backend (5001) & frontend (5173)
npm test --prefix server     # Run automated backend unit & integration tests
npm run build --prefix client # Production client build check
```
