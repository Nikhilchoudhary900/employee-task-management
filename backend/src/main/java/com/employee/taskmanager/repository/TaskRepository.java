package com.employee.taskmanager.repository;

import com.employee.taskmanager.entity.Task;
import com.employee.taskmanager.entity.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    boolean existsByEmployeeId(Long employeeId);
    List<Task> findByEmployeeId(Long employeeId);
    List<Task> findByStatus(TaskStatus status);
    List<Task> findByEmployeeIdAndStatus(Long employeeId, TaskStatus status);
}
