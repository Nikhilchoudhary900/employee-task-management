package com.employee.taskmanager.dto;

import com.employee.taskmanager.entity.TaskStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record TaskResponse(Long id, String title, String description, TaskStatus status,
                           Long employeeId, String employeeName, LocalDate dueDate, LocalDateTime createdAt) {}
