# Event & Media Management Platform — Backend MVP

A production-ready Node.js/Express/MongoDB backend for an Event & Media Management Platform built for clubs and societies.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| File Upload | Multer (memory storage) |
| Cloud Storage | Cloudinary |
| Validation | express-validator |
| Security | helmet, express-rate-limit, CORS |

---

## Folder Structure

```
backend/
  src/
    config/
      db.js                  # MongoDB connection
      cloudinary.js          # Cloudinary config

    controllers/
      authController.js      # Signup, login, me
      eventController.js     # CRUD for events
      mediaController.js     # Upload, download, delete, share
      commentController.js   # Add/get/delete comments
      likeController.js      # Toggle like/unlike
      favouriteController.js # Toggle favourite
      userController.js      # Profile, favourites list
      dashboardController.js # Stats, my-events

    middleware/
      authMiddleware.js      # JWT protect + optionalAuth
      roleMiddleware.js      # allowRoles(...roles)
      errorMiddleware.js     # Centralized error handler
      uploadMiddleware.js    # Multer wrappers

    models/
      User.js
      Event.js
      Media.js
      Comment.js
      Like.js
      Favourite.js

    routes/
      authRoutes.js
      eventRoutes.js
      mediaRoutes.js
      commentRoutes.js
      userRoutes.js
      dashboardRoutes.js

    utils/
      generateToken.js       # JWT generator
      uploadToCloud.js       # Upload buffer → Cloudinary
      deleteFromCloud.js     # Delete from Cloudinary

    app.js                   # Express app setup
    server.js                # Entry point

  .env.example
  package.json
  README.md
```

---

## Setup & Installation

### 1. Clone and install

```bash
cd backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Fill in your values in .env
```

### 3. Run the server

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

Server runs on: `http://localhost:5000`

---

## Environment Variables

```env
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

---

## User Roles & Permissions

| Action | Viewer | Club Member | Admin |
|---|:---:|:---:|:---:|
| Signup / Login | ✅ | ✅ | ✅ |
| View public events/media | ✅ | ✅ | ✅ |
| Like / Comment / Favourite | ✅ | ✅ | ✅ |
| Download public media | ✅ | ✅ | ✅ |
| **Upload media** | ❌ | ✅ (own events) | ✅ |
| Create events | ❌ | ✅ | ✅ |
| Edit/delete own events | ❌ | ✅ | ✅ |
| Edit/delete any event | ❌ | ❌ | ✅ |
| View private events/media | ❌ | ✅ (own) | ✅ |
| Delete any comment | ❌ | ❌ | ✅ |
| Dashboard stats | ❌ | ✅ (own) | ✅ (all) |

> **Key rule**: Viewers can interact (like, comment, favourite, download public media) but **cannot upload any media** — they can only view content posted by Club Members and Admins.

---

## API Reference

All routes prefixed with `/api`. Auth header: `Authorization: Bearer <token>`

### Health Check

```
GET /health
```

---

### Authentication

```
POST   /api/auth/signup        Register (viewer or club_member only)
POST   /api/auth/login         Login → returns JWT token
GET    /api/auth/me            Get logged-in user (protected)
```

**Signup body:**
```json
{ "name": "string", "email": "string", "password": "string", "role": "viewer|club_member" }
```
> Admin accounts can ONLY be created manually in the database (no public signup for admin).

**Login response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt_token",
    "user": { "id": "", "name": "", "email": "", "role": "" }
  }
}
```

---

### Events

```
GET    /api/events                  List events (public, or all based on role)
GET    /api/events/:eventId         Get single event
GET    /api/events/:eventId/media   Get all media for event
POST   /api/events                  Create event (admin, club_member)
PUT    /api/events/:eventId         Update event (admin, own club_member)
DELETE /api/events/:eventId         Delete event + all media/comments/likes (admin, own club_member)
```

**Query params for GET /api/events:**
- `search` — search by name
- `sortBy` — `name` | `date` | `category`
- `category` — filter by category

**Create/Update event** — `multipart/form-data`:
- `name`, `description`, `date` (ISO8601), `category`, `visibility` (public|private)
- `coverImage` (optional file — JPEG/PNG/WebP)

---

### Media

```
POST   /api/media/upload              Upload media files (admin, club_member only)
GET    /api/media/:mediaId            Get single media item
DELETE /api/media/:mediaId            Delete media (admin, uploader, event creator)
GET    /api/media/:mediaId/download   Get download URL (increments downloadsCount)
GET    /api/media/:mediaId/share      Get shareable link
```

**Upload media** — `multipart/form-data`:
- `eventId` (required)
- `visibility` — `public` | `private`
- `media[]` — up to 20 files (JPEG, PNG, WebP, MP4, WebM — max 100MB each)

> Viewers are **blocked** at the API level from uploading. The `allowRoles('admin', 'club_member')` middleware rejects any viewer requests with `403`.

---

### Social Interactions

```
POST   /api/media/:mediaId/like       Toggle like / unlike (protected)
POST   /api/media/:mediaId/comment    Add comment (protected)
GET    /api/media/:mediaId/comments   Get comments
POST   /api/media/:mediaId/favourite  Toggle favourite (protected)
DELETE /api/comments/:commentId       Delete comment (admin, owner, uploader, event creator)
```

**Like response:**
```json
{ "success": true, "data": { "liked": true, "likesCount": 10 } }
```

---

### Users

```
GET    /api/users/me               Get own profile (protected)
GET    /api/users/me/favourites    Get favourited media list (protected)
```

---

### Dashboard

```
GET    /api/dashboard/stats        Platform or own stats (admin, club_member)
GET    /api/dashboard/my-events    Own events or all events for admin
```

**Stats response:**
```json
{
  "totalEvents": 10,
  "totalMedia": 200,
  "publicMedia": 150,
  "privateMedia": 50,
  "totalLikes": 500,
  "totalComments": 120,
  "totalDownloads": 300
}
```

---

## Standard Response Format

**Success:**
```json
{ "success": true, "message": "...", "data": {} }
```

**Error:**
```json
{ "success": false, "message": "Error description" }
```

---

## File Upload Limits

| Type | Max Size | Formats |
|---|---|---|
| Media files | 100MB each | JPEG, PNG, WebP, MP4, WebM |
| Cover images | 10MB | JPEG, PNG, WebP |
| Files per upload | 20 files | — |

---

## Security Features

- JWT authentication with 7-day expiry
- Passwords hashed with bcryptjs (salt rounds: 10)
- Role-based access control enforced server-side
- Rate limiting: 200 requests / 15 min per IP
- HTTP security headers via Helmet
- CORS restricted to frontend origin
- Files never stored on server disk (memory → Cloudinary)
- Admin accounts cannot be created via public API

---

## Creating an Admin (Manual)

Admins must be created directly in MongoDB:

```javascript
// In MongoDB shell or Compass
db.users.insertOne({
  name: "Admin User",
  email: "admin@example.com",
  password: "$2a$10$...", // bcrypt hash of your password
  role: "admin",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

Or use a seeder script after hashing the password with bcrypt.

---

## Frontend Integration

The React frontend (Vite) at `http://localhost:5173` connects to:
```
http://localhost:5000/api
```

For all protected routes, send:
```
Authorization: Bearer <token>
```

For file uploads, use `multipart/form-data` — do NOT set `Content-Type` manually (let the browser set the boundary).