package dev.engineeringlab.votacao.controller;

import dev.engineeringlab.votacao.dto.request.VotoRequestDTO;
import dev.engineeringlab.votacao.dto.response.VotoResponseDTO;
import dev.engineeringlab.votacao.service.VotoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("api/v1/sessoes")
@RequiredArgsConstructor
public class VotoController {
    private final VotoService service;

    @PostMapping("/{sessaoId}/votos")
    public ResponseEntity<VotoResponseDTO> votar (@PathVariable UUID sessaoId, @RequestBody @Valid VotoRequestDTO dto){
        VotoResponseDTO response = this.service.votar(sessaoId,dto);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
