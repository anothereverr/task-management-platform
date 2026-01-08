package com.taskmanager.repository;

import com.taskmanager.entity.Task;
import com.taskmanager.entity.Task.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    // Tareas por usuario y rango de fechas
    List<Task> findByUserIdAndDateBetweenOrderByDateAscCreatedAtAsc(
            Long userId, LocalDate startDate, LocalDate endDate);

    // Tareas de un día específico
    List<Task> findByUserIdAndDateOrderByCreatedAtAsc(Long userId, LocalDate date);

    // Total de horas por usuario en un mes
    @Query("SELECT COALESCE(SUM(t.hours), 0) FROM Task t " +
           "WHERE t.user.id = :userId " +
           "AND t.date >= :startDate AND t.date <= :endDate")
    BigDecimal sumHoursByUserAndDateRange(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Horas por tipo de tarea
    @Query("SELECT t.taskType.id, t.taskType.name, COALESCE(SUM(t.hours), 0) " +
           "FROM Task t " +
           "WHERE t.user.id = :userId " +
           "AND t.date >= :startDate AND t.date <= :endDate " +
           "GROUP BY t.taskType.id, t.taskType.name " +
           "ORDER BY SUM(t.hours) DESC")
    List<Object[]> sumHoursByTaskType(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Horas por cliente
    @Query("SELECT t.client.id, t.client.name, COALESCE(SUM(t.hours), 0) " +
           "FROM Task t " +
           "WHERE t.user.id = :userId " +
           "AND t.date >= :startDate AND t.date <= :endDate " +
           "GROUP BY t.client.id, t.client.name " +
           "ORDER BY SUM(t.hours) DESC")
    List<Object[]> sumHoursByClient(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Horas por proyecto
    @Query("SELECT t.project.id, t.project.name, COALESCE(SUM(t.hours), 0) " +
           "FROM Task t " +
           "WHERE t.user.id = :userId " +
           "AND t.date >= :startDate AND t.date <= :endDate " +
           "GROUP BY t.project.id, t.project.name " +
           "ORDER BY SUM(t.hours) DESC")
    List<Object[]> sumHoursByProject(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Horas por estado
    @Query("SELECT t.status, COALESCE(SUM(t.hours), 0) " +
           "FROM Task t " +
           "WHERE t.user.id = :userId " +
           "AND t.date >= :startDate AND t.date <= :endDate " +
           "GROUP BY t.status")
    List<Object[]> sumHoursByStatus(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Conteo de tareas por estado
    @Query("SELECT t.status, COUNT(t) " +
           "FROM Task t " +
           "WHERE t.user.id = :userId " +
           "AND t.date >= :startDate AND t.date <= :endDate " +
           "GROUP BY t.status")
    List<Object[]> countTasksByStatus(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Horas de reuniones (asumiendo que "Reunión" tiene id=2 según seed)
    @Query("SELECT COALESCE(SUM(t.hours), 0) FROM Task t " +
           "WHERE t.user.id = :userId " +
           "AND t.date >= :startDate AND t.date <= :endDate " +
           "AND LOWER(t.taskType.name) LIKE '%reuni%'")
    BigDecimal sumMeetingHours(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Horas de desarrollo
    @Query("SELECT COALESCE(SUM(t.hours), 0) FROM Task t " +
           "WHERE t.user.id = :userId " +
           "AND t.date >= :startDate AND t.date <= :endDate " +
           "AND LOWER(t.taskType.name) LIKE '%desarrollo%'")
    BigDecimal sumDevelopmentHours(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    // Verificar si existe tarea en fecha específica
    boolean existsByUserIdAndDate(Long userId, LocalDate date);

    // Tareas por cliente
    List<Task> findByClientIdOrderByDateDesc(Long clientId);

    // Tareas por proyecto
    List<Task> findByProjectIdOrderByDateDesc(Long projectId);
}
