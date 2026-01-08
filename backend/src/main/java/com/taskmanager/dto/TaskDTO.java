package com.taskmanager.dto;

import com.taskmanager.entity.Task.TaskStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class TaskDTO {

    private Long id;

    @NotNull(message = "El usuario es requerido")
    private Long userId;

    @NotNull(message = "El cliente es requerido")
    private Long clientId;

    @NotNull(message = "El proyecto es requerido")
    private Long projectId;

    @NotNull(message = "El tipo de tarea es requerido")
    private Long taskTypeId;

    @NotNull(message = "La fecha es requerida")
    private LocalDate date;

    @NotNull(message = "Las horas son requeridas")
    @DecimalMin(value = "0.25", message = "Mínimo 0.25 horas")
    @DecimalMax(value = "24", message = "Máximo 24 horas")
    private BigDecimal hours;

    @Size(max = 2000, message = "La descripción no puede exceder 2000 caracteres")
    private String description;

    @NotNull(message = "El estado es requerido")
    private TaskStatus status;

    // Campos de solo lectura para respuestas
    private String userName;
    private String clientName;
    private String projectName;
    private String taskTypeName;
    private String taskTypeColor;

    // Constructors
    public TaskDTO() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getClientId() { return clientId; }
    public void setClientId(Long clientId) { this.clientId = clientId; }

    public Long getProjectId() { return projectId; }
    public void setProjectId(Long projectId) { this.projectId = projectId; }

    public Long getTaskTypeId() { return taskTypeId; }
    public void setTaskTypeId(Long taskTypeId) { this.taskTypeId = taskTypeId; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public BigDecimal getHours() { return hours; }
    public void setHours(BigDecimal hours) { this.hours = hours; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getClientName() { return clientName; }
    public void setClientName(String clientName) { this.clientName = clientName; }

    public String getProjectName() { return projectName; }
    public void setProjectName(String projectName) { this.projectName = projectName; }

    public String getTaskTypeName() { return taskTypeName; }
    public void setTaskTypeName(String taskTypeName) { this.taskTypeName = taskTypeName; }

    public String getTaskTypeColor() { return taskTypeColor; }
    public void setTaskTypeColor(String taskTypeColor) { this.taskTypeColor = taskTypeColor; }
}
