package dev.engineeringlab.votacao.service;

import dev.engineeringlab.votacao.domain.Pauta;
import dev.engineeringlab.votacao.domain.SessaoVotacao;
import dev.engineeringlab.votacao.dto.request.PautaRequestDTO;
import dev.engineeringlab.votacao.dto.response.PautaDetalheResponseDTO;
import dev.engineeringlab.votacao.dto.response.PautaResponseDTO;
import dev.engineeringlab.votacao.dto.response.SessaoVotacaoResumoDTO;
import dev.engineeringlab.votacao.repository.PautaRepository;
import dev.engineeringlab.votacao.repository.SessaoVotacaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PautaService {
    private final PautaRepository repository;
    private final SessaoVotacaoRepository sessaoVotacaoRepository;

    public PautaResponseDTO criar(PautaRequestDTO dto) {
        Pauta pauta = new Pauta();
        pauta.setDescricao(dto.descricao());

        Pauta pautaSalva = repository.save(pauta);

        return toResponse(pautaSalva);
    }

    public PautaDetalheResponseDTO buscarDetalhesPorId(UUID pautaId) {
        Pauta pauta = repository.findById(pautaId)
                .orElseThrow(() -> new RuntimeException("Pauta não encontrada"));

        Optional<SessaoVotacao> sessaoOpt = sessaoVotacaoRepository.findFirstByPautaId(pautaId);

        SessaoVotacaoResumoDTO sessaoDTO = sessaoOpt.map(sessao -> {
            boolean aberta = java.time.LocalDateTime.now().isBefore(sessao.getDataFechamento());
            return new SessaoVotacaoResumoDTO(
                    sessao.getId(),
                    aberta,
                    sessao.getDataFechamento()
            );
        }).orElse(null); 

        return new PautaDetalheResponseDTO(
                pauta.getId(),
                pauta.getDescricao(),
                pauta.getCriadaEm(),
                sessaoDTO
        );
    }

    public List<PautaResponseDTO> buscarPautas() {
        return repository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    private PautaResponseDTO toResponse(Pauta pauta) {
        return new PautaResponseDTO(
                pauta.getId(),
                pauta.getDescricao(),
                pauta.getCriadaEm()
        );
    }
}
