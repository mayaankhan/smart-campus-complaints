# Smart Campus Complaint Management System

A full-stack web application that lets students report campus problems online and follow them until they are resolved.

## The problem

Campus issues such as broken classroom furniture, faulty lab equipment, power cuts or poor internet are often reported verbally or on paper. Complaints get lost, nobody knows who is handling them, and students never hear back.

This system gives every complaint a unique ID, a visible status and an assigned staff member, all in one place.

## Features

**Students**
- Register and log in
- Submit complaints by category
- Track status (Pending, In Progress, Resolved, Rejected)
- View complaint history and resolution details
- Delete a complaint while it is still pending
- Rate and comment on resolved complaints

**Staff / Admin**
- Dashboard with totals by status and category
- View and filter all complaints
- Assign complaints, update status and record resolutions
- Add staff accounts and activate or deactivate users

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, React Router, Vite, CSS |
| Backend | Node.js, Express (REST API) |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens, bcrypt |
| Security | Helmet, CORS, rate limiting, input validation |

## Running locally

### Prerequisites
- [Node.js](https://nodejs.org) 18 or later
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a MongoDB Atlas connection string
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mayaankhan/smart-campus-complaints.git
cd smart-campus-complaints
```

### 2. Set up the backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:

| Variable | Description |
|---|---|
| `PORT` | API port (keep `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | A long random string |
| `CLIENT_URL` | Frontend address (`http://localhost:5173`) |
| `ADMIN_EMAIL` | Email for the first admin account |
| `ADMIN_PASSWORD` | Password for the first admin account (change it) |

Then create the admin account and start the server:

```bash
npm run seed
npm start
```

### 3. Set up the frontend

In a second terminal, from the project root:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. Students can register from the login page; staff log in with the admin account or one created by an admin.

## Project structure

```
smart-campus-complaints/
├── client/              React frontend
│   └── src/             Pages, API helper and styles
└── server/              Express backend
    ├── routes/          Auth, complaint and admin endpoints
    ├── models.js        Database schemas
    ├── middleware.js    Authentication and role checks
    ├── seed.js          Creates the first admin
    └── server.js        Entry point
```

## Author

[mayaankhan](https://github.com/mayaankhan)
