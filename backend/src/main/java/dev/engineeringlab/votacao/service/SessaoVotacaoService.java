package dev.engineeringlab.votacao.service;

import dev.engineeringlab.votacao.domain.Pauta;
import dev.engineeringlab.votacao.domain.SessaoVotacao;
import dev.engineeringlab.votacao.dto.VotoDecisao;
import dev.engineeringlab.votacao.dto.request.SessaoVotacaoRequestDTO;
import dev.engineeringlab.votacao.dto.response.ResultadoPautaResponseDTO;
import dev.engineeringlab.votacao.dto.response.SessaoVotacaoResponseDTO;
import dev.engineeringlab.votacao.repository.PautaRepository;
import dev.engineeringlab.votacao.repository.SessaoVotacaoRepository;
import dev.engineeringlab.votacao.repository.VotoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SessaoVotacaoService {

    private final SessaoVotacaoRepository sessaoRepository;
    private final PautaRepository pautaRepository; 
    private final VotoRepository votoRepository;

    public SessaoVotacaoResponseDTO criarSessaoParaVotacao(UUID pautaId, SessaoVotacaoRequestDTO dto) {

        Pauta pauta = pautaRepository.findById(pautaId)
                .orElseThrow(() -> new RuntimeException("Pauta não encontrada"));

        int tempo = (dto != null && dto.tempoMinutos() != null) ? dto.tempoMinutos() : 1;

        sessaoRepository.findFirstByPautaId(pautaId).ifPresent(s -> {
            throw new RuntimeException("Já existe uma sessão aberta/encerrada para esta pauta.");
        });

        SessaoVotacao novaVotacao = new SessaoVotacao();
        novaVotacao.setPauta(pauta);
        novaVotacao.setDataFechamento(LocalDateTime.now().plusMinutes(tempo));

        SessaoVotacao votacaoSalva = sessaoRepository.save(novaVotacao);

        return new SessaoVotacaoResponseDTO(
                votacaoSalva.getId(),
                votacaoSalva.getDataAbertura(),
                votacaoSalva.getDataFechamento()
        );
    }


    public ResultadoPautaResponseDTO obterResultado(UUID pautaId) {

        Pauta pauta = pautaRepository.findById(pautaId)
                .orElseThrow(() -> new RuntimeException("Pauta não encontrada"));

        SessaoVotacao sessao = sessaoRepository.findByPautaId(pautaId)
                .orElseThrow(() -> new RuntimeException("Sessão de votação não encontrada para esta pauta"));

        long qtdSim = votoRepository.countBySessaoIdAndDecisao(sessao.getId(), VotoDecisao.SIM);
        long qtdNao = votoRepository.countBySessaoIdAndDecisao(sessao.getId(), VotoDecisao.NAO);

        String status;
        if (qtdSim > qtdNao) {
            status = "APROVADA";
        } else if (qtdNao > qtdSim) {
            status = "REJEITADA";
        } else {
            status = "EMPATADA";
        }

        return new ResultadoPautaResponseDTO(pauta.getId(), sessao.getId(), qtdSim, qtdNao, status);
    }
}