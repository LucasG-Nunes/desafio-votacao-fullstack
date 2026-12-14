package dev.engineeringlab.votacao.facade;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CpfValidationFacadeTest {

    @Mock
    private RestClient restClient;

    @Mock
    private RestClient.RequestHeadersUriSpec requestHeadersUriSpec;

    @Mock
    private RestClient.ResponseSpec responseSpec;

    private CpfValidationFacade facade;

    @BeforeEach
    void setUp() {
        facade = new CpfValidationFacade(restClient);
    }

    @Test
    @DisplayName("Deve permitir voto quando o CPF retornar ABLE_TO_VOTE")
    void devePermitirVotoQuandoStatusForAbleToVote() {
        // Arrange
        String cpf = "12345678901";
        when(restClient.get()).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.uri("/{cpf}", cpf)).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.retrieve()).thenReturn(responseSpec);
        when(responseSpec.body(CpfStatusResponseDTO.class)).thenReturn(new CpfStatusResponseDTO("ABLE_TO_VOTE"));

        // Act & Assert
        assertDoesNotThrow(() -> facade.validarElegibilidadeVoto(cpf));
    }

    @Test
    @DisplayName("Deve lançar IllegalArgumentException quando o CPF retornar UNABLE_TO_VOTE")
    void deveLancarExcecaoQuandoStatusForUnableToVote() {
        // Arrange
        String cpf = "12345678901";
        when(restClient.get()).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.uri("/{cpf}", cpf)).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.retrieve()).thenReturn(responseSpec);
        when(responseSpec.body(CpfStatusResponseDTO.class)).thenReturn(new CpfStatusResponseDTO("UNABLE_TO_VOTE"));

        // Act & Assert
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> facade.validarElegibilidadeVoto(cpf)
        );

        assertTrue(exception.getMessage().contains("não possui permissão para votar (UNABLE_TO_VOTE)"));
    }

    @Test
    @DisplayName("Deve lançar IllegalArgumentException quando a resposta do cliente HTTP for nula")
    void deveLancarExcecaoQuandoRespostaForNula() {
        // Arrange
        String cpf = "12345678901";
        when(restClient.get()).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.uri("/{cpf}", cpf)).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.retrieve()).thenReturn(responseSpec);
        when(responseSpec.body(CpfStatusResponseDTO.class)).thenReturn(null);

        // Act & Assert
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> facade.validarElegibilidadeVoto(cpf)
        );

        assertTrue(exception.getMessage().contains("não possui permissão para votar"));
    }

    @Test
    @DisplayName("Deve lançar IllegalArgumentException quando o serviço externo retornar 404 Not Found")
    void deveLancarExcecaoQuandoCpfForInvalido404() {
        // Arrange
        String cpf = "00000000000";
        when(restClient.get()).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.uri("/{cpf}", cpf)).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.retrieve()).thenThrow(
                HttpClientErrorException.create(HttpStatus.NOT_FOUND, "Not Found", HttpHeaders.EMPTY, new byte[0], null)
        );

        // Act & Assert
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> facade.validarElegibilidadeVoto(cpf)
        );

        assertTrue(exception.getMessage().contains("não é válido no sistema externo (404)"));
    }

    @Test
    @DisplayName("Deve lançar RuntimeException quando o serviço externo estiver indisponível")
    void deveLancarExcecaoQuandoServicoIndisponivel() {
        // Arrange
        String cpf = "12345678901";
        when(restClient.get()).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.uri("/{cpf}", cpf)).thenReturn(requestHeadersUriSpec);
        when(requestHeadersUriSpec.retrieve()).thenThrow(new RuntimeException("Connection timeout"));

        // Act & Assert
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> facade.validarElegibilidadeVoto(cpf)
        );

        assertEquals("Sistema de validação de CPF indisponível no momento.", exception.getMessage());
    }
}

