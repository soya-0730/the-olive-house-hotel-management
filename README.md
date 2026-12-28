# The Olive House – Hotel Management System

A full-stack hotel management application built using React.js, Node.js, Express.js and MongoDB.

## Features

- Dashboard with room and booking summary cards
- Create and view hotel rooms
- Create bookings with guest details
- Check room availability for overlapping date ranges on the server
- View bookings and cancel a booking
- Store rooms, customers and bookings in MongoDB

## Project Scope

The Olive House is a hotel management application built as a full-stack development project.

It allows users to manage hotel rooms, maintain customer records, create and cancel bookings, and check room availability.

This version focuses on the core booking and management features. Admin authentication, online payments, invoicing and additional security features can be added in future updates.

## Requirements

- Node.js 20 or newer (npm is included with Node.js)
- MongoDB running locally, or a MongoDB Atlas connection string

## 1. Configure MongoDB

Open `backend/.env.example`, copy it to a new file named `backend/.env`, then set `MONGO_URI`.

For a local MongoDB installation, the default value is:

```env
MONGO_URI=mongodb://127.0.0.1:27017/hotel_management
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

For MongoDB Atlas, replace the value of `MONGO_URI` with your database connection string. Keep `.env` private and never upload it to GitHub.

## 2. Install dependencies

Open a terminal in the project root (`hotel-management-website`) and run:

```bash
npm run install:all
```

Or install separately:

```bash
cd backend
npm install
cd ../frontend
npm install
```

## 3. Start the backend

Open a terminal in the project root:

```bash
npm run dev:backend
```

The API runs at `http://localhost:5000`. You can check it at `http://localhost:5000/api/health`.

## 4. Start the frontend

Open a second terminal in the project root:

```bash
npm run dev:frontend
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## API routes

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check server status |
| GET | `/api/rooms` | List rooms |
| POST | `/api/rooms` | Add a room |
| GET | `/api/bookings` | List bookings |
| POST | `/api/bookings` | Create a booking after checking date overlap |
| PATCH | `/api/bookings/:id/cancel` | Cancel a booking |
| GET | `/api/customers` | List customers |

## Project structure

```text
hotel-management-website/
├── backend/
│   ├── src/
│   │   ├── middleware/errorHandler.js
│   │   ├── models/Booking.js
│   │   ├── models/Customer.js
│   │   ├── models/Room.js
│   │   ├── routes/bookings.js
│   │   ├── routes/customers.js
│   │   ├── routes/rooms.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/App.jsx
│   ├── src/api.js
│   ├── src/main.jsx
│   ├── src/styles.css
│   ├── index.html
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

## Suggested learning order

1. Run the backend and test the health endpoint.
2. Learn the Mongoose models and Express routes.
3. Run the React frontend and inspect the dashboard.
4. Add a room and create a booking.
5. Trace the booking request from React to Express to MongoDB.
