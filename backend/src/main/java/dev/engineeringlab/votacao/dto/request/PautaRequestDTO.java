package dev.engineeringlab.votacao.dto.request;

import jakarta.validation.constraints.NotBlank;

public record PautaRequestDTO(
        @NotBlank(message = "A descrição da pauta não pode estar em branco")
        String descricao
) { }
