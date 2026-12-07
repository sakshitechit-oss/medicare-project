# MediCare - Healthcare Management System

MediCare is a full-stack healthcare management system designed to simplify healthcare services for patients, doctors, pharmacists, and administrators.

## Features

- Patient Registration and Login
- Role-Based Authentication
- Doctor Search
- Appointment Booking
- Double Booking Prevention
- Medicine Management
- Online Medicine Orders
- Pharmacy Stock Management
- Lab Test Booking
- Doctor Prescription Management
- Patient Prescription History
- Admin Dashboard
- Doctor Dashboard
- Pharmacist Dashboard
- Patient Dashboard

## Technologies Used

**Frontend:** React.js, Vite, CSS

**Backend:** Node.js, Express.js

**Database:** MySQL

**Authentication:** JWT, bcrypt

## Project Structure

```text
medicare-project/
├── backend/
│   ├── routes/
│   ├── server.js
│   └── db.js
└── frontend/
    └── src/
```

## Installation and Setup

### 1. Clone Repository

```bash
git clone https://github.com/sakshitechit-oss/medicare-project.git
cd medicare-project
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file and configure your database credentials and JWT secret.

Start backend:

```bash
node server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL shown by Vite in your browser.

## Author

**Sakshi Tech**

GitHub: https://github.com/sakshitechit-oss
