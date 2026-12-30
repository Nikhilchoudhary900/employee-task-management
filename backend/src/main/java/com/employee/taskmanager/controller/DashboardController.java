package com.employee.taskmanager.controller;

import com.employee.taskmanager.entity.TaskStatus;
import com.employee.taskmanager.repository.EmployeeRepository;
import com.employee.taskmanager.service.TaskService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {
    private final EmployeeRepository employees;
    private final TaskService tasks;
    public DashboardController(EmployeeRepository employees, TaskService tasks) { this.employees = employees; this.tasks = tasks; }
    @GetMapping public Map<String, Long> summary() {
        return Map.of("totalEmployees", employees.count(), "totalTasks", tasks.countAll(),
            "pendingTasks", tasks.countByStatus(TaskStatus.PENDING),
            "completedTasks", tasks.countByStatus(TaskStatus.COMPLETED));
    }
}
