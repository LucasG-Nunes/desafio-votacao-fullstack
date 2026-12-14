package dev.engineeringlab.votacao.dto.request;


import dev.engineeringlab.votacao.dto.VotoDecisao;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record VotoRequestDTO(
        @NotNull(message = "O ID do associado é obrigatório")
        UUID associadoId,

        @NotNull(message = "Decisão é necessária para votar (SIM ou NAO)")
        VotoDecisao decisao
) {
}