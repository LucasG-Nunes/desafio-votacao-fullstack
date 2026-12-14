package dev.engineeringlab.votacao.controller;

import dev.engineeringlab.votacao.domain.Pauta;
import dev.engineeringlab.votacao.dto.request.PautaRequestDTO;
import dev.engineeringlab.votacao.dto.response.PautaDetalheResponseDTO;
import dev.engineeringlab.votacao.dto.response.PautaResponseDTO;
import dev.engineeringlab.votacao.service.PautaService;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/pautas")
@RequiredArgsConstructor
public class PautaController {
    private final PautaService service;

    @GetMapping("/{pautaId}")
    public ResponseEntity<PautaDetalheResponseDTO> buscarPautaPorId(@PathVariable UUID pautaId) {
        PautaDetalheResponseDTO response = service.buscarDetalhesPorId(pautaId);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<Pauta>> buscarPautas(){
        List<Pauta> response = service.buscarPautas();
        return ResponseEntity.ok(response);
    }


    @PostMapping
    public ResponseEntity<PautaResponseDTO> criarPauta(@RequestBody @Valid PautaRequestDTO dto) {
        PautaResponseDTO response = service.criar(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }


}
