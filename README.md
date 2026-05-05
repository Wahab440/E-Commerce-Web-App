# Ecommerce App

A full-stack Amazon-style ecommerce application built with React, Vite, Express, MongoDB, JWT, bcryptjs, Axios, React Router, Context API, and Tailwind CSS.

## Atlas Setup

### 1) Configure backend environment

Edit `backend/.env` and set `MONGO_URI` to your MongoDB Atlas connection string.

Example Atlas URI:

```bash
mongodb+srv://<username>:<password>@<cluster-name>.mongodb.net/ecommerce?retryWrites=true&w=majority&appName=<app-name>
```

### 2) Create the Atlas database connection

If you want to use MongoDB Atlas:

1. Create a free Atlas account at https://www.mongodb.com/atlas.
2. Create a cluster.
3. Create a database user with read/write access.
4. Add your current IP address under Network Access.
5. Click Connect -> Drivers and copy the connection string.
6. Replace `<username>`, `<password>`, and `<cluster-name>` in `backend/.env`.

### 3) Install and seed

```bash
cd backend
npm install
npm run seed
```

The seed script creates sample products and a demo admin user:

- Email: `admin@example.com`
- Password: `admin123`

### 4) Start the servers

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Notes

- The app is configured for MongoDB Atlas only; no local MongoDB setup is required.
- Frontend API base URL comes from `frontend/.env` via `VITE_API_URL`.
- The UI uses a glassmorphism-style shell, richer cards, and reusable spinner overlays for loading states.
- React Router future flags are enabled in `frontend/src/main.jsx` to reduce upgrade warnings.
