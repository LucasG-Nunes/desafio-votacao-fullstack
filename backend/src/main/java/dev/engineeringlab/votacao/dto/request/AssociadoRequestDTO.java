package dev.engineeringlab.votacao.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record AssociadoRequestDTO(
        @NotNull(message = "O CPF é obrigatório")
        @Pattern(regexp = "\\d{11}", message = "O CPF deve ter 11 dígitos numéricos")
        String cpf
) { }
