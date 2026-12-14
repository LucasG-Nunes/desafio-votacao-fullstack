package dev.engineeringlab.votacao.dto.response;

import java.util.UUID;

public record PautaDetalheResponseDTO(
        UUID id,
        String descricao,
        java.time.LocalDateTime criadoEm,
        SessaoVotacaoResumoDTO sessao // Pode ser nulo se a pauta não tiver sessão
) {}