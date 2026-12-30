package com.employee.taskmanager.dto;

import com.employee.taskmanager.entity.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record TaskRequest(
    @NotBlank @Size(max=200) String title,
    String description,
    TaskStatus status,
    Long employeeId,
    LocalDate dueDate
) {}
