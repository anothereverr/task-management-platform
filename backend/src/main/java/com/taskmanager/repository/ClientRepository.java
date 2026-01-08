package com.taskmanager.repository;

import com.taskmanager.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClientRepository extends JpaRepository<Client, Long> {

    Optional<Client> findByCode(String code);

    boolean existsByCode(String code);

    List<Client> findByActiveTrue();

    List<Client> findByActiveTrueOrderByNameAsc();
}
