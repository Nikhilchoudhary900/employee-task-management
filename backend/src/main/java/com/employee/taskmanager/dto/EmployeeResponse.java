package com.employee.taskmanager.dto;

import java.time.LocalDateTime;

public record EmployeeResponse(Long id, String name, String email, String department, LocalDateTime createdAt) {}
