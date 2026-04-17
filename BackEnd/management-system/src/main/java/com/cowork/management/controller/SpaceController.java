package com.cowork.management.controller;

import com.cowork.management.model.dto.SpaceDTO;
import com.cowork.management.service.SpaceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/spaces")
public class SpaceController {

    private final SpaceService spaceService;

    public SpaceController(SpaceService spaceService) {
        this.spaceService = spaceService;
    }

   
    @GetMapping
    public ResponseEntity<List<SpaceDTO>> getAllSpaces() {
        return ResponseEntity.ok(spaceService.getAllSpaces());
    }

   
    @GetMapping("/{id}")
    public ResponseEntity<SpaceDTO> getSpaceById(@PathVariable Long id) {
        return ResponseEntity.ok(spaceService.getSpaceById(id));
    }
}