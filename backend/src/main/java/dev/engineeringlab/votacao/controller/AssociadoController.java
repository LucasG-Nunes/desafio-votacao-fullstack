package dev.engineeringlab.votacao.controller;

import dev.engineeringlab.votacao.domain.Associado;
import dev.engineeringlab.votacao.dto.request.AssociadoRequestDTO;
import dev.engineeringlab.votacao.dto.response.AssociadoResponseDTO;
import dev.engineeringlab.votacao.service.AssociadoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("api/v1/associado")
@RequiredArgsConstructor
public class AssociadoController {

    private final AssociadoService service;

    @PostMapping
    public ResponseEntity<AssociadoResponseDTO> criarAssociado(@RequestBody @Valid AssociadoRequestDTO dto){
        AssociadoResponseDTO response = this.service.criarAssociado(dto);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

}
