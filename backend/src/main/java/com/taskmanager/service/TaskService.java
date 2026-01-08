package com.taskmanager.service;

import com.taskmanager.dto.TaskDTO;
import com.taskmanager.entity.*;
import com.taskmanager.exception.BusinessException;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final ProjectRepository projectRepository;
    private final TaskTypeRepository taskTypeRepository;

    @Value("${app.task.edit-days-limit:7}")
    private int editDaysLimit;

    public TaskService(TaskRepository taskRepository,
                       UserRepository userRepository,
                       ClientRepository clientRepository,
                       ProjectRepository projectRepository,
                       TaskTypeRepository taskTypeRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.clientRepository = clientRepository;
        this.projectRepository = projectRepository;
        this.taskTypeRepository = taskTypeRepository;
    }

    public TaskDTO create(TaskDTO dto) {
        validateTaskDate(dto.getDate(), null);
        validateProjectBelongsToClient(dto.getProjectId(), dto.getClientId());

        Task task = new Task();
        mapDtoToEntity(dto, task);
        task = taskRepository.save(task);
        return mapEntityToDto(task);
    }

    public TaskDTO update(Long id, TaskDTO dto) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tarea no encontrada"));

        validateTaskDate(dto.getDate(), task.getDate());
        validateProjectBelongsToClient(dto.getProjectId(), dto.getClientId());

        mapDtoToEntity(dto, task);
        task = taskRepository.save(task);
        return mapEntityToDto(task);
    }

    public void delete(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tarea no encontrada"));

        validateEditableDate(task.getDate());
        taskRepository.delete(task);
    }

    @Transactional(readOnly = true)
    public TaskDTO findById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tarea no encontrada"));
        return mapEntityToDto(task);
    }

    @Transactional(readOnly = true)
    public List<TaskDTO> findByUserAndDateRange(Long userId, LocalDate startDate, LocalDate endDate) {
        return taskRepository.findByUserIdAndDateBetweenOrderByDateAscCreatedAtAsc(userId, startDate, endDate)
                .stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TaskDTO> findByUserAndDate(Long userId, LocalDate date) {
        return taskRepository.findByUserIdAndDateOrderByCreatedAtAsc(userId, date)
                .stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }

    // Validaciones
    private void validateTaskDate(LocalDate newDate, LocalDate originalDate) {
        if (newDate == null) {
            throw new BusinessException("La fecha es requerida");
        }

        // Si es una nueva tarea o la fecha cambió, validar que sea editable
        if (originalDate == null || !newDate.equals(originalDate)) {
            validateEditableDate(newDate);
        }
    }

    private void validateEditableDate(LocalDate date) {
        LocalDate limitDate = LocalDate.now().minusDays(editDaysLimit);
        if (date.isBefore(limitDate)) {
            throw new BusinessException(
                    String.format("No se pueden editar tareas con más de %d días de antigüedad", editDaysLimit));
        }
    }

    private void validateProjectBelongsToClient(Long projectId, Long clientId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Proyecto no encontrado"));

        if (!project.getClient().getId().equals(clientId)) {
            throw new BusinessException("El proyecto no pertenece al cliente seleccionado");
        }
    }

    // Mappers
    private void mapDtoToEntity(TaskDTO dto, Task task) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));
        Client client = clientRepository.findById(dto.getClientId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado"));
        Project project = projectRepository.findById(dto.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Proyecto no encontrado"));
        TaskType taskType = taskTypeRepository.findById(dto.getTaskTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Tipo de tarea no encontrado"));

        task.setUser(user);
        task.setClient(client);
        task.setProject(project);
        task.setTaskType(taskType);
        task.setDate(dto.getDate());
        task.setHours(dto.getHours());
        task.setDescription(dto.getDescription());
        task.setStatus(dto.getStatus());
    }

    private TaskDTO mapEntityToDto(Task task) {
        TaskDTO dto = new TaskDTO();
        dto.setId(task.getId());
        dto.setUserId(task.getUser().getId());
        dto.setUserName(task.getUser().getFullName());
        dto.setClientId(task.getClient().getId());
        dto.setClientName(task.getClient().getName());
        dto.setProjectId(task.getProject().getId());
        dto.setProjectName(task.getProject().getName());
        dto.setTaskTypeId(task.getTaskType().getId());
        dto.setTaskTypeName(task.getTaskType().getName());
        dto.setTaskTypeColor(task.getTaskType().getColor());
        dto.setDate(task.getDate());
        dto.setHours(task.getHours());
        dto.setDescription(task.getDescription());
        dto.setStatus(task.getStatus());
        return dto;
    }
}
