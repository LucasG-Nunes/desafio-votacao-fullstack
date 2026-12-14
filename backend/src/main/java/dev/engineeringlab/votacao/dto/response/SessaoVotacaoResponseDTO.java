package dev.engineeringlab.votacao.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public record SessaoVotacaoResponseDTO(
        UUID id,
        LocalDateTime dataAbertura,
        LocalDateTime dataFechamento
) { }
