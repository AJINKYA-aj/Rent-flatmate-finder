# Rent & Flatmate Finder

A full-stack platform connecting room/flat owners with tenants, using AI-driven
compatibility scoring to rank listings for each tenant.

## Tech Stack

- **Frontend:** React, Vite, React Router
- **Backend:** Node.js, Express
- **Database:** MongoDB, Mongoose
- **Auth:** JWT, bcrypt
- **Real-time:** Socket.io
- **Email:** Nodemailer (any SMTP provider)
- **LLM:** OpenAI API (compatibility scoring, with rule-based fallback)

## Project Structure

```
rent-flatmate-finder/
├── backend/     # Express API, MongoDB models, sockets, email, LLM scoring
└── frontend/    # React SPA
```

## Setup & Installation

### Prerequisites
- Node.js 18+
- A running MongoDB instance (local or Atlas)
- An OpenAI API key (optional — the app falls back to rule-based scoring without one)
- SMTP credentials from any provider (e.g. Gmail App Password, Brevo, Mailtrap)

### Backend

```bash
cd backend
cp .env.example .env   # fill in your values
npm install
npm run dev             # nodemon, or `npm start` for plain node
```

Backend runs on `http://localhost:5000` by default.

### Frontend

```bash
cd frontend
cp .env.example .env   # fill in your values
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` by default.

## Environment Variables

### backend/.env
| Variable | Description |
|---|---|
| `PORT` | Backend server port (default 5000) |
| `CLIENT_URL` | Frontend origin, used for CORS and Socket.io |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |
| `OPENAI_API_KEY` | OpenAI API key for compatibility scoring |
| `OPENAI_MODEL` | Model name (e.g. `gpt-4o-mini`) |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | SMTP credentials for Nodemailer |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary credentials for listing photo uploads |

### frontend/.env
| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend REST base URL (e.g. `http://localhost:5000/api`) |
| `VITE_SOCKET_URL` | Backend Socket.io URL (e.g. `http://localhost:5000`) |

## API List

All routes are prefixed with `/api`. See `API_DOCUMENTATION.md` for full request/response details.

| Method | Route | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| POST | `/uploads/photos` | Owner |
| POST | `/listings` | Owner |
| PUT | `/listings/:id` | Owner |
| PATCH | `/listings/:id/fill` | Owner |
| GET | `/listings/mine` | Owner |
| GET | `/listings/browse` | Tenant |
| PUT | `/tenant/profile` | Tenant |
| GET | `/tenant/profile` | Tenant |
| POST | `/interests` | Tenant |
| PATCH | `/interests/:id/respond` | Owner |
| GET | `/interests/owner` | Owner |
| GET | `/interests/tenant` | Tenant |
| GET | `/chat/:interestRequestId` | Owner/Tenant (participants only) |
| GET | `/admin/users` | Admin |
| DELETE | `/admin/users/:id` | Admin |
| GET | `/admin/listings` | Admin |
| DELETE | `/admin/listings/:id` | Admin |
| GET | `/admin/activity` | Admin |

Real-time chat events (Socket.io, JWT passed via `auth.token` on connection):
- `joinRoom` (client → server): join a room keyed by `interestRequestId`
- `sendMessage` (client → server): `{ interestRequestId, text }`
- `newMessage` (server → client): persisted message broadcast to the room
- `chatError` (server → client): error string

## Database Schema

- **User**: `name, email, passwordHash, role (owner|tenant|admin)`
- **Listing**: `ownerId, location, rent, availableFrom, roomType, furnishingStatus, photos[], status (open|filled)`
- **TenantProfile**: `userId, preferredLocation, budgetMin, budgetMax, moveInDate`
- **Compatibility**: `tenantId, listingId, score, explanation, source (llm|fallback)` — unique per `(tenantId, listingId)`
- **InterestRequest**: `tenantId, listingId, status (pending|accepted|declined)` — unique per `(tenantId, listingId)`
- **Message**: `interestRequestId, senderId, text, createdAt`

## AI Compatibility Scoring

### Prompt sent to the LLM

```
Given this room listing:

{listing}

and this tenant profile:

{tenant}

Return ONLY JSON in exactly this shape, with no extra text, no markdown fences:
{"score": number, "explanation": "..."}

The score must be an integer between 0 and 100. The explanation should be concise (max 2 sentences).
```

### Example Input

```json
{
  "listing": {
    "location": "Koramangala, Bangalore",
    "rent": 18000,
    "availableFrom": "2026-08-01",
    "roomType": "1bhk",
    "furnishingStatus": "semi-furnished"
  },
  "tenant": {
    "preferredLocation": "Koramangala",
    "budgetMin": 15000,
    "budgetMax": 20000,
    "moveInDate": "2026-08-05"
  }
}
```

### Example Output

```json
{
  "score": 88,
  "explanation": "Rent fits comfortably within budget and the location and move-in date are a close match."
}
```

### Caching & Invalidation Rules

- A score is computed **once** per `(tenant, listing)` pair and stored in the `Compatibility` collection.
- On subsequent browses, the stored score is reused — never recomputed.
- If the LLM call fails (timeout, quota, network, malformed response), a rule-based fallback (budget match, location match, move-in proximity) computes and stores the score instead, tagged `source: "fallback"`. The app never crashes on LLM failure.
- If a tenant updates their profile, or an owner updates listing details that affect compatibility (location, rent, availability, room type, furnishing), the relevant cached `Compatibility` records are deleted, and a fresh score is computed once on the next browse/interest action.

## Running Locally (quick check)

1. Start MongoDB.
2. Start the backend (`npm run dev` in `backend/`).
3. Start the frontend (`npm run dev` in `frontend/`).
4. Register as an Owner, create a listing.
5. Register as a Tenant, fill in your profile, browse listings, express interest.
6. Register as an Admin to view/manage users and listings.
7. As the Owner, accept the interest request to unlock chat.
