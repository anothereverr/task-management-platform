package com.taskmanager.service;

import com.taskmanager.dto.ProjectDTO;
import com.taskmanager.entity.Client;
import com.taskmanager.entity.Project;
import com.taskmanager.exception.BusinessException;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.ClientRepository;
import com.taskmanager.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ClientRepository clientRepository;

    public ProjectService(ProjectRepository projectRepository, ClientRepository clientRepository) {
        this.projectRepository = projectRepository;
        this.clientRepository = clientRepository;
    }

    public ProjectDTO create(ProjectDTO dto) {
        if (projectRepository.existsByCode(dto.getCode())) {
            throw new BusinessException("El código de proyecto ya existe");
        }

        Client client = clientRepository.findById(dto.getClientId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado"));

        Project project = new Project();
        project.setClient(client);
        project.setName(dto.getName());
        project.setCode(dto.getCode().toUpperCase());
        project.setStartDate(dto.getStartDate());
        project.setEndDate(dto.getEndDate());
        project.setActive(true);

        project = projectRepository.save(project);
        return mapToDto(project);
    }

    public ProjectDTO update(Long id, ProjectDTO dto) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proyecto no encontrado"));

        if (!project.getCode().equals(dto.getCode()) && projectRepository.existsByCode(dto.getCode())) {
            throw new BusinessException("El código de proyecto ya existe");
        }

        Client client = clientRepository.findById(dto.getClientId())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado"));

        project.setClient(client);
        project.setName(dto.getName());
        project.setCode(dto.getCode().toUpperCase());
        project.setStartDate(dto.getStartDate());
        project.setEndDate(dto.getEndDate());
        if (dto.getActive() != null) {
            project.setActive(dto.getActive());
        }

        project = projectRepository.save(project);
        return mapToDto(project);
    }

    public void deactivate(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proyecto no encontrado"));
        project.setActive(false);
        projectRepository.save(project);
    }

    @Transactional(readOnly = true)
    public ProjectDTO findById(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Proyecto no encontrado"));
        return mapToDto(project);
    }

    @Transactional(readOnly = true)
    public List<ProjectDTO> findAllActive() {
        return projectRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProjectDTO> findByClientId(Long clientId) {
        return projectRepository.findByClientIdAndActiveTrue(clientId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProjectDTO> findAll() {
        return projectRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private ProjectDTO mapToDto(Project project) {
        ProjectDTO dto = new ProjectDTO();
        dto.setId(project.getId());
        dto.setClientId(project.getClient().getId());
        dto.setClientName(project.getClient().getName());
        dto.setName(project.getName());
        dto.setCode(project.getCode());
        dto.setActive(project.getActive());
        dto.setStartDate(project.getStartDate());
        dto.setEndDate(project.getEndDate());
        return dto;
    }
}
