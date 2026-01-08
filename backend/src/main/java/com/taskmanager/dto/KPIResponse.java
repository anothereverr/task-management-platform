package com.taskmanager.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class KPIResponse {

    private Long userId;
    private String userName;
    private int year;
    private int month;

    // Totales
    private BigDecimal totalHours;
    private BigDecimal plannedHours;
    private BigDecimal completedHours;

    // Por tipo de tarea
    private List<HoursByCategory> hoursByTaskType;

    // Por cliente
    private List<HoursByCategory> hoursByClient;

    // Por proyecto
    private List<HoursByCategory> hoursByProject;

    // Porcentajes
    private BigDecimal meetingsPercentage;
    private BigDecimal developmentPercentage;

    // Cumplimiento de planificación
    private PlanningCompliance planningCompliance;

    // Inner classes
    public static class HoursByCategory {
        private Long id;
        private String name;
        private BigDecimal hours;
        private BigDecimal percentage;

        public HoursByCategory() {}

        public HoursByCategory(Long id, String name, BigDecimal hours) {
            this.id = id;
            this.name = name;
            this.hours = hours;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public BigDecimal getHours() { return hours; }
        public void setHours(BigDecimal hours) { this.hours = hours; }

        public BigDecimal getPercentage() { return percentage; }
        public void setPercentage(BigDecimal percentage) { this.percentage = percentage; }
    }

    public static class PlanningCompliance {
        private BigDecimal plannedHours;
        private BigDecimal executedHours;
        private BigDecimal hoursCompliancePercentage;
        private int plannedTasksCount;
        private int executedTasksCount;
        private BigDecimal tasksCompliancePercentage;

        public BigDecimal getPlannedHours() { return plannedHours; }
        public void setPlannedHours(BigDecimal plannedHours) { this.plannedHours = plannedHours; }

        public BigDecimal getExecutedHours() { return executedHours; }
        public void setExecutedHours(BigDecimal executedHours) { this.executedHours = executedHours; }

        public BigDecimal getHoursCompliancePercentage() { return hoursCompliancePercentage; }
        public void setHoursCompliancePercentage(BigDecimal hoursCompliancePercentage) {
            this.hoursCompliancePercentage = hoursCompliancePercentage;
        }

        public int getPlannedTasksCount() { return plannedTasksCount; }
        public void setPlannedTasksCount(int plannedTasksCount) { this.plannedTasksCount = plannedTasksCount; }

        public int getExecutedTasksCount() { return executedTasksCount; }
        public void setExecutedTasksCount(int executedTasksCount) { this.executedTasksCount = executedTasksCount; }

        public BigDecimal getTasksCompliancePercentage() { return tasksCompliancePercentage; }
        public void setTasksCompliancePercentage(BigDecimal tasksCompliancePercentage) {
            this.tasksCompliancePercentage = tasksCompliancePercentage;
        }
    }

    // Getters and Setters
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public int getYear() { return year; }
    public void setYear(int year) { this.year = year; }

    public int getMonth() { return month; }
    public void setMonth(int month) { this.month = month; }

    public BigDecimal getTotalHours() { return totalHours; }
    public void setTotalHours(BigDecimal totalHours) { this.totalHours = totalHours; }

    public BigDecimal getPlannedHours() { return plannedHours; }
    public void setPlannedHours(BigDecimal plannedHours) { this.plannedHours = plannedHours; }

    public BigDecimal getCompletedHours() { return completedHours; }
    public void setCompletedHours(BigDecimal completedHours) { this.completedHours = completedHours; }

    public List<HoursByCategory> getHoursByTaskType() { return hoursByTaskType; }
    public void setHoursByTaskType(List<HoursByCategory> hoursByTaskType) { this.hoursByTaskType = hoursByTaskType; }

    public List<HoursByCategory> getHoursByClient() { return hoursByClient; }
    public void setHoursByClient(List<HoursByCategory> hoursByClient) { this.hoursByClient = hoursByClient; }

    public List<HoursByCategory> getHoursByProject() { return hoursByProject; }
    public void setHoursByProject(List<HoursByCategory> hoursByProject) { this.hoursByProject = hoursByProject; }

    public BigDecimal getMeetingsPercentage() { return meetingsPercentage; }
    public void setMeetingsPercentage(BigDecimal meetingsPercentage) { this.meetingsPercentage = meetingsPercentage; }

    public BigDecimal getDevelopmentPercentage() { return developmentPercentage; }
    public void setDevelopmentPercentage(BigDecimal developmentPercentage) { this.developmentPercentage = developmentPercentage; }

    public PlanningCompliance getPlanningCompliance() { return planningCompliance; }
    public void setPlanningCompliance(PlanningCompliance planningCompliance) { this.planningCompliance = planningCompliance; }
}
