-- 1. Employees with their tasks (includes employees without tasks)
SELECT e.id, e.name, e.email, t.id AS task_id, t.title, t.status
FROM employees e LEFT JOIN tasks t ON t.employee_id = e.id
ORDER BY e.id;

-- 2. Employees with no tasks
SELECT e.* FROM employees e
LEFT JOIN tasks t ON t.employee_id = e.id
WHERE t.id IS NULL;

-- 3. Number of tasks assigned to each employee
SELECT e.id, e.name, COUNT(t.id) AS task_count
FROM employees e LEFT JOIN tasks t ON t.employee_id = e.id
GROUP BY e.id, e.name ORDER BY e.name;

-- 4. Employees with more than two pending tasks
SELECT e.id, e.name, COUNT(t.id) AS pending_count
FROM employees e JOIN tasks t ON t.employee_id = e.id
WHERE t.status = 'PENDING'
GROUP BY e.id, e.name
HAVING COUNT(t.id) > 2;

-- 5. Overdue tasks that are not completed
SELECT t.* FROM tasks t
WHERE t.due_date < CURRENT_DATE AND t.status <> 'COMPLETED';
