package dev.engineeringlab.votacao.dto.response;

import java.util.UUID;

public record AssociadoResponseDTO(
        UUID id,
        String cpf
) { }
