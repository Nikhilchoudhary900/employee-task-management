# Postman quick test
Base URL: http://localhost:8080

1. POST `/api/employees` with JSON:
   `{"name":"Nikhil Sharma","email":"nikhil@example.com","department":"IT"}`
2. GET `/api/employees`
3. POST `/api/tasks` with JSON:
   `{"title":"Build dashboard","description":"Create dashboard page","status":"PENDING","employeeId":1,"dueDate":"2027-01-15"}`
4. GET `/api/tasks`
5. PATCH `/api/tasks/1/status` with JSON: `{"status":"COMPLETED"}`
6. GET `/api/dashboard`
