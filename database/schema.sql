CREATE DATABASE employee_task_management;

-- Connect to employee_task_management before running the remaining statements.
CREATE TABLE IF NOT EXISTS employees (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED')),
    employee_id BIGINT REFERENCES employees(id) ON DELETE RESTRICT,
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO employees (name, email, department) VALUES
('Rahul Sharma', 'rahul@example.com', 'IT'),
('Priya Singh', 'priya@example.com', 'Development'),
('Amit Verma', 'amit@example.com', 'HR')
ON CONFLICT (email) DO NOTHING;

INSERT INTO tasks (title, description, status, employee_id, due_date) VALUES
('Create login page', 'Build the React login screen', 'PENDING', 1, CURRENT_DATE + 7),
('Design database', 'Create PostgreSQL tables', 'IN_PROGRESS', 2, CURRENT_DATE + 5),
('Prepare onboarding', 'Prepare new employee documents', 'COMPLETED', 3, CURRENT_DATE - 1);
