package dev.engineeringlab.votacao.dto.request;

import jakarta.validation.constraints.NotNull;

public record AssociadoRequestDTO(@NotNull String cpf) {
}
