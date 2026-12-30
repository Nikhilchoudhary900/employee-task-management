# Backend – Employee Task Management System

Spring Boot REST API for the Employee Task Management System.

## Technologies
- Java 17+
- Spring Boot
- Spring Security and JWT Authentication
- Spring Data JPA / Hibernate
- PostgreSQL
- Maven

## Prerequisites
- Java 17 or higher
- Maven 3.9+
- PostgreSQL

## Database Configuration

Open:

`src/main/resources/application.properties`

Configure your PostgreSQL database URL, username, and password.

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/employee_task_management
spring.datasource.username=YOUR_DATABASE_USERNAME
spring.datasource.password=YOUR_DATABASE_PASSWORD
```

Keep your actual database password and JWT secret private. Do not commit them to GitHub.

## Run the Backend

Open a terminal in the `backend` directory.

```bash
mvn spring-boot:run
```

The backend starts at:

`http://localhost:8080`

## Main API Endpoints

### Authentication
- POST `/api/auth/register`
- POST `/api/auth/login`

### Employees
- GET `/api/employees`
- GET `/api/employees/{id}`
- POST `/api/employees`
- PUT `/api/employees/{id}`
- DELETE `/api/employees/{id}`

### Tasks
- GET `/api/tasks`
- GET `/api/tasks/{id}`
- POST `/api/tasks`
- PUT `/api/tasks/{id}`
- PATCH `/api/tasks/{id}/status`
- DELETE `/api/tasks/{id}`

### Dashboard
- GET `/api/dashboard`

Protected endpoints require a valid JWT Bearer token.

## Testing

Use Postman to test the REST API endpoints. See the `postman` directory in the project root for testing instructions.