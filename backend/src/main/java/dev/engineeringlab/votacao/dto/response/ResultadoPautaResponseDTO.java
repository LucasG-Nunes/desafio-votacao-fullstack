package dev.engineeringlab.votacao.dto.response;

import java.util.UUID;

public record ResultadoPautaResponseDTO(
        UUID pautaId,
        UUID sessaoId,
        long votosSim,
        long votosNao,
        String resultado
) {
}
