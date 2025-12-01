# HF CNC Stock Flow

Complete inventory management system with separate Frontend and Backend applications.

## Project Structure

```
code/
├── frontend/          # React Frontend Application
│   ├── src/         # Source files
│   ├── public/      # Public assets
│   └── package.json # Frontend dependencies
│
├── backend/          # Node.js Backend API
│   ├── src/         # Source files
│   │   ├── routes/  # API routes
│   │   ├── database/# Database configuration
│   │   └── middleware/# Middleware
│   └── package.json # Backend dependencies
│
└── README.md         # This file
```

## Quick Start

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:8080`

## Features

- **User Authentication** - Register, login, and session management
- **Inventory Management** - Complete CRUD operations for items
- **Image Upload** - Multiple image upload support
- **Settings** - User preferences and configurations
- **Multi-language Support** - Internationalization ready
- **Theme Support** - Dark/Light mode

## Tech Stack

### Frontend
- React + TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- TanStack Query

### Backend
- Node.js + Express
- SQLite Database
- JWT Authentication
- Multer for file uploads

## Documentation

See individual README files:
- [Frontend README](./frontend/README.md)
- [Backend README](./backend/README.md)

