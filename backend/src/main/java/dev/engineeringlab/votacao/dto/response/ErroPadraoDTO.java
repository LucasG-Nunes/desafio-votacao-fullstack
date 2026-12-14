package dev.engineeringlab.votacao.dto.response;

import java.time.LocalDateTime;

public record ErroPadraoDTO(LocalDateTime timestamp,
                            Integer status,
                            String erro,
                            String mensagem,
                            String caminho) {
}
