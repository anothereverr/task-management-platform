package com.taskmanager.service;

import com.taskmanager.dto.ClientDTO;
import com.taskmanager.entity.Client;
import com.taskmanager.exception.BusinessException;
import com.taskmanager.exception.ResourceNotFoundException;
import com.taskmanager.repository.ClientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ClientService {

    private final ClientRepository clientRepository;

    public ClientService(ClientRepository clientRepository) {
        this.clientRepository = clientRepository;
    }

    public ClientDTO create(ClientDTO dto) {
        if (clientRepository.existsByCode(dto.getCode())) {
            throw new BusinessException("El código de cliente ya existe");
        }

        Client client = new Client();
        client.setName(dto.getName());
        client.setCode(dto.getCode().toUpperCase());
        client.setActive(true);

        client = clientRepository.save(client);
        return mapToDto(client);
    }

    public ClientDTO update(Long id, ClientDTO dto) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado"));

        if (!client.getCode().equals(dto.getCode()) && clientRepository.existsByCode(dto.getCode())) {
            throw new BusinessException("El código de cliente ya existe");
        }

        client.setName(dto.getName());
        client.setCode(dto.getCode().toUpperCase());
        if (dto.getActive() != null) {
            client.setActive(dto.getActive());
        }

        client = clientRepository.save(client);
        return mapToDto(client);
    }

    public void deactivate(Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado"));
        client.setActive(false);
        clientRepository.save(client);
    }

    @Transactional(readOnly = true)
    public ClientDTO findById(Long id) {
        Client client = clientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente no encontrado"));
        return mapToDto(client);
    }

    @Transactional(readOnly = true)
    public List<ClientDTO> findAllActive() {
        return clientRepository.findByActiveTrueOrderByNameAsc()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ClientDTO> findAll() {
        return clientRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private ClientDTO mapToDto(Client client) {
        ClientDTO dto = new ClientDTO();
        dto.setId(client.getId());
        dto.setName(client.getName());
        dto.setCode(client.getCode());
        dto.setActive(client.getActive());
        return dto;
    }
}
