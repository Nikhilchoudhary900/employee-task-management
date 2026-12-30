# Employee Task Management System

A full-stack Employee Task Management System built using React, Java 17, Spring Boot, Spring Security, JWT Authentication, and PostgreSQL.

## Features

- Secure user registration and login using JWT authentication.
- BCrypt password encryption.
- Dashboard statistics: total employees, total tasks, pending tasks, and completed tasks.
- Employee management: create, view, update, delete, and search by name or email.
- Task management: create, assign, view, update, delete, and change task status.
- Filter tasks by employee and status.
- Form validation and centralized exception handling.
- Protection against deleting employees who have assigned tasks.

## Technology Stack

**Frontend**
- React
- Vite
- React Router
- Axios
- CSS

**Backend**
- Java 17+
- Spring Boot
- Spring Security
- JWT
- Spring Data JPA / Hibernate
- Maven
- REST APIs

**Database and Tools**
- PostgreSQL
- Postman
- Git and GitHub
- VS Code

## Requirements

- Java 17 or newer
- Maven 3.9+
- PostgreSQL 14+
- Node.js 20+
- npm
- Postman (for API testing)

## 1. Database Setup

1. Start PostgreSQL.
2. Create a database named `employee_task_management`.
3. Open the database using pgAdmin or psql.
4. Execute the SQL statements in `database/schema.sql`.

Update the following settings in `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/employee_task_management
spring.datasource.username=YOUR_POSTGRES_USERNAME
spring.datasource.password=YOUR_POSTGRES_PASSWORD
```

Configure a secure Base64 JWT secret:

```properties
app.jwt.secret=YOUR_BASE64_SECRET
app.jwt.expiration=86400000
```

Do not commit database passwords or JWT secrets to GitHub.

## 2. Start the Backend

Open Terminal:

```bash
cd backend
mvn spring-boot:run
```

Backend URL:

http://localhost:8080

## 3. Start the Frontend

Open another Terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

http://localhost:5173

## 4. Authentication APIs

Base URL: `http://localhost:8080`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Login and receive JWT |

Protected API requests must include this header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 5. Employee APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/employees` | List employees |
| GET | `/api/employees/{id}` | Get employee details |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/{id}` | Update employee |
| DELETE | `/api/employees/{id}` | Delete employee |

Search employees:

```http
GET /api/employees?search=rahul
```

## 6. Task APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List tasks |
| GET | `/api/tasks/{id}` | Get task details |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/{id}` | Update task |
| PATCH | `/api/tasks/{id}/status` | Update task status |
| DELETE | `/api/tasks/{id}` | Delete task |

Filter tasks:

```http
GET /api/tasks?status=PENDING
GET /api/tasks?employeeId=1
GET /api/tasks?status=PENDING&employeeId=1
```

Task status values:

- `PENDING`
- `IN_PROGRESS`
- `COMPLETED`

## 7. Dashboard API

```http
GET /api/dashboard
```

Returns:
- Total employees
- Total tasks
- Pending tasks
- Completed tasks

## 8. Project Architecture

```text
employee-task-management/
├── backend/
│   ├── src/main/java/com/employee/taskmanager/
│   │   ├── auth/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── exception/
│   │   ├── repository/
│   │   └── service/
│   └── pom.xml
├── frontend/
│   ├── src/
│   └── package.json
├── database/
│   └── schema.sql
├── postman/
│   └── README.md
└── README.md
```

## 9. Database Relationships

- One Employee can have multiple Tasks.
- Each Task can be assigned to an Employee.
- Employee records contain name, email, department, and creation timestamp.
- Task records contain title, description, status, employee ID, due date, and creation timestamp.

## 10. Error Handling and Validation

- Bean Validation for employee and task requests.
- Centralized exception handling using `@RestControllerAdvice`.
- HTTP 400 for invalid requests.
- HTTP 404 for missing resources.
- HTTP 409 for database integrity conflicts.
- HTTP 401 for unauthenticated protected requests.

## 11. API Testing

Use Postman to test registration, login, employee management, task management, status updates, filters, and dashboard statistics.

See `postman/README.md` for quick API testing instructions.

## 12. Git and GitHub

Initialize and manage the project using Git:

```bash
git init
git add .
git commit -m "Initial Employee Task Management System"
```

Do not commit sensitive credentials, JWT secrets, or environment files.

## Author

Employee Task Management System — Full Stack Developer Technical Assignment.