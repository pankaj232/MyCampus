# MyCampus — Campus Event & Crowdfunding Platform

A full-stack web application for college students to **discover campus events**, **register for activities**, **create events**, and **crowdfund** college-related initiatives (hackathons, sports, clubs, scholarships, medical emergencies).

> Built with React, Node.js, Express, MongoDB, JWT auth, and Cloudinary — designed for resume showcase and technical interviews.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Folder Structure](#folder-structure)
5. [Database Design](#database-design)
6. [Application Flows](#application-flows)
7. [API Overview](#api-overview)
8. [Frontend Component Hierarchy](#frontend-component-hierarchy)
9. [Installation & Setup](#installation--setup)
10. [Running the Application](#running-the-application)
11. [Deployment Guide (Render + MongoDB Atlas)](#deployment-guide-render--mongodb-atlas)
12. [Resume Description](#resume-description)
13. [Interview Questions & Answers](#interview-questions--answers)

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios |
| State Management | React Context API |
| Backend | Node.js, Express.js (MVC) |
| Database | MongoDB + Mongoose ODM |
| Authentication | JWT + bcrypt |
| File Uploads | Cloudinary + Multer |
| Architecture | Monolithic REST API |

**Tools:** Git, npm, Postman (API testing), MongoDB Atlas, Render, Cloudinary Dashboard

---

## Features

### 1. User Authentication
- Student registration & login
- JWT-based session tokens
- Password hashing with bcrypt (12 salt rounds)
- Protected & role-based routes (student / admin)

### 2. Campus Events
- Browse, search, filter, and sort events
- Register for approved events (capacity & deadline checks)
- Organizers create, edit, delete events
- View event participants
- Admin approval workflow

### 3. Campus Funding (Crowdfunding)
- Create fundraising campaigns
- Donate to active campaigns (funds held until completion)
- Real-time progress tracking with progress bars
- View contributors
- Campaign completion on deadline or manual creator action
- Fund transfer to creator's account balance on completion
- Creator account balance & withdrawals

### 4. Student Dashboard
- Events created & registered
- Campaigns created (active & completed)
- Donation history & total donated
- Event & campaign statistics

### 4b. Creator Wallet
- View account balance on profile page
- Funds from completed campaigns credited automatically
- Withdraw money from account balance at any time

### 5. Admin Dashboard
- Approve/reject events and campaigns
- Delete inappropriate content
- Platform-wide statistics

### 6. Search & Filter
- Events: search by title, filter by category, sort by date
- Campaigns: search by title, filter by category, sort by funds raised

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT (React SPA)                      │
│  Pages → Components → Context API → Services (Axios)        │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP REST (JSON / multipart)
┌─────────────────────────▼───────────────────────────────────┐
│                   SERVER (Express MVC)                    │
│  Routes → Middleware (auth, upload) → Controllers → Models  │
└─────────────────────────┬───────────────────────────────────┘
                          │ Mongoose ODM
┌─────────────────────────▼───────────────────────────────────┐
│                      MongoDB Atlas                          │
│         Users | Events | Registrations | Campaigns | Donations│
└─────────────────────────────────────────────────────────────┘
                          │
                    Cloudinary (images)
```

### MVC Breakdown (Backend)

| Layer | Responsibility |
|-------|----------------|
| **Models** | Mongoose schemas, validation, indexes, password hashing |
| **Controllers** | Business logic, request handling, response formatting |
| **Routes** | Endpoint definitions, middleware chaining |
| **Middleware** | JWT auth, role authorization, file upload, error handling |

### Design Decisions
- **Monolithic** — single Express service, easy to deploy and explain
- **REST APIs** — standard HTTP verbs, predictable resource URLs
- **JWT stateless auth** — scalable, no server-side sessions
- **Admin approval** — content moderation before public visibility
- **Optional auth** — public browsing, auth required for actions

---

## Folder Structure

```
MyCampus/
├── client/                          # React frontend
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── EventCard.jsx
│   │   │   ├── CampaignCard.jsx
│   │   │   ├── ProgressBar.jsx
│   │   │   ├── SearchFilter.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── AdminRoute.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   └── Alert.jsx
│   │   ├── pages/                   # Route-level page components
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Events.jsx
│   │   │   ├── EventDetails.jsx
│   │   │   ├── CreateEvent.jsx
│   │   │   ├── Campaigns.jsx
│   │   │   ├── CampaignDetails.jsx
│   │   │   ├── CreateCampaign.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── Profile.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Global auth state
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── services/                # API service layer
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── eventService.js
│   │   │   ├── campaignService.js
│   │   │   ├── adminService.js
│   │   │   └── dashboardService.js
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── server/                          # Express backend
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   └── cloudinary.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── campaignController.js
│   │   ├── adminController.js
│   │   └── dashboardController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Event.js
│   │   ├── Registration.js
│   │   ├── Campaign.js
│   │   └── Donation.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── campaignRoutes.js
│   │   ├── adminRoutes.js
│   │   └── dashboardRoutes.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── upload.js
│   │   └── errorHandler.js
│   ├── utils/
│   │   ├── asyncHandler.js
│   │   ├── generateToken.js
│   │   ├── completeCampaign.js    # Fund transfer & expiry logic
│   │   └── seedAdmin.js
│   ├── index.js
│   └── package.json
│
├── docs/
│   └── API.md                       # Full API documentation
└── README.md
```

---

## Database Design

### Entity Relationship Diagram

```
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│     User     │         │    Event     │         │  Registration│
├──────────────┤         ├──────────────┤         ├──────────────┤
│ _id          │◄───┐    │ _id          │◄───┐    │ _id          │
│ name         │    │    │ title        │    │    │ student (FK) │──► User
│ email        │    │    │ description  │    │    │ event (FK)   │──► Event
│ password     │    │    │ category     │    │    │ registeredAt │
│ department   │    │    │ date         │    │    └──────────────┘
│ year         │    │    │ venue        │    │         M:N junction
│ role         │    │    │ organizer(FK)│────┘         (unique pair)
│ accountBalance│   │    │ status       │
└──────────────┘    │    │ imageUrl     │
       ▲            │    └──────────────┘
       │            │
       │            │    ┌──────────────┐         ┌──────────────┐
       │            │    │   Campaign   │         │   Donation   │
       │            │    ├──────────────┤         ├──────────────┤
       │            └────│ creator (FK) │         │ _id          │
       │                 │ title        │◄───┐    │ donor (FK)   │──► User
       └─────────────────│ goalAmount   │    │    │ campaign(FK) │──► Campaign
                         │ raisedAmount │    │    │ amount       │
                         │ deadline     │    │    │ donatedAt    │
                         │ status       │    │    └──────────────┘
                         │ imageUrl     │    │         M:N junction
                         └──────────────┘    └──────── (multiple donations OK)
```

### Schemas

**User**
```js
{ name, email, password, department, year, role: "student" | "admin", accountBalance }
```

**Event**
```js
{ title, description, category, date, venue, registrationDeadline,
  maxParticipants, organizer (ref: User), imageUrl, status: "pending"|"approved"|"rejected" }
```

**Registration**
```js
{ student (ref: User), event (ref: Event), registeredAt }
// Unique index on (student, event)
```

**Campaign**
```js
{ title, description, category, goalAmount, raisedAmount, deadline,
  creator (ref: User), imageUrl, status: "pending"|"active"|"rejected"|"completed" }
```

**Donation**
```js
{ donor (ref: User), campaign (ref: Campaign), amount, donatedAt }
```

---

## Application Flows

### Authentication Flow
```
Register → bcrypt hash password → Save User → Generate JWT → Return token
Login    → Find user → Compare password → Generate JWT → Return token
Protected Route → Extract Bearer token → Verify JWT → Attach user to req
```

### Event Lifecycle
```
Student creates event (status: pending)
    → Admin approves (status: approved)
    → Visible on public events page
    → Students register (capacity & deadline validated)
    → Organizer views participants
```

### Campaign Lifecycle
```
Student creates campaign (status: pending)
    → Admin approves (status: active)
    → Students donate (raisedAmount incremented; funds NOT transferred yet)
    → Deadline reached OR creator marks complete
    → raisedAmount transferred to creator's accountBalance
    → status: completed (no further donations)
    → Creator withdraws funds from account balance anytime
```

### Fund Transfer Flow
```
1. User creates a campaign
2. Other users donate → raisedAmount increases
3. Donated funds stay in campaign (not in creator's account yet)
4. Campaign reaches deadline OR creator manually completes it
5. raisedAmount is added to creator's accountBalance (MongoDB transaction)
6. Campaign status becomes completed
7. Creator withdraws funds from account balance via Profile page
```

### Authorization Matrix

| Action | Student | Organizer/Creator | Admin |
|--------|---------|-------------------|-------|
| View approved events / active campaigns | ✅ | ✅ | ✅ |
| Create event/campaign | ✅ | ✅ | ✅ |
| Edit own event/campaign | ❌ | ✅ | ✅ |
| Register / Donate | ✅ | ✅ | ✅ |
| Complete own campaign | ❌ | ✅ | ✅ |
| Withdraw account balance | ❌ | ✅ | ✅ |
| Approve content | ❌ | ❌ | ✅ |
| Delete any content | ❌ | ❌ | ✅ |

---

## API Overview

Full documentation: [docs/API.md](docs/API.md)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register student |
| POST | `/api/auth/login` | — | Login |
| GET | `/api/auth/profile` | ✅ | Get profile (includes accountBalance) |
| POST | `/api/auth/withdraw` | ✅ | Withdraw from account balance |
| GET | `/api/events` | optional | List events |
| POST | `/api/events` | ✅ | Create event |
| POST | `/api/events/:id/register` | ✅ | Register for event |
| GET | `/api/campaigns` | optional | List campaigns |
| POST | `/api/campaigns/:id/donate` | ✅ | Donate to active campaign |
| PUT | `/api/campaigns/:id/complete` | ✅ | Creator completes campaign & transfers funds |
| GET | `/api/dashboard/student` | ✅ | Student dashboard |
| GET | `/api/admin/stats` | admin | Platform stats |
| PUT | `/api/admin/events/:id/approve` | admin | Approve/reject event |

---

## Frontend Component Hierarchy

```
App
└── Layout
    ├── Navbar
    ├── Routes
    │   ├── Home
    │   ├── Login / Register
    │   ├── Events
    │   │   ├── SearchFilter
    │   │   └── EventCard[]
    │   ├── EventDetails
    │   ├── CreateEvent (create + edit)
    │   ├── Campaigns
    │   │   ├── SearchFilter
    │   │   └── CampaignCard[]
    │   ├── CampaignDetails
    │   │   ├── ProgressBar
    │   │   └── Complete Campaign button (creator)
    │   ├── CreateCampaign (create + edit)
    │   ├── StudentDashboard
    │   │   ├── StatCard[]
    │   │   ├── EventCard[] / CampaignCard[]
    │   │   └── Donation list
    │   ├── AdminDashboard
    │   │   ├── StatCard[]
    │   │   └── Approval lists
    │   └── Profile (balance + withdraw)
    └── Footer

Providers:
  AuthProvider (Context API)
    └── useAuth hook

Guards:
  ProtectedRoute → requires login
  AdminRoute → requires admin role
```

---

## Installation & Setup

### Prerequisites
- Node.js 18+
- npm
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account (for image uploads)

### 1. Clone & Install

```bash
# Server
cd server
cp .env.example .env
npm install

# Client
cd ../client
cp .env.example .env
npm install
```

### 2. Configure Environment

**server/.env**
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/mycampus
JWT_SECRET=your_super_secret_key
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
```

**client/.env**
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed Admin User

```bash
cd server
node utils/seedAdmin.js
# Creates: admin@mycampus.edu / admin123
```

---

## Running the Application

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

---

## Deployment Guide (Render + MongoDB Atlas)

### Step 1: MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user with read/write access
3. Whitelist IP `0.0.0.0/0` (allow from anywhere) for Render
4. Copy connection string → set as `MONGODB_URI`

### Step 2: Cloudinary
1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Copy Cloud Name, API Key, API Secret into server env vars

### Step 3: Deploy Backend on Render
1. Push code to GitHub
2. Create **Web Service** on [render.com](https://render.com)
3. Settings:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Add environment variables from `server/.env.example`
5. Set `CLIENT_URL` to your frontend URL after deploying client
6. Run seed script locally pointing to production DB, or create admin manually

### Step 4: Deploy Frontend on Render
1. Create **Static Site** on Render
2. Settings:
   - Root Directory: `client`
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
3. Environment variable: `VITE_API_URL=https://your-api.onrender.com/api`

### Step 5: Post-Deploy
- Update server `CLIENT_URL` to frontend URL
- Test auth, event creation, image upload, donations
- Create admin: `node utils/seedAdmin.js` (with production MONGODB_URI)

---

## Resume Description

Use these bullet points on your resume:

- **Developed MyCampus**, a full-stack campus event and crowdfunding platform using **React, Node.js, Express, and MongoDB**, enabling students to discover events, register for activities, and raise funds for college initiatives.
- **Implemented JWT authentication** with bcrypt password hashing, role-based authorization (student/admin), and protected API routes following **MVC architecture**.
- **Designed RESTful APIs** for events, registrations, campaigns, and donations with search, filter, and sort capabilities using **MongoDB text indexes** and Mongoose schemas.
- **Built responsive UI** with **React Context API**, Tailwind CSS, reusable components (event/campaign cards, progress bars, dashboards), and **Cloudinary** integration for image uploads.
- **Implemented campaign fund escrow and transfer** — donations increment `raisedAmount` without immediate payout; funds transfer to creator `accountBalance` on deadline or manual completion via MongoDB transactions, with withdrawal support.
- **Deployed** the monolithic application on **Render** with **MongoDB Atlas**, implementing admin content moderation workflow and real-time funding progress tracking.

---

## Interview Questions & Answers

### 1. What is MyCampus and what problem does it solve?
MyCampus centralizes campus event discovery and student fundraising. Instead of scattered WhatsApp groups and informal money collection, students use one platform to find events, register, and crowdfund for hackathons, sports, clubs, and emergencies.

### 2. Why did you choose a monolithic architecture?
For a student project and MVP, a monolith is simpler to develop, deploy, and debug. All business logic lives in one Express service. Microservices would add unnecessary complexity without the scale to justify them.

### 3. Explain your MVC structure on the backend.
**Models** define MongoDB schemas (User, Event, etc.). **Controllers** contain business logic (create event, process donation). **Routes** map HTTP endpoints to controllers and attach middleware like auth and file upload.

### 4. How does JWT authentication work in your app?
On login/register, the server signs a JWT containing the user ID with a secret key. The client stores it in localStorage and sends `Authorization: Bearer <token>` on each request. Middleware verifies the token and attaches the user to `req.user`.

### 5. Why use bcrypt for passwords?
Passwords are never stored in plain text. bcrypt applies a salt and multiple hashing rounds, making brute-force attacks computationally expensive. We hash in a Mongoose pre-save hook.

### 6. How do you handle authorization vs authentication?
Authentication verifies *who* the user is (JWT). Authorization checks *what* they can do — e.g., only organizers edit their events, only admins approve content. We use `protect` and `authorize('admin')` middleware.

### 7. Explain the Event-Registration relationship.
It's a many-to-many relationship between User and Event, implemented via a Registration junction collection with a unique compound index on `(student, event)` to prevent duplicate registrations.

### 8. How do you prevent over-registration for events?
Before creating a registration, the controller counts existing registrations and compares against `maxParticipants`. It also checks the registration deadline and event approval status.

### 9. How does the donation and fund transfer flow work?
When a donation is created, we increment `campaign.raisedAmount` but funds are **not** immediately added to the creator's account. Donations are only allowed on `active` campaigns before the deadline. When a campaign is completed (deadline passes or creator manually completes it), the total `raisedAmount` is transferred to the creator's `accountBalance` using a MongoDB transaction. The campaign status becomes `completed` and no further donations are accepted. Creators can withdraw from their balance anytime via the Profile page.

### 10. Why do events/campaigns need admin approval?
It's a content moderation pattern. New content starts as `pending` and only appears publicly after admin approval. This prevents spam and inappropriate content on a campus platform.

### 11. How does search work for events?
We use MongoDB text indexes on `title` and `description`. When a search query is provided, we use `$text: { $search: search }` in the filter. Category and sort are additional query parameters.

### 12. How do you handle file uploads?
Multer receives the file in memory, then we stream it to Cloudinary via their upload API. The returned `secure_url` is saved in the document's `imageUrl` field.

### 13. What is React Context API used for here?
AuthContext manages global authentication state — user object, login/logout functions, and loading state. Any component can access auth via the `useAuth` hook without prop drilling.

### 14. How do protected routes work on the frontend?
`ProtectedRoute` checks `isAuthenticated` from context. If not logged in, it redirects to `/login`. `AdminRoute` additionally checks `role === 'admin'`.

### 15. What database indexes did you create and why?
- Text indexes on Event/Campaign title+description for search
- Compound unique index on Registration (student, event) for data integrity
- Category + date/raisedAmount indexes for efficient filtering and sorting

### 16. How would you scale this application?
Start with vertical scaling and database indexing (already done). Add caching for read-heavy endpoints, paginate list APIs, use CDN for images (Cloudinary already does this), and eventually consider read replicas or splitting services if traffic grows.

### 17. What error handling strategy do you use?
A global `errorHandler` middleware catches all errors. Controllers use `asyncHandler` to forward async errors to Express. Mongoose validation errors and duplicate key errors are formatted into user-friendly messages.

### 18. What security measures are implemented?
JWT secret signing, bcrypt hashing, role-based access control, input validation via Mongoose schemas, CORS restricted to client URL, file type validation on uploads, and no password in API responses (`select: false`).

### 19. How does the student dashboard aggregate data?
A single `/dashboard/student` endpoint runs parallel queries (`Promise.all`) for events created, registrations, campaigns, and donations, then computes statistics server-side to minimize client round trips.

### 20. If you had more time, what would you improve?
Add pagination, email notifications for approvals and campaign completion, payment gateway integration (Razorpay/Stripe) instead of simulated donations, withdrawal transaction history, unit/integration tests, refresh tokens, and optimistic UI updates on the frontend.

### 21. How does deadline-based campaign completion work?
A background job runs on server startup and every hour. It queries campaigns with `status: active` and `deadline < now`, then calls the same `completeCampaignById` utility used for manual completion. This transfers `raisedAmount` to the creator and sets status to `completed`. An index on `(status, deadline)` makes this query efficient.

---

## License

MIT — free to use for learning and portfolio purposes.
