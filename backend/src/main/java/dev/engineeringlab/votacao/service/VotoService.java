package dev.engineeringlab.votacao.service;

import dev.engineeringlab.votacao.domain.Associado;
import dev.engineeringlab.votacao.domain.SessaoVotacao;
import dev.engineeringlab.votacao.domain.Voto;
import dev.engineeringlab.votacao.dto.request.VotoRequestDTO;
import dev.engineeringlab.votacao.dto.response.VotoResponseDTO;
import dev.engineeringlab.votacao.facade.CpfValidationFacade;
import dev.engineeringlab.votacao.repository.AssociadoRepository;
import dev.engineeringlab.votacao.repository.SessaoVotacaoRepository;
import dev.engineeringlab.votacao.repository.VotoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.logging.Logger;

@Service
@RequiredArgsConstructor
@Slf4j
public class VotoService {

    private final VotoRepository repository;
    private final AssociadoRepository associadoRepository;
    private final SessaoVotacaoRepository sessaoVotacaoRepository;
    private final CpfValidationFacade cpfValidationFacade;

    public VotoResponseDTO votar(UUID sessaoId, VotoRequestDTO dto){
        Voto voto = new Voto();

        SessaoVotacao sessao = sessaoVotacaoRepository.findById(sessaoId)
                .orElseThrow(() -> new RuntimeException("Sessão não encontrada"));

        if (LocalDateTime.now().isAfter(sessao.getDataFechamento())) {
            throw new RuntimeException("A sessão de votação já está encerrada.");
        }

        Associado associado = associadoRepository.findById(dto.associadoId())
                .orElseThrow(() -> new RuntimeException("Associado não encontrado"));

         cpfValidationFacade.validarElegibilidadeVoto(associado.getCpf());

        voto.setAssociado(associado);
        voto.setDecisao(dto.decisao());
        voto.setSessao(sessao);

        Voto votoSalvo = this.repository.save(voto);

        return new VotoResponseDTO(
                votoSalvo.getId(),
                votoSalvo.getRegistradoEm()
        );
    }
}


