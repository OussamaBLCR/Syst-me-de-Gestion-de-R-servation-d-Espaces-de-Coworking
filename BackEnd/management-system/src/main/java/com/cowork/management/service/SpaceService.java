package com.cowork.management.service;

import com.cowork.management.model.dto.SpaceDTO;
import com.cowork.management.model.entity.Space;
import com.cowork.management.repository.SpaceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SpaceService {

    private final SpaceRepository spaceRepository;

    public SpaceService(SpaceRepository spaceRepository) {
        this.spaceRepository = spaceRepository;
    }

    @Transactional(readOnly = true)
    public List<SpaceDTO> getAllSpaces() {
        return spaceRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SpaceDTO getSpaceById(Long id) {
        Space space = spaceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Space not found with id: " + id));
        return convertToDTO(space);
    }

    // Manual Mapping: Entity -> DTO
    private SpaceDTO convertToDTO(Space space) {
        SpaceDTO dto = new SpaceDTO();
        dto.setId(space.getId());
        dto.setName(space.getName());
        dto.setDescription(space.getDescription());
        dto.setPricePerHour(space.getPricePerHour());
        dto.setCapacity(space.getCapacity());
        dto.setPhotos(space.getPhotos());
        dto.setEquipments(space.getEquipments());
        
        // Handling the relationship: getting the name from the Site entity
        if (space.getSite() != null) {
            dto.setSiteName(space.getSite().getNom());
        }
        
        return dto;
    }
}