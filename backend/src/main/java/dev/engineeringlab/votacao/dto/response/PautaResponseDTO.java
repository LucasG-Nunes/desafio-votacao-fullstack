package dev.engineeringlab.votacao.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public record PautaResponseDTO(
        UUID id,
        String descricao,
        LocalDateTime criadoEm
) { }
