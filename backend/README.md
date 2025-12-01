# HF CNC Stock Flow Backend

Complete backend API for inventory management system.

## Features

- User authentication (register/login)
- Item management (CRUD operations)
- Image upload handling
- Settings management
- Inventory tracking
- Low stock alerts

## Installation

\`\`\`bash
npm install
\`\`\`

## Running

Development:
\`\`\`bash
npm run dev
\`\`\`

Production:
\`\`\`bash
npm start
\`\`\`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Items
- `GET /api/items` - List all items
- `GET /api/items/:id` - Get single item
- `POST /api/items` - Create item
- `PUT /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item

### Upload
- `POST /api/upload/image` - Upload single image
- `POST /api/upload/images` - Upload multiple images

### Settings
- `GET /api/settings` - Get user settings
- `PUT /api/settings` - Update settings

## Database

SQLite database with the following tables:
- users
- items
- settings
- inventory_log

## Environment Variables

Create `.env` file from `.env.example` and set:
- `PORT` - Server port (default: 5000)
- `JWT_SECRET` - JWT secret key
- `NODE_ENV` - Environment (development/production)
