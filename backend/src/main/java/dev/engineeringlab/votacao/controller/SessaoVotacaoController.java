package dev.engineeringlab.votacao.controller;

import dev.engineeringlab.votacao.domain.SessaoVotacao;
import dev.engineeringlab.votacao.dto.request.SessaoVotacaoRequestDTO;
import dev.engineeringlab.votacao.dto.response.ResultadoPautaResponseDTO;
import dev.engineeringlab.votacao.dto.response.SessaoVotacaoResponseDTO;
import dev.engineeringlab.votacao.service.SessaoVotacaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("api/v1/pautas")
@RequiredArgsConstructor
public class SessaoVotacaoController {

    private final SessaoVotacaoService service;

    @PostMapping("/{pautaId}/sessoes")
    public ResponseEntity<SessaoVotacaoResponseDTO> criarSessaoVotacao(@PathVariable UUID pautaId, @RequestBody(required = false) SessaoVotacaoRequestDTO dto){
        SessaoVotacaoResponseDTO response = service.criarSessaoParaVotacao(pautaId,dto);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{pautaId}/resultados")
        public ResponseEntity<ResultadoPautaResponseDTO> obterResultado(@PathVariable UUID pautaId){
        ResultadoPautaResponseDTO response = service.obterResultado(pautaId);

        return ResponseEntity.ok(response);

    }

}


