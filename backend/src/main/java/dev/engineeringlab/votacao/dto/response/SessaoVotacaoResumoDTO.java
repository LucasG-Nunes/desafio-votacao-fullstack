package dev.engineeringlab.votacao.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public record SessaoVotacaoResumoDTO(
        UUID id,
        boolean aberta,
        LocalDateTime dataFechamento
) {}