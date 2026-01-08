package com.taskmanager.controller;

import com.taskmanager.dto.TaskTypeDTO;
import com.taskmanager.service.TaskTypeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/task-types")
public class TaskTypeController {

    private final TaskTypeService taskTypeService;

    public TaskTypeController(TaskTypeService taskTypeService) {
        this.taskTypeService = taskTypeService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TaskTypeDTO> create(@Valid @RequestBody TaskTypeDTO taskTypeDTO) {
        TaskTypeDTO created = taskTypeService.create(taskTypeDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TaskTypeDTO> update(@PathVariable Long id, @Valid @RequestBody TaskTypeDTO taskTypeDTO) {
        TaskTypeDTO updated = taskTypeService.update(id, taskTypeDTO);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deactivate(@PathVariable Long id) {
        taskTypeService.deactivate(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskTypeDTO> findById(@PathVariable Long id) {
        TaskTypeDTO taskType = taskTypeService.findById(id);
        return ResponseEntity.ok(taskType);
    }

    @GetMapping
    public ResponseEntity<List<TaskTypeDTO>> findAllActive() {
        List<TaskTypeDTO> taskTypes = taskTypeService.findAllActive();
        return ResponseEntity.ok(taskTypes);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<TaskTypeDTO>> findAll() {
        List<TaskTypeDTO> taskTypes = taskTypeService.findAll();
        return ResponseEntity.ok(taskTypes);
    }
}
