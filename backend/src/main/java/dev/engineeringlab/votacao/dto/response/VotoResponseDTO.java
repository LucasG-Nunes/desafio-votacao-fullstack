package dev.engineeringlab.votacao.dto.response;

import java.time.LocalDateTime;
import java.util.UUID;

public record VotoResponseDTO(
        UUID id,
        LocalDateTime registradoEm
) { }
