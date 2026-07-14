# Rent & Flatmate Finder

A full-stack web application that helps owners find tenants and helps tenants find suitable flats using AI-based compatibility scoring.

## Live Links

- **Frontend:** https://rent-flatmate-finder-gilt.vercel.app
- **Backend API:** https://rent-flatmate-backend-20qs.onrender.com
- **GitHub Repository:** https://github.com/AJINKYA-aj/Rent-flatmate-finder

---

## Tech Stack

### Frontend
- React
- Vite
- React Router

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas

### Other Technologies
- JWT Authentication
- Socket.io
- Nodemailer
- OpenAI API (with Rule-Based Fallback)
- Cloudinary

---

## Project Structure

```text
rent-flatmate-finder/
│
├── backend/
└── frontend/
```

---

## How to Run the Project

### Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Runs on:

```
http://localhost:5000
```

---

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Runs on:

```
http://localhost:5173
```

---

## Environment Variables

### Backend

```
PORT
CLIENT_URL
MONGO_URI
JWT_SECRET
JWT_EXPIRES_IN
OPENAI_API_KEY
OPENAI_MODEL
SMTP_HOST
SMTP_PORT
SMTP_USER
SMTP_PASS
SMTP_FROM
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
```

### Frontend

```
VITE_API_URL
VITE_SOCKET_URL
```

---

## Features

- User Registration & Login
- JWT Authentication
- Owner Dashboard
- Tenant Profile
- Flat Listing
- AI Compatibility Score
- Rule-Based Fallback
- Interest Requests
- Real-time Chat
- Email Notifications
- Admin Dashboard
- Image Upload using Cloudinary

---

## API Documentation

Complete API documentation is available in:

```
API_DOCUMENTATION.md
```

---

## System Design

Complete system architecture is available in:

```
SYSTEM_DESIGN.md
```

---

## AI Compatibility

The application uses the OpenAI API to calculate compatibility between a tenant and a flat.

If the AI service is unavailable, the application automatically switches to a rule-based compatibility system, so the app continues to work without interruption.

---

## Database Collections

- Users
- Listings
- Tenant Profiles
- Compatibility
- Interest Requests
- Messages

---

## Demo

### Frontend

https://rent-flatmate-finder-gilt.vercel.app

### Backend

https://rent-flatmate-backend-20qs.onrender.com

### GitHub

https://github.com/AJINKYA-aj/Rent-flatmate-finder

> Note:
> The backend is deployed on Render's free plan. If the server has been inactive, the first request may take 30–60 seconds while it wakes up.

---

## Author

**Ajinkya Tompe**