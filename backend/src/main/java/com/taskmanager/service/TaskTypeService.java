package com.taskmanager.service;

import com.taskmanager.dto.TaskTypeDTO;
import com.taskmanager.entity.TaskType;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.TaskTypeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class TaskTypeService {

    private final TaskTypeRepository taskTypeRepository;

    public TaskTypeService(TaskTypeRepository taskTypeRepository) {
        this.taskTypeRepository = taskTypeRepository;
    }

    public TaskTypeDTO create(TaskTypeDTO dto) {
        TaskType taskType = new TaskType();
        taskType.setName(dto.getName());
        taskType.setDescription(dto.getDescription());
        taskType.setColor(dto.getColor());
        taskType.setActive(true);

        taskType = taskTypeRepository.save(taskType);
        return mapToDto(taskType);
    }

    public TaskTypeDTO update(Long id, TaskTypeDTO dto) {
        TaskType taskType = taskTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tipo de tarea no encontrado"));

        taskType.setName(dto.getName());
        taskType.setDescription(dto.getDescription());
        taskType.setColor(dto.getColor());
        if (dto.getActive() != null) {
            taskType.setActive(dto.getActive());
        }

        taskType = taskTypeRepository.save(taskType);
        return mapToDto(taskType);
    }

    public void deactivate(Long id) {
        TaskType taskType = taskTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tipo de tarea no encontrado"));
        taskType.setActive(false);
        taskTypeRepository.save(taskType);
    }

    @Transactional(readOnly = true)
    public TaskTypeDTO findById(Long id) {
        TaskType taskType = taskTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tipo de tarea no encontrado"));
        return mapToDto(taskType);
    }

    @Transactional(readOnly = true)
    public List<TaskTypeDTO> findAllActive() {
        return taskTypeRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TaskTypeDTO> findAll() {
        return taskTypeRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private TaskTypeDTO mapToDto(TaskType taskType) {
        TaskTypeDTO dto = new TaskTypeDTO();
        dto.setId(taskType.getId());
        dto.setName(taskType.getName());
        dto.setDescription(taskType.getDescription());
        dto.setColor(taskType.getColor());
        dto.setActive(taskType.getActive());
        return dto;
    }
}
