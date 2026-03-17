# EarnMan - Jamaica's Task & Marketplace Platform

A Jamaican-based gig economy and marketplace app where users can post tasks, accept work, earn money, and sell items they no longer need.

## Features

- **Task Posting** - Post tasks like "Fix Laptop", "Install WiFi", "Clean Yard", "Run Errands"
- **Task Acceptance & Payment** - Workers browse and accept tasks, get paid on completion
- **Marketplace** - List and sell items you no longer need
- **Commission System** - 10% platform commission on tasks, 5% on marketplace sales
- **User Dashboard** - Track earnings, posted tasks, accepted jobs, and listed items
- **Jamaican Themed UI** - Green, gold, and black color scheme with Jamaican parishes

## Tech Stack

### Backend
- **FastAPI** (Python)
- **SQLite** with persistent storage
- **JWT Authentication**
- **Pydantic** for data validation

### Frontend
- **React** + **TypeScript**
- **Vite** build tool
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Lucide Icons**

## Getting Started

### Backend Setup
```bash
cd earnman-backend
poetry install
poetry run uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend Setup
```bash
cd earnman-frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend API on `http://localhost:8000`.

## API Endpoints

### Users
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - Login
- `GET /api/users/me` - Get current user
- `GET /api/users/{id}/dashboard` - Get user dashboard

### Tasks
- `GET /api/tasks/` - List tasks (with filters)
- `POST /api/tasks/` - Create task
- `GET /api/tasks/{id}` - Get task details
- `POST /api/tasks/{id}/accept` - Accept task
- `POST /api/tasks/{id}/complete` - Mark task complete
- `POST /api/tasks/{id}/pay` - Pay for completed task

### Marketplace
- `GET /api/items/` - List items
- `POST /api/items/` - List item for sale
- `GET /api/items/{id}` - Get item details
- `POST /api/items/{id}/purchase` - Purchase item

## Commission Structure
- **Tasks**: 10% platform commission
- **Marketplace**: 5% platform commission
