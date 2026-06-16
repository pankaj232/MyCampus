# MyCampus API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require header: `Authorization: Bearer <token>`

---

## Authentication

### POST `/auth/register`
Register a new student account.

**Body (JSON)**
```json
{
  "name": "John Doe",
  "email": "john@college.edu",
  "password": "password123",
  "department": "CSE",
  "year": 3
}
```

**Response (201)**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@college.edu",
    "department": "CSE",
    "year": 3,
    "role": "student",
    "accountBalance": 0,
    "token": "jwt_token"
  }
}
```

### POST `/auth/login`
**Body (JSON)**
```json
{ "email": "john@college.edu", "password": "password123" }
```

### GET `/auth/profile` 🔒
Returns authenticated user profile (includes `accountBalance`).

### PUT `/auth/profile` 🔒
Update name, department, year.

### POST `/auth/withdraw` 🔒
Withdraw funds from account balance.

**Body:** `{ "amount": 500 }`

**Response (200)**
```json
{
  "success": true,
  "message": "₹500 withdrawn successfully",
  "data": { "_id": "...", "accountBalance": 1500, ... }
}
```

---

## Events

### GET `/events`
Public (optional auth). Query params: `search`, `category`, `sort` (`date` | `date-desc` | `newest`), `status` (admin), `organizer`

### GET `/events/:id`
Public (optional auth). Returns event with `registrationCount` and `isRegistered`.

### POST `/events` 🔒
Create event. **multipart/form-data**: title, description, category, date, venue, registrationDeadline, maxParticipants, image (file)

### PUT `/events/:id` 🔒
Update event (organizer or admin).

### DELETE `/events/:id` 🔒
Delete event (organizer or admin).

### POST `/events/:id/register` 🔒
Register current user for event.

### GET `/events/:id/participants` 🔒
View participants (organizer or admin).

---

## Campaigns

### GET `/campaigns`
Public (optional auth). Query: `search`, `category`, `sort` (`raised-asc` | `deadline` | `newest`), `status` (admin), `creator`

### GET `/campaigns/:id`
Public (optional auth). Includes `recentDonations`.

### POST `/campaigns` 🔒
Create campaign. **multipart/form-data**

### PUT `/campaigns/:id` 🔒
Update campaign (creator or admin).

### DELETE `/campaigns/:id` 🔒
Delete campaign.

### POST `/campaigns/:id/donate` 🔒
Donate to an active campaign. Increments `raisedAmount` (funds not transferred to creator until completion).

**Body:** `{ "amount": 500 }`

### PUT `/campaigns/:id/complete` 🔒
Creator manually completes campaign. Transfers `raisedAmount` to creator's `accountBalance` and sets status to `completed`.

### GET `/campaigns/:id/contributors` 🔒
List all donors.

---

## Dashboard

### GET `/dashboard/student` 🔒
Returns events created, registrations, campaigns, donations, and statistics.

---

## Admin (admin role only)

### GET `/admin/stats` 🔒
Platform-wide statistics.

### PUT `/admin/events/:id/approve` 🔒
**Body:** `{ "status": "approved" | "rejected" }`

### PUT `/admin/campaigns/:id/approve` 🔒
**Body:** `{ "status": "active" | "rejected" }`

### DELETE `/admin/content/:type/:id` 🔒
Delete content. `type` = `event` | `campaign`

---

## Health Check

### GET `/health`
```json
{ "success": true, "message": "MyCampus API is running" }
```
