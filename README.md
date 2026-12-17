# Acadly 🎓
> **Study smarter. Prepare better. Achieve more.**  
> An all-in-one semester examination preparation platform tailored for B.Tech & B.E. college students.

---

## 1. Project Overview
Acadly is designed from the ground up for engineering undergraduates to conquer their semester exams. Instead of juggling fragmented PDFs, chaotic spreadsheets, and last-minute panic, Acadly provides a unified, distraction-free SaaS workspace.

**Phase 1 Deliverables (Foundation & Auth):**
- Modular MERN architecture with controllers, services, middleware, validators, and route guards.
- Secure authentication (JWT via HTTP-only cookies, bcrypt hashing, Remember Me session vs persistent cookies, Forgot/Reset Password flow, and Google Identity Services OAuth).
- Multi-step student academic onboarding workflow (degree, college, engineering branch, semester standing).
- Premium SaaS design system with persistent light/dark themes.

**Phase 2 Deliverables (Core Exam Preparation):**
- **Subject Management (`My Subjects`):** Full CRUD, grid/list views, search, semester/difficulty filtering, sorting, progress bars, and cascade deletion warnings.
- **Hierarchical Syllabus Tracker:** `Subject → Units → Chapters → Topics` with expandable accordions, single & bulk multiline topic creation, priority/difficulty/estimated duration/notes metadata, reordering, status tracking (`Not Started`, `In Progress`, `Completed`, `Needs Revision`), and weighted progress calculations.
- **Daily & Weekly Study Planner:** Task CRUD, rescheduling, subject/topic association (never auto-completing topics unless explicitly chosen), overdue derivation, Today/Upcoming/Overdue/Completed/Weekly Calendar views, and daily planned metrics.
- **Exam Timetable & Live Countdown:** Exam CRUD, live days/hours/minutes countdowns clamped at zero for past exams, urgency highlights (<=3 days Red, <=7 days Amber, >7 days Green), subject syllabus completion %, chronological timetable, and monthly calendar view.
- **Live Dashboard Integration:** Aggregated real metrics via `GET /api/dashboard/summary` with weighted overall syllabus progress, subject-wise progress, today's tasks, and nearest exam countdown.

---

## 2. Technology Stack

### Frontend
- **Framework:** React 18 with Vite
- **Styling:** Tailwind CSS with custom Indigo/Violet brand palette & dark mode
- **Routing:** React Router DOM (v7)
- **State & Context:** React Context API (Auth, Theme, Toast notifications)
- **Forms & Validation:** React Hook Form
- **HTTP Client:** Axios (`withCredentials: true` for HTTP-only cookies)
- **Icons:** Lucide React
- **Authentication Client:** Google Identity Services (`https://accounts.google.com/gsi/client`)

### Backend
- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js
- **Database:** MongoDB & Mongoose (`User`, `Subject`, `Unit`, `Chapter`, `Topic`, `StudyTask`, `Exam`)
- **Zero-Setup Local Dev:** `mongodb-memory-server` automatic fallback if `MONGODB_URI` is not configured
- **Security:** `bcryptjs` (12 rounds), `jsonwebtoken`, `cookie-parser`, `cors` (including `PATCH`), `express-rate-limit`, `express-validator`, HTTP security headers
- **OAuth Verification:** `google-auth-library`

---

## 3. Folder Structure
```
Acadly/
├── client/                     # Vite + React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Button, Input, Card, Modal, Avatar, Dropdown, ProgressBar, ProgressRing, ConfirmationDialog, FilterBar, ThemeToggle, EmptyState
│   │   │   ├── layout/         # Navbar, Sidebar, TopNav, DashboardLayout
│   │   │   ├── subjects/       # SubjectCard, SubjectFormModal
│   │   │   ├── syllabus/       # SyllabusAccordion, TopicRow, SyllabusModals
│   │   │   ├── planner/        # TaskCard, TaskFormModal, WeeklyCalendar
│   │   │   └── exams/          # ExamCard, ExamFormModal, ExamCalendarView, CountdownTimer
│   │   ├── context/            # AuthContext, ThemeContext, ToastContext
│   │   ├── pages/              # LandingPage, LoginPage, RegisterPage, ResetPasswordPage, OnboardingPage, DashboardPage, SettingsPage
│   │   │   └── modules/        # MySubjectsPage, SubjectDetailPage, StudyPlannerPage, ExamSchedulePage, + future-phase placeholders
│   │   ├── routes/             # ProtectedRoute, OnboardingRoute, PublicRoute, AppRoutes
│   │   ├── services/           # api.js, authService.js, userService.js, subjectService.js, syllabusService.js, taskService.js, examService.js, dashboardService.js
│   │   └── utils/              # dateUtils.js
├── server/                     # Express.js Backend API
│   ├── src/
│   │   ├── config/             # db.js, env.js
│   │   ├── controllers/        # authController.js, userController.js, subjectController.js, syllabusController.js, taskController.js, examController.js, dashboardController.js
│   │   ├── middleware/         # authMiddleware.js, errorMiddleware.js, rateLimiter.js, validateObjectId.js
│   │   ├── models/             # User.js, Subject.js, Unit.js, Chapter.js, Topic.js, StudyTask.js, Exam.js
│   │   ├── routes/             # authRoutes.js, userRoutes.js, healthRoutes.js, subjectRoutes.js, unitRoutes.js, chapterRoutes.js, topicRoutes.js, taskRoutes.js, examRoutes.js, dashboardRoutes.js
│   │   ├── services/           # tokenService.js, googleAuthService.js
│   │   ├── validators/         # authValidators.js, subjectValidators.js, syllabusValidators.js, taskValidators.js, examValidators.js
│   │   └── utils/              # responseHandler.js, progressCalculator.js
│   └── tests/                  # progressCalculator.test.js, phase2.integration.test.js
├── package.json                # Root scripts (`npm run dev`)
├── PROJECT_STATUS.md
└── README.md
```

---

## 4. Environment Variables

### Server (`server/.env`)
```bash
cp server/.env.example server/.env
```
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Port for Express server | `5001` |
| `NODE_ENV` | Environment mode | `development` |
| `CLIENT_URL` | Allowed frontend origin for CORS | `http://localhost:5173` |
| `MONGODB_URI` | MongoDB Atlas / local connection string | *(Leave blank for in-memory dev DB fallback)* |
| `JWT_SECRET` | Secret key used to sign JWT session cookies | `super_secret_jwt_key_32_characters_min` |
| `JWT_EXPIRES_IN` | Token validity when Remember Me is enabled | `7d` |
| `GOOGLE_CLIENT_ID` | OAuth Client ID from Google Cloud Console | `your_client_id.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | OAuth Client Secret | `your_client_secret` |

### Client (`client/.env`)
```bash
cp client/.env.example client/.env
```
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Backend API URL | `http://localhost:5001/api` |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Client ID for frontend button | `your_client_id.apps.googleusercontent.com` |

---

## 5. Installation, Running & Testing

```bash
# 1. Install all dependencies
npm run install:all

# 2. Run backend (5001) and frontend (5173) concurrently
npm run dev

# 3. Run automated backend unit & integration tests
npm test --prefix server

# 4. Build frontend production bundle
npm run build --prefix client
```

---

## 6. Safe Cascade Deletion & Progress Policy

- **Syllabus Progress Calculation:**
  - `coveredTopics = Completed + Needs Revision`
  - `progressPercentage = totalTopics === 0 ? 0 : Math.round((coveredTopics / totalTopics) * 100)`
  - `Needs Revision` is included in syllabus coverage while tracked separately in `needsRevisionTopics`.
  - Overall semester progress is **weighted by total topics** across all subjects, not averaged across subject percentages.
- **Safe Cascade Deletion Policy:**
  - Deleting a **Topic** unlinks `topicId: null` on associated `StudyTask`s so task history is preserved safely.
  - Deleting a **Chapter** deletes its nested `Topic`s and sets `topicId: null` on affected `StudyTask`s.
  - Deleting a **Unit** deletes its nested `Chapter`s and `Topic`s and sets `topicId: null` on affected `StudyTask`s.
  - Deleting a **Subject** cascade-deletes all nested `Unit`s, `Chapter`s, `Topic`s, and linked `StudyTask`s & `Exam`s after an explicit warning dialog showing the exact item counts.

---

## 7. API Endpoints Reference

### Health & Auth
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | System uptime & database connection status |
| `POST` | `/api/auth/register` | Public | Register with name, email, password |
| `POST` | `/api/auth/login` | Public | Login with email, password, `rememberMe` |
| `POST` | `/api/auth/google` | Public | Authenticate via Google ID token |
| `POST` | `/api/auth/forgot-password` | Public | Generate 15-minute reset token |
| `POST` | `/api/auth/reset-password` | Public | Reset password with valid reset token |
| `GET` | `/api/auth/me` | Protected | Fetch current authenticated user |
| `POST` | `/api/auth/logout` | Public | Clear HTTP-only session cookie |
| `PUT` | `/api/users/profile` | Protected | Update profile & onboarding information |
| `PUT` | `/api/users/theme` | Protected | Persist theme preference |

### Subjects & Syllabus Hierarchy (Protected)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/subjects` | List subjects with search, semester/difficulty filter, sort, & stats |
| `POST` | `/api/subjects` | Create a new subject |
| `GET` | `/api/subjects/:id` | Get subject with full `Unit → Chapter → Topic` tree & stats |
| `PATCH` | `/api/subjects/:id` | Update subject details |
| `DELETE` | `/api/subjects/:id` | Cascade delete subject + syllabus + linked tasks & exams |
| `POST` | `/api/subjects/:subjectId/units` | Create unit under subject |
| `PATCH` | `/api/subjects/:subjectId/units/reorder` | Reorder units |
| `PATCH` / `DELETE` | `/api/units/:id` | Update or cascade-delete unit |
| `POST` | `/api/units/:unitId/chapters` | Create chapter under unit |
| `PATCH` | `/api/units/:unitId/chapters/reorder` | Reorder chapters |
| `PATCH` / `DELETE` | `/api/chapters/:id` | Update or cascade-delete chapter |
| `POST` | `/api/chapters/:chapterId/topics` | Create single topic |
| `POST` | `/api/chapters/:chapterId/topics/bulk` | Bulk create topics from multiline text |
| `PATCH` | `/api/chapters/:chapterId/topics/reorder` | Reorder topics |
| `PATCH` / `DELETE` | `/api/topics/:id` | Update topic/status/notes or delete topic |

### Study Planner, Exams & Dashboard (Protected)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` / `POST` | `/api/tasks` | List (with filters) or create study task |
| `GET` / `PATCH` / `DELETE` | `/api/tasks/:id` | Read, update/reschedule/complete, or delete task |
| `GET` / `POST` | `/api/exams` | List (chronological with syllabus %) or schedule exam |
| `GET` / `PATCH` / `DELETE` | `/api/exams/:id` | Read, update, or delete exam |
| `GET` | `/api/dashboard/summary` | Weighted syllabus, subject progress, today's tasks, & nearest exam |
