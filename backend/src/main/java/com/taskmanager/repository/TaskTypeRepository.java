package com.taskmanager.repository;

import com.taskmanager.entity.TaskType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskTypeRepository extends JpaRepository<TaskType, Long> {

    Optional<TaskType> findByName(String name);

    List<TaskType> findByActiveTrue();

    List<TaskType> findByActiveTrueOrderByNameAsc();
}
