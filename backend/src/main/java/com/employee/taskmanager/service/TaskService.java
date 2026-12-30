package com.employee.taskmanager.service;

import com.employee.taskmanager.dto.*;
import com.employee.taskmanager.entity.*;
import com.employee.taskmanager.exception.ResourceNotFoundException;
import com.employee.taskmanager.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class TaskService {
    private final TaskRepository tasks;
    private final EmployeeRepository employees;
    public TaskService(TaskRepository tasks, EmployeeRepository employees) { this.tasks = tasks; this.employees = employees; }
    private Task getEntity(Long id) {
        return tasks.findById(id).orElseThrow(() -> new ResourceNotFoundException("Task not found: " + id));
    }
    private TaskResponse toResponse(Task t) {
        return new TaskResponse(t.getId(), t.getTitle(), t.getDescription(), t.getStatus(),
            t.getEmployee() == null ? null : t.getEmployee().getId(),
            t.getEmployee() == null ? null : t.getEmployee().getName(), t.getDueDate(), t.getCreatedAt());
    }
    private void apply(Task t, TaskRequest r) {
        t.setTitle(r.title()); t.setDescription(r.description());
        t.setStatus(r.status() == null ? TaskStatus.PENDING : r.status());
        if (r.employeeId() == null) t.setEmployee(null);
        else t.setEmployee(employees.findById(r.employeeId())
            .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + r.employeeId())));
        t.setDueDate(r.dueDate());
    }
    public List<TaskResponse> getAll(Long employeeId, TaskStatus status) {
        List<Task> result;
        if (employeeId != null && status != null) result = tasks.findByEmployeeIdAndStatus(employeeId, status);
        else if (employeeId != null) result = tasks.findByEmployeeId(employeeId);
        else if (status != null) result = tasks.findByStatus(status);
        else result = tasks.findAll();
        return result.stream().map(this::toResponse).toList();
    }
    public TaskResponse getById(Long id) { return toResponse(getEntity(id)); }
    public TaskResponse create(TaskRequest request) { Task t = new Task(); apply(t, request); return toResponse(tasks.save(t)); }
    public TaskResponse update(Long id, TaskRequest request) { Task t = getEntity(id); apply(t, request); return toResponse(tasks.save(t)); }
    public TaskResponse updateStatus(Long id, TaskStatus status) {
        Task t = getEntity(id); t.setStatus(status); return toResponse(tasks.save(t));
    }
    public void delete(Long id) { tasks.delete(getEntity(id)); }
    public long countAll() { return tasks.count(); }
    public long countByStatus(TaskStatus status) { return tasks.findByStatus(status).size(); }
}
