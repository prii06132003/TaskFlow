# TaskFlow – MERN Task Management Application

TaskFlow is a web-based task management application built using the MERN stack. It helps users organize daily work by creating, viewing, updating, deleting, prioritizing, and tracking tasks through an interactive dashboard.

## Live Demo

- **Frontend Application:** https://taskflow-8d33.onrender.com
- **Backend API:** https://taskflow-backend-yg3o.onrender.com
- **GitHub Repository:** https://github.com/prii06132003/TaskFlow

## Features

- Create, view, update, and delete tasks.
- Manage task status: Pending, In Progress, and Completed.
- Set task priorities: Low, Medium, and High.
- Add task deadlines.
- Search and filter tasks.
- View dashboard statistics and task progress.
- Validate task inputs and display meaningful error messages.
- Handle API and database connection errors.
- Use keyboard-accessible task and confirmation dialogs.
- Validate API response data before rendering it.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Backend | Node.js, Express.js 5 |
| Database | MongoDB, Mongoose |
| API | REST API |
| Testing | Node.js built-in test runner |
| Development | Nodemon |

## Screenshots

### 1. Dashboard Overview

![TaskFlow Dashboard](docs/screenshots/dashboard.png)

### 2. Create Task

![Create Task](docs/screenshots/create-task.png)

### 3. Edit Task

![Edit Task](docs/screenshots/edit-task.png)

### 4. Search and Filter

![Search and Filter](docs/screenshots/search-filter.png)

## Project Architecture

```text
TaskFlow/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── tests/
│   ├── package.json
│   └── index.html
│
├── docs/
│   └── screenshots/
│       ├── dashboard.png
│       ├── create-task.png
│       ├── edit-task.png
│       └── search-filter.png
│
├── .gitignore
└── README.md
```

### Architecture Overview

1. React provides the user interface and dashboard.
2. The frontend service communicates with the Express REST API.
3. Express routes direct requests to task controllers.
4. Mongoose handles communication with MongoDB.
5. Middleware manages errors and invalid requests.
6. The API returns structured responses to the frontend.

## API Endpoints

**Local Development Base URL:** `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check server health |
| GET | `/api/ready` | Check database readiness |
| GET | `/api/tasks` | Retrieve tasks |
| GET | `/api/tasks/stats` | Retrieve task statistics |
| GET | `/api/tasks/:id` | Retrieve a task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or accessible MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/prii06132003/TaskFlow.git

cd TaskFlow
```

### 2. Configure the Backend

```bash
cd backend

npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
```

Replace the MongoDB placeholder with your own connection string. Never commit real credentials.

Start the backend:

```bash
npm run dev
```

### 3. Configure the Frontend

Open another terminal:

```bash
cd frontend

npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, normally `http://localhost:5173`.

## Testing

### Frontend Tests

Run:

```bash
npm test --prefix frontend
```

The API validation tests cover:

- Response envelope validation.
- Task list validation.
- Individual task validation.
- Statistics validation.

**Verified Result:** 4 tests passed, 0 failed.

### Backend Tests

Run:

```bash
npm test --prefix backend
```

Backend tests are included in `backend/tests/`.

**Verified Result:** 5 tests passed, 0 failed.

### Production Build

Run:

```bash
npm run build --prefix frontend
```

**Verified Result:** Vite production build completed successfully.

## Error Handling and Reliability

- Input validation prevents invalid task data.
- API response validation detects malformed successful responses.
- Task loading and statistics loading use independent error states.
- Failed task operations provide separate retry handling.
- Status updates track pending tasks individually.
- Delete confirmation remains available when deletion fails.
- Dialogs support keyboard focus management and Escape handling.
- Backend errors are handled without exposing internal server details to clients.

## AI-Assisted Development – CodeZero

The Frigga CodeZero VS Code extension was used as an AI-assisted development tool during the project.

The following activities were performed:

### Activity 1: Backend Code Review

- **Task:** Review the backend for security, validation, error handling, and API reliability.
- **AI Contribution:** Identified missing access control, overly detailed server errors, missing pagination, malformed query handling, and health-check limitations.
- **Independent Verification:** Reviewed the findings and selected which improvements were appropriate for the application.
- **Outcome:** Improved backend error handling, query validation, readiness checks, and related tests.

### Activity 2: Frontend Code Review

- **Task:** Review frontend reliability and user interaction handling.
- **AI Contribution:** Identified coupled task/statistics loading, unclear error states, shared retry handling, overlapping status updates, and dialog accessibility concerns.
- **Independent Verification:** Reviewed the findings and approved the frontend improvements.
- **Outcome:** Produced a focused frontend reliability improvement plan.

### Activity 3: Frontend Reliability Implementation

- **Task:** Implement the approved frontend reliability improvements.
- **AI Contribution:** Assisted with independent task and statistics loading, operation-specific errors, pending status handling, delete retry behavior, and dialog focus management.
- **Independent Verification:** Ran frontend tests and checked the production build.
- **Outcome:** Implemented and committed frontend improvements in the `code0/taskflow` branch, subsequently merged into `main`.

### Activity 4: API Response Validation and Testing

- **Task:** Validate API response envelopes and data structures.
- **AI Contribution:** Implemented response validation for task arrays, individual tasks, statistics, and mutation responses, with dependency-free tests.
- **Independent Verification:** Executed the frontend test command.
- **Outcome:** All 4 frontend tests passed.

## Known Limitations

- The current application does not implement user authentication or task ownership.
- Task pagination is not currently implemented.
- The application is intended as a task-management assessment project and should not be treated as a production multi-user system without additional security and scalability work.

## Future Improvements

- Add user authentication and authorization.
- Implement pagination for larger task collections.
- Add automated end-to-end testing.
- Improve deployment and production monitoring.

## Repository

**GitHub:** https://github.com/prii06132003/TaskFlow

**Live Application:** https://taskflow-8d33.onrender.com

---

**Developed as a MERN Stack Software Developer Intern Technical Assessment Project.**