# The highblog — Full-Stack Blog Platform

A production-ready blog application with authentication, built with React + Node.js + MongoDB.

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, React Router v6, Axios        |
| Backend   | Node.js, Express 4                      |
| Database  | MongoDB + Mongoose                      |
| Auth      | JWT (jsonwebtoken) + bcryptjs           |
| Deploy    | Docker + Docker Compose / Render / Railway |

---

## Project Structure

```
inkwell/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── middleware/auth.js    # JWT protect middleware
│   ├── models/
│   │   ├── User.js           # User schema (hashed password)
│   │   └── Post.js           # Post schema (author ref, readTime)
│   ├── routes/
│   │   ├── auth.js           # /api/auth — register, login, me, profile
│   │   ├── posts.js          # /api/posts — CRUD
│   │   └── users.js          # /api/users — public profiles
│   ├── utils/token.js        # JWT generator
│   ├── server.js             # Express app entry
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── api.js             # Axios instance with interceptors
│   │   ├── App.js             # Router + layout
│   │   ├── index.js           # React root
│   │   ├── index.css          # Global styles
│   │   ├── context/
│   │   │   └── AuthContext.js # User session, login/logout/register
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── PostCard.js    # Card with edit/delete for owner
│   │   │   ├── ProtectedRoute.js
│   │   │   └── UI.js          # Button, Input, Avatar, Modal, etc.
│   │   └── pages/
│   │       ├── Login.js
│   │       ├── Register.js
│   │       ├── Feed.js        # All posts + tag filter
│   │       ├── MyPosts.js     # User's own posts
│   │       ├── PostView.js    # Full article view
│   │       └── PostEditor.js  # Create & edit (same component)
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml
└── package.json              # Root scripts (concurrently)
```

---

## Local Development Setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com) free tier)

### 1. Clone and install

```bash
git clone <your-repo>
cd inkwell

# Install root dev tools
npm install

# Install backend + frontend dependencies
npm run install:all
```

### 2. Configure environment

**Backend** — create `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/inkwell
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

**Frontend** — create `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Run both servers

```bash
npm run dev
```

- Frontend → http://localhost:3000
- Backend API → http://localhost:5000/api

Or run separately:
```bash
npm run start:backend   # backend only
npm run start:frontend  # frontend only
```

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ✗ | Register (name, email, password) |
| POST | `/api/auth/login` | ✗ | Login → returns JWT |
| GET | `/api/auth/me` | ✓ | Get current user |
| PATCH | `/api/auth/profile` | ✓ | Update name/bio |

### Posts
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/posts` | ✗ | List all posts (supports `?tag=`, `?author=`, `?page=`, `?limit=`) |
| GET | `/api/posts/:id` | ✗ | Get single post |
| POST | `/api/posts` | ✓ | Create post |
| PATCH | `/api/posts/:id` | ✓ (owner) | Update post |
| DELETE | `/api/posts/:id` | ✓ (owner) | Delete post |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users/:id` | ✗ | Public profile + posts |

---

## Docker Deployment

### Run with Docker Compose

```bash
# Build and start all services (MongoDB + Backend + Frontend)
docker-compose up --build

# Run in background
docker-compose up -d --build
```

- Frontend → http://localhost:3000
- Backend → http://localhost:5000

### Stop
```bash
docker-compose down
```

---

## Deploy to Render (Free Tier)

### Backend (Web Service)
1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect repo, set **Root Directory** to `backend`
4. Build command: `npm install`
5. Start command: `node server.js`
6. Add environment variables:
   - `MONGO_URI` → your MongoDB Atlas connection string
   - `JWT_SECRET` → a random 32+ char string
   - `CLIENT_URL` → your frontend Render URL

### Frontend (Static Site)
1. New → Static Site → connect same repo
2. Root directory: `frontend`
3. Build command: `npm install && npm run build`
4. Publish directory: `build`
5. Add env var: `REACT_APP_API_URL` → your backend Render URL + `/api`

---

## Deploy to Railway

```bash
# Install Railway CLI
npm i -g @railway/cli
railway login

# Deploy backend
cd backend
railway init
railway up

# Deploy frontend (after setting REACT_APP_API_URL)
cd ../frontend
railway init
railway up
```

---

## Security Features

- Passwords hashed with **bcryptjs** (12 salt rounds)
- JWT tokens with configurable expiry
- All protected routes require `Authorization: Bearer <token>`
- Ownership check on edit/delete — users can only modify their own posts
- Input validation via **express-validator** on every endpoint
- Email uniqueness enforced at both schema and application level
- Global 401 handler clears invalid sessions on the frontend

---

## Environment Variables Reference

### Backend
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 5000 | Server port |
| `MONGO_URI` | Yes | — | MongoDB connection string |
| `JWT_SECRET` | Yes | — | Secret for signing tokens |
| `JWT_EXPIRE` | No | 7d | Token expiry |
| `CLIENT_URL` | No | http://localhost:3000 | CORS allowed origin |
| `NODE_ENV` | No | development | Environment |

### Frontend
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `REACT_APP_API_URL` | No | /api (via proxy) | Backend API base URL |
"# highblog" 
