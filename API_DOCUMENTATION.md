# API Documentation

Base URL: `{VITE_API_URL}` (default `http://localhost:5000/api`)

Authenticated routes require header: `Authorization: Bearer <token>`

---

## Auth

### POST /auth/register
Body:
```json
{ "name": "Asha Rao", "email": "asha@example.com", "password": "secret123", "role": "tenant" }
```
`role` is one of `owner`, `tenant`, `admin`.

Response `201`:
```json
{ "token": "...", "user": { "id": "...", "name": "Asha Rao", "email": "asha@example.com", "role": "tenant" } }
```

### POST /auth/login
Body: `{ "email": "...", "password": "..." }`
Response `200`: same shape as register.

---

## Uploads (Owner)

### POST /uploads/photos
Auth: Owner only. `multipart/form-data` body with one or more files under the
field name `photos` (max 10 files, 5MB each, images only). Uploads each file
to Cloudinary and returns their URLs — no image data is stored in MongoDB,
only the resulting URLs.

Response `201`:
```json
{ "urls": ["https://res.cloudinary.com/.../listings/abc123.jpg"] }
```

The frontend calls this first (if files were selected), then merges the
returned URLs with any manually typed photo URLs into a single array before
calling `POST /listings` or `PUT /listings/:id` — both upload methods write
to the same `photos` field.

## Listings (Owner)

### POST /listings
Auth: Owner only.
```json
{
  "location": "Koramangala, Bangalore",
  "rent": 18000,
  "availableFrom": "2026-08-01",
  "roomType": "1bhk",
  "furnishingStatus": "semi-furnished",
  "photos": ["https://example.com/photo1.jpg"]
}
```
Response `201`: the created listing document.

### PUT /listings/:id
Auth: Owner only, must own the listing. Body: any subset of listing fields.
Note: changing `location`, `rent`, `availableFrom`, `roomType`, or
`furnishingStatus` invalidates cached compatibility scores for this listing.

### PATCH /listings/:id/fill
Auth: Owner only, must own the listing. Marks listing `status: "filled"`
(removes it from tenant search results).

### GET /listings/mine
Auth: Owner only. Returns all listings owned by the caller.

---

## Listings (Tenant)

### GET /listings/browse
Auth: Tenant only. Query params (all optional): `location`, `budgetMin`, `budgetMax`.
Requires a tenant profile to exist first.

Response `200`: array of open listings, each with a `compatibility` object,
sorted descending by score:
```json
[
  {
    "_id": "...",
    "location": "Koramangala, Bangalore",
    "rent": 18000,
    "roomType": "1bhk",
    "furnishingStatus": "semi-furnished",
    "status": "open",
    "compatibility": { "score": 88, "explanation": "...", "source": "llm" }
  }
]
```

---

## Tenant Profile

### PUT /tenant/profile
Auth: Tenant only. Creates or updates the caller's profile.
```json
{ "preferredLocation": "Koramangala", "budgetMin": 15000, "budgetMax": 20000, "moveInDate": "2026-08-05" }
```
Note: changing any of these fields invalidates all cached compatibility
scores for this tenant.

### GET /tenant/profile
Auth: Tenant only. Returns the caller's profile, or `404` if none exists.

---

## Interest Requests

### POST /interests
Auth: Tenant only. Body: `{ "listingId": "..." }`.
Computes (or reuses) the compatibility score for this pair; if score > 80,
emails the listing owner. Response `201`: the created interest request.

### PATCH /interests/:id/respond
Auth: Owner only, must own the associated listing.
Body: `{ "decision": "accepted" }` or `{ "decision": "declined" }`.
Emails the tenant with the decision.

### GET /interests/owner
Auth: Owner only. Returns all interest requests across the owner's listings,
with tenant and listing details populated.

### GET /interests/tenant
Auth: Tenant only. Returns all interest requests the caller has sent.

---

## Chat

### GET /chat/:interestRequestId
Auth: Owner or tenant who is a participant in the request, and only once
`status === "accepted"`. Returns persisted message history, oldest first.

### Socket.io events
Connect with `io(SOCKET_URL, { auth: { token } })`.

- `socket.emit("joinRoom", interestRequestId)` — join the chat room.
- `socket.emit("sendMessage", { interestRequestId, text })` — send and persist a message.
- `socket.on("newMessage", message => ...)` — receive a persisted message.
- `socket.on("chatError", errorString => ...)` — handle authorization/validation errors.

---

## Admin

All routes below require `role: admin`.

### GET /admin/users
Returns all users (password hashes excluded).

### DELETE /admin/users/:id
Deletes a user by id.

### GET /admin/listings
Returns all listings with owner details populated.

### DELETE /admin/listings/:id
Deletes a listing by id.

### GET /admin/activity
Returns aggregate platform counts:
```json
{ "totalUsers": 42, "totalListings": 15, "openListings": 9, "totalInterestRequests": 27, "totalMessages": 130 }
```

---

## Error Format

All errors follow:
```json
{ "message": "Human-readable description" }
```
with an appropriate HTTP status code (`400` validation, `401` auth, `403`
forbidden, `404` not found, `409` conflict, `500` server error).
