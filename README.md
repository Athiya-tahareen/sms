# Student Management System (SMS)

**A Web-Based Platform for Student Information, Attendance Management, and Academic Performance Analysis**

## 1. Project Overview

The **Student Management System (SMS)** is a full-stack web application designed to streamline academic administration and improve the management of student-related information.

The platform provides dedicated interfaces for students and staff, enabling efficient student record management, attendance tracking, examination mark entry, and academic performance monitoring.

The system aims to reduce manual administrative tasks, improve data accessibility, and provide meaningful insights into students' academic progress through visual analytics.

## 2. Key Features

### Student Portal
- Secure student authentication.
- Access to personal and academic information.
- Attendance records and percentage tracking.
- Examination marks and result viewing.
- Centralized student dashboard.

### Staff Portal
- Secure staff authentication.
- Student registration and record management.
- Attendance marking and management.
- Examination marks entry and updates.
- Access to student academic information.

### Academic Analytics
- Automated attendance percentage calculation.
- Student marks and result analysis.
- Graphical representation of academic performance.
- Visual attendance and marks monitoring.

### System Security
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Secure communication between frontend and backend APIs.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, TypeScript |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Authentication | JSON Web Token (JWT) |
| Password Security | bcrypt |
| Development Environment | Visual Studio Code |
| Database Tool | MySQL Workbench |

## 4. System Architecture

The application follows a three-tier architecture:

1. **Presentation Layer:** React and TypeScript provide the user interface.
2. **Application Layer:** Node.js and Express.js handle business logic and API requests.
3. **Database Layer:** MySQL stores student, attendance, marks, and user information.

## 5. Project Structure

```text
Student-Management-System/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env
│
├── backend/
│   ├── src/
│   ├── package.json
│   └── .env
│
├── database/
│   └── schema.sql
│
└── README.md
```

## 6. Installation and Configuration

### Prerequisites

- Node.js and npm
- MySQL Server
- MySQL Workbench
- Visual Studio Code
- Git

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Student-Management-System
```

### Step 2: Configure the Database

1. Open MySQL Workbench.
2. Execute the `database/schema.sql` file.
3. Verify successful database and table creation.

### Step 3: Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_management
JWT_SECRET=your_secure_secret_key
JWT_EXPIRES_IN=1d
```

Start the backend server:

```bash
npm run dev
```

### Step 4: Configure the Frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

### Step 5: Access the Application

```text
http://localhost:5173
```

## 7. Project Objectives

- Digitize student information management.
- Simplify attendance recording and monitoring.
- Improve examination result management.
- Enable academic performance analysis.
- Provide a centralized platform for students and staff.
- Reduce manual administrative workload.

## 8. Future Scope

- Online leave request and approval management.
- College events and announcements.
- Advanced academic performance analytics.
- Automated notifications and reminders.
- Enhanced reporting and data visualization.
- Cloud-based deployment and accessibility.

## 9. Developer Information

**Athiya Tahareen M**  
Computer Science and Engineering Student

**Areas of Interest:** Full-Stack Development | Data Analytics | Web Application Development

## 10. License

This project is developed for academic and educational purposes.

---

*Student Management System — Transforming Academic Administration Through Technology.*
