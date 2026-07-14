# System Design

## Architecture Overview

The system is a standard three-tier web application: a React SPA (Vite,
React Router) communicates with an Express REST API over HTTP, and with a
Socket.io server over WebSocket for real-time chat. MongoDB (via Mongoose)
is the single data store. The backend is organized by responsibility —
`routes` → `controllers` → `models`, with cross-cutting concerns
(compatibility scoring, email, sockets) isolated in a `services` layer.

Authentication uses stateless JWTs signed with a server secret. Every
protected route runs through an `auth` middleware (verifies the token) and,
where needed, a `roleCheck` middleware (restricts to owner/tenant/admin).
Socket.io connections authenticate the same JWT during the handshake, so the
chat channel has the same trust boundary as the REST API.

## Compatibility Scoring

This is the core AI feature and the part most sensitive to correctness. The
requirement is strict: **compute once, store, never recompute on every
request.** This is implemented via a dedicated `Compatibility` collection
with a unique compound index on `(tenantId, listingId)`.

Flow, on tenant browse or interest submission:
1. Look up `Compatibility` for the `(tenantId, listingId)` pair.
2. If found, reuse the stored `score`/`explanation` — no LLM or computation
   is triggered.
3. If not found, call the LLM once with the listing and tenant profile,
   parse and validate the JSON response, and persist the result with
   `source: "llm"`.
4. If the LLM call fails for any reason, or returns malformed JSON, a
   rule-based scorer computes a comparable `{score, explanation}` and it is
   persisted with `source: "fallback"` instead. The tenant-facing behavior
   is identical either way — the UI does not need to know which path
   produced the number.

Browsing results are sorted descending by the (cached or freshly computed)
score before being returned, satisfying the "listings ranked by
compatibility" requirement without re-ranking work happening on every page
load once scores are cached.

**Invalidation** is deliberately narrow: only fields that can change the
score trigger recomputation.
- Tenant profile update → if `preferredLocation`, `budgetMin`, `budgetMax`,
  or `moveInDate` actually changed, all `Compatibility` records for that
  tenant are deleted.
- Listing update → if `location`, `rent`, `availableFrom`, `roomType`, or
  `furnishingStatus` changed, all `Compatibility` records for that listing
  are deleted.

Deletion (rather than an in-place "stale" flag) keeps the read path simple:
"does a record exist" is the only check needed before deciding whether to
call the LLM. The next browse or interest action regenerates the score
exactly once, lazily, only for the pairs actually requested — avoiding a
burst of LLM calls across every tenant/listing combination whenever one
listing or profile changes.

## Fallback Scoring Logic

The rule-based fallback weights three signals: budget match (up to 45
points, partial credit if rent is close to the tenant's range), location
match (up to 35 points, partial credit for substring matches), and move-in
date proximity (up to 20 points, tiered by day difference). This keeps the
platform fully functional — search, ranking, and interest flows all continue
to work — even with no LLM access at all.

## Chat

Chat access is gated strictly on `InterestRequest.status === "accepted"`;
this is enforced in three places for defense in depth: the REST history
endpoint, the Socket.io `joinRoom` handler, and the `sendMessage` handler.
Every message is written to MongoDB *before* being broadcast to the room, so
there is no window where a message exists only in memory — a page refresh
or reconnect always sees full history via the REST endpoint plus any new
messages via the socket subscription.

## Notifications

Email is fire-and-forget: `emailService.js` wraps `nodemailer.sendMail` in a
try/catch that only logs on failure, so a broken SMTP configuration never
breaks the request/response cycle for interest creation or accept/decline
actions. Two triggers exist, matching the spec exactly: the owner is
notified when a tenant with a compatibility score over 80 expresses
interest, and the tenant is notified when the owner accepts or declines.

## Data Model Rationale

Six collections map directly to the six real-world entities in the spec:
`User`, `Listing`, `TenantProfile`, `Compatibility`, `InterestRequest`,
`Message`. Two unique compound indexes — `(tenantId, listingId)` on both
`Compatibility` and `InterestRequest` — encode "at most one of these per
pair" directly in the database rather than in application logic, which is
what keeps the caching and duplicate-interest-prevention correct even under
concurrent requests.

## Admin

The admin surface is intentionally thin: list/delete users, list/delete
listings, and a single activity endpoint returning aggregate counts (users,
listings, open listings, interest requests, messages). No separate
analytics pipeline or logging system was introduced, per the assignment's
explicit exclusions.
