package com.employee.taskmanager.controller;

import com.employee.taskmanager.dto.*;
import com.employee.taskmanager.entity.TaskStatus;
import com.employee.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173")
public class TaskController {
    private final TaskService service;
    public TaskController(TaskService service) { this.service = service; }
    @GetMapping public List<TaskResponse> all(@RequestParam(required=false) Long employeeId,
        @RequestParam(required=false) TaskStatus status) { return service.getAll(employeeId, status); }
    @GetMapping("/{id}") public TaskResponse one(@PathVariable Long id) { return service.getById(id); }
    @PostMapping public ResponseEntity<TaskResponse> create(@Valid @RequestBody TaskRequest r) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(r));
    }
    @PutMapping("/{id}") public TaskResponse update(@PathVariable Long id, @Valid @RequestBody TaskRequest r) { return service.update(id, r); }
    @PatchMapping("/{id}/status") public TaskResponse status(@PathVariable Long id, @Valid @RequestBody TaskStatusRequest r) {
        return service.updateStatus(id, r.status());
    }
    @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id) { service.delete(id); return ResponseEntity.noContent().build(); }
}
