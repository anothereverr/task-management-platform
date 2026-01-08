package com.taskmanager.service;

import com.taskmanager.dto.KPIResponse;
import com.taskmanager.dto.KPIResponse.HoursByCategory;
import com.taskmanager.dto.KPIResponse.PlanningCompliance;
import com.taskmanager.entity.Task.TaskStatus;
import com.taskmanager.entity.User;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class KPIService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public KPIService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    public KPIResponse calculateMonthlyKPIs(Long userId, int year, int month) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate startDate = yearMonth.atDay(1);
        LocalDate endDate = yearMonth.atEndOfMonth();

        KPIResponse response = new KPIResponse();
        response.setUserId(userId);
        response.setUserName(user.getFullName());
        response.setYear(year);
        response.setMonth(month);

        // Total de horas
        BigDecimal totalHours = taskRepository.sumHoursByUserAndDateRange(userId, startDate, endDate);
        response.setTotalHours(totalHours);

        // Horas por estado
        Map<TaskStatus, BigDecimal> hoursByStatus = getHoursByStatus(userId, startDate, endDate);
        response.setPlannedHours(hoursByStatus.getOrDefault(TaskStatus.PLANNED, BigDecimal.ZERO));
        response.setCompletedHours(hoursByStatus.getOrDefault(TaskStatus.COMPLETED, BigDecimal.ZERO));

        // Horas por tipo de tarea
        response.setHoursByTaskType(getHoursByTaskType(userId, startDate, endDate, totalHours));

        // Horas por cliente
        response.setHoursByClient(getHoursByClient(userId, startDate, endDate, totalHours));

        // Horas por proyecto
        response.setHoursByProject(getHoursByProject(userId, startDate, endDate, totalHours));

        // Porcentajes de reuniones vs desarrollo
        calculateMeetingsVsDevelopment(response, userId, startDate, endDate, totalHours);

        // Cumplimiento de planificación
        response.setPlanningCompliance(calculatePlanningCompliance(userId, startDate, endDate));

        return response;
    }

    private Map<TaskStatus, BigDecimal> getHoursByStatus(Long userId, LocalDate startDate, LocalDate endDate) {
        return taskRepository.sumHoursByStatus(userId, startDate, endDate)
                .stream()
                .collect(Collectors.toMap(
                        row -> (TaskStatus) row[0],
                        row -> (BigDecimal) row[1]
                ));
    }

    private List<HoursByCategory> getHoursByTaskType(Long userId, LocalDate startDate,
                                                      LocalDate endDate, BigDecimal totalHours) {
        return taskRepository.sumHoursByTaskType(userId, startDate, endDate)
                .stream()
                .map(row -> {
                    HoursByCategory hbc = new HoursByCategory(
                            (Long) row[0],
                            (String) row[1],
                            (BigDecimal) row[2]
                    );
                    hbc.setPercentage(calculatePercentage(hbc.getHours(), totalHours));
                    return hbc;
                })
                .collect(Collectors.toList());
    }

    private List<HoursByCategory> getHoursByClient(Long userId, LocalDate startDate,
                                                    LocalDate endDate, BigDecimal totalHours) {
        return taskRepository.sumHoursByClient(userId, startDate, endDate)
                .stream()
                .map(row -> {
                    HoursByCategory hbc = new HoursByCategory(
                            (Long) row[0],
                            (String) row[1],
                            (BigDecimal) row[2]
                    );
                    hbc.setPercentage(calculatePercentage(hbc.getHours(), totalHours));
                    return hbc;
                })
                .collect(Collectors.toList());
    }

    private List<HoursByCategory> getHoursByProject(Long userId, LocalDate startDate,
                                                     LocalDate endDate, BigDecimal totalHours) {
        return taskRepository.sumHoursByProject(userId, startDate, endDate)
                .stream()
                .map(row -> {
                    HoursByCategory hbc = new HoursByCategory(
                            (Long) row[0],
                            (String) row[1],
                            (BigDecimal) row[2]
                    );
                    hbc.setPercentage(calculatePercentage(hbc.getHours(), totalHours));
                    return hbc;
                })
                .collect(Collectors.toList());
    }

    private void calculateMeetingsVsDevelopment(KPIResponse response, Long userId,
                                                 LocalDate startDate, LocalDate endDate,
                                                 BigDecimal totalHours) {
        BigDecimal meetingHours = taskRepository.sumMeetingHours(userId, startDate, endDate);
        BigDecimal developmentHours = taskRepository.sumDevelopmentHours(userId, startDate, endDate);

        response.setMeetingsPercentage(calculatePercentage(meetingHours, totalHours));
        response.setDevelopmentPercentage(calculatePercentage(developmentHours, totalHours));
    }

    private PlanningCompliance calculatePlanningCompliance(Long userId, LocalDate startDate, LocalDate endDate) {
        PlanningCompliance compliance = new PlanningCompliance();

        // Obtener horas por estado
        Map<TaskStatus, BigDecimal> hoursByStatus = getHoursByStatus(userId, startDate, endDate);
        BigDecimal plannedHours = hoursByStatus.getOrDefault(TaskStatus.PLANNED, BigDecimal.ZERO);
        BigDecimal completedHours = hoursByStatus.getOrDefault(TaskStatus.COMPLETED, BigDecimal.ZERO);

        compliance.setPlannedHours(plannedHours);
        compliance.setExecutedHours(completedHours);

        // Porcentaje de cumplimiento de horas
        BigDecimal totalPlannedForCompliance = plannedHours.add(completedHours);
        if (totalPlannedForCompliance.compareTo(BigDecimal.ZERO) > 0) {
            compliance.setHoursCompliancePercentage(
                    completedHours.multiply(new BigDecimal("100"))
                            .divide(totalPlannedForCompliance, 2, RoundingMode.HALF_UP)
            );
        } else {
            compliance.setHoursCompliancePercentage(BigDecimal.ZERO);
        }

        // Conteo de tareas por estado
        Map<TaskStatus, Long> countByStatus = taskRepository.countTasksByStatus(userId, startDate, endDate)
                .stream()
                .collect(Collectors.toMap(
                        row -> (TaskStatus) row[0],
                        row -> (Long) row[1]
                ));

        int plannedCount = countByStatus.getOrDefault(TaskStatus.PLANNED, 0L).intValue();
        int completedCount = countByStatus.getOrDefault(TaskStatus.COMPLETED, 0L).intValue();

        compliance.setPlannedTasksCount(plannedCount + completedCount); // Total planificadas originalmente
        compliance.setExecutedTasksCount(completedCount);

        // Porcentaje de tareas completadas
        int totalTasks = plannedCount + completedCount;
        if (totalTasks > 0) {
            compliance.setTasksCompliancePercentage(
                    new BigDecimal(completedCount * 100)
                            .divide(new BigDecimal(totalTasks), 2, RoundingMode.HALF_UP)
            );
        } else {
            compliance.setTasksCompliancePercentage(BigDecimal.ZERO);
        }

        return compliance;
    }

    private BigDecimal calculatePercentage(BigDecimal value, BigDecimal total) {
        if (total == null || total.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }
        return value.multiply(new BigDecimal("100"))
                .divide(total, 2, RoundingMode.HALF_UP);
    }

    // KPIs para todos los usuarios (solo admin)
    public List<KPIResponse> calculateMonthlyKPIsForAllUsers(int year, int month) {
        List<User> activeUsers = userRepository.findByActiveTrue();
        return activeUsers.stream()
                .map(user -> calculateMonthlyKPIs(user.getId(), year, month))
                .collect(Collectors.toList());
    }
}
