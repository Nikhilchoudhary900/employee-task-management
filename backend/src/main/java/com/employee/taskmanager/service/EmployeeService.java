package com.employee.taskmanager.service;

import com.employee.taskmanager.dto.*;
import com.employee.taskmanager.entity.Employee;
import com.employee.taskmanager.exception.ResourceNotFoundException;
import com.employee.taskmanager.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional
public class EmployeeService {
    private final EmployeeRepository employees;
    private final TaskRepository tasks;
    public EmployeeService(EmployeeRepository employees, TaskRepository tasks) {
        this.employees = employees; this.tasks = tasks;
    }
    private Employee getEntity(Long id) {
        return employees.findById(id).orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + id));
    }
    private EmployeeResponse toResponse(Employee e) {
        return new EmployeeResponse(e.getId(), e.getName(), e.getEmail(), e.getDepartment(), e.getCreatedAt());
    }
    public List<EmployeeResponse> getAll(String search) {
        List<Employee> list = (search == null || search.isBlank()) ? employees.findAll()
            : employees.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search);
        return list.stream().map(this::toResponse).toList();
    }
    public EmployeeResponse getById(Long id) { return toResponse(getEntity(id)); }
    public EmployeeResponse create(EmployeeRequest request) {
        if (employees.existsByEmail(request.email())) throw new IllegalArgumentException("Email is already in use.");
        Employee e = new Employee(); e.setName(request.name()); e.setEmail(request.email()); e.setDepartment(request.department());
        return toResponse(employees.save(e));
    }
    public EmployeeResponse update(Long id, EmployeeRequest request) {
        Employee e = getEntity(id);
        if (!e.getEmail().equalsIgnoreCase(request.email()) && employees.existsByEmail(request.email()))
            throw new IllegalArgumentException("Email is already in use.");
        e.setName(request.name()); e.setEmail(request.email()); e.setDepartment(request.department());
        return toResponse(employees.save(e));
    }
    public void delete(Long id) {
        Employee e = getEntity(id);
        if (tasks.existsByEmployeeId(id)) throw new IllegalArgumentException("Cannot delete an employee with assigned tasks. Reassign or delete their tasks first.");
        employees.delete(e);
    }
}
