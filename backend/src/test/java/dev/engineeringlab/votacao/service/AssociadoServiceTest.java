package dev.engineeringlab.votacao.service;

import dev.engineeringlab.votacao.domain.Associado;
import dev.engineeringlab.votacao.dto.request.AssociadoRequestDTO;
import dev.engineeringlab.votacao.dto.response.AssociadoResponseDTO;
import dev.engineeringlab.votacao.facade.CpfValidationFacade;
import dev.engineeringlab.votacao.repository.AssociadoRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AssociadoServiceTest {

    @Mock
    private AssociadoRepository repository;

    @Mock
    private CpfValidationFacade cpfValidationFacade;

    @InjectMocks
    private AssociadoService service;

    @Test
    @DisplayName("Deve criar associado com sucesso quando o CPF for elegível")
    void deveCriarAssociadoComSucessoQuandoCpfElegivel() {
        // Arrange
        String cpf = "12345678901";
        UUID associadoId = UUID.randomUUID();
        AssociadoRequestDTO dto = new AssociadoRequestDTO(cpf);

        Associado associadoSalvo = new Associado();
        associadoSalvo.setId(associadoId);
        associadoSalvo.setCpf(cpf);

        doNothing().when(cpfValidationFacade).validarElegibilidadeVoto(cpf);
        when(repository.save(any(Associado.class))).thenReturn(associadoSalvo);

        // Act
        AssociadoResponseDTO response = service.criarAssociado(dto);

        // Assert
        assertNotNull(response);
        assertEquals(associadoId, response.id());
        assertEquals(cpf, response.cpf());

        verify(cpfValidationFacade, times(1)).validarElegibilidadeVoto(cpf);
        verify(repository, times(1)).save(any(Associado.class));
    }

    @Test
    @DisplayName("Deve lançar exceção e não salvar quando o CPF for inelegível (UNABLE_TO_VOTE)")
    void deveLancarExcecaoQuandoCpfInelegivel() {
        // Arrange
        String cpf = "12345678901";
        AssociadoRequestDTO dto = new AssociadoRequestDTO(cpf);

        doThrow(new IllegalArgumentException("Falha na Votação: O associado do CPF " + cpf + " não possui permissão para votar (UNABLE_TO_VOTE)."))
                .when(cpfValidationFacade).validarElegibilidadeVoto(cpf);

        // Act & Assert
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> service.criarAssociado(dto)
        );

        assertTrue(exception.getMessage().contains("UNABLE_TO_VOTE"));
        verify(cpfValidationFacade, times(1)).validarElegibilidadeVoto(cpf);
        verify(repository, never()).save(any(Associado.class));
    }

    @Test
    @DisplayName("Deve propagar exceção quando o CPF não for encontrado no sistema externo (404)")
    void devePropagarExcecaoQuandoCpfInvalidoNoSistemaExterno() {
        // Arrange
        String cpf = "00000000000";
        AssociadoRequestDTO dto = new AssociadoRequestDTO(cpf);

        doThrow(new IllegalArgumentException("Falha na Validação: O CPF " + cpf + " não é válido no sistema externo (404)."))
                .when(cpfValidationFacade).validarElegibilidadeVoto(cpf);

        // Act & Assert
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> service.criarAssociado(dto)
        );

        assertTrue(exception.getMessage().contains("404"));
        verify(repository, never()).save(any(Associado.class));
    }
}

