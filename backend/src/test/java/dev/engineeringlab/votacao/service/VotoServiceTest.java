package dev.engineeringlab.votacao.service;

import dev.engineeringlab.votacao.domain.Associado;
import dev.engineeringlab.votacao.domain.SessaoVotacao;
import dev.engineeringlab.votacao.domain.Voto;
import dev.engineeringlab.votacao.dto.VotoDecisao;
import dev.engineeringlab.votacao.dto.request.VotoRequestDTO;
import dev.engineeringlab.votacao.dto.response.VotoResponseDTO;
import dev.engineeringlab.votacao.facade.CpfValidationFacade;
import dev.engineeringlab.votacao.repository.AssociadoRepository;
import dev.engineeringlab.votacao.repository.SessaoVotacaoRepository;
import dev.engineeringlab.votacao.repository.VotoRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VotoServiceTest {

    @Mock
    private VotoRepository repository;

    @Mock
    private AssociadoRepository associadoRepository;

    @Mock
    private SessaoVotacaoRepository sessaoVotacaoRepository;

    @Mock
    private CpfValidationFacade cpfValidationFacade;

    @InjectMocks
    private VotoService service;

    @Test
    @DisplayName("Deve registrar voto com sucesso quando a sessão estiver aberta e associado elegível")
    void deveRegistrarVotoComSucesso() {
        // Arrange
        UUID sessaoId = UUID.randomUUID();
        UUID associadoId = UUID.randomUUID();
        UUID votoId = UUID.randomUUID();
        LocalDateTime agora = LocalDateTime.now();

        VotoRequestDTO dto = new VotoRequestDTO(associadoId, VotoDecisao.SIM);

        SessaoVotacao sessao = new SessaoVotacao();
        sessao.setId(sessaoId);
        sessao.setDataFechamento(agora.plusMinutes(10));

        Associado associado = new Associado();
        associado.setId(associadoId);
        associado.setCpf("12345678901");

        Voto votoSalvo = new Voto();
        votoSalvo.setId(votoId);
        votoSalvo.setSessao(sessao);
        votoSalvo.setAssociado(associado);
        votoSalvo.setDecisao(VotoDecisao.SIM);
        votoSalvo.setRegistradoEm(agora);

        when(sessaoVotacaoRepository.findById(sessaoId)).thenReturn(Optional.of(sessao));
        when(associadoRepository.findById(associadoId)).thenReturn(Optional.of(associado));
        doNothing().when(cpfValidationFacade).validarElegibilidadeVoto(associado.getCpf());
        when(repository.save(any(Voto.class))).thenReturn(votoSalvo);

        // Act
        VotoResponseDTO response = service.votar(sessaoId, dto);

        // Assert
        assertNotNull(response);
        assertEquals(votoId, response.id());
        assertEquals(agora, response.registradoEm());

        ArgumentCaptor<Voto> captor = ArgumentCaptor.forClass(Voto.class);
        verify(repository).save(captor.capture());
        Voto votoCriado = captor.getValue();
        assertEquals(sessao, votoCriado.getSessao());
        assertEquals(associado, votoCriado.getAssociado());
        assertEquals(VotoDecisao.SIM, votoCriado.getDecisao());

        verify(cpfValidationFacade, times(1)).validarElegibilidadeVoto(associado.getCpf());
    }

    @Test
    @DisplayName("Deve lançar RuntimeException quando a sessão de votação não for encontrada")
    void deveLancarExcecaoQuandoSessaoNaoEncontrada() {
        // Arrange
        UUID sessaoId = UUID.randomUUID();
        VotoRequestDTO dto = new VotoRequestDTO(UUID.randomUUID(), VotoDecisao.SIM);

        when(sessaoVotacaoRepository.findById(sessaoId)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.votar(sessaoId, dto)
        );

        assertEquals("Sessão não encontrada", exception.getMessage());
        verify(associadoRepository, never()).findById(any());
        verify(cpfValidationFacade, never()).validarElegibilidadeVoto(any());
        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("Deve lançar RuntimeException quando a sessão de votação já estiver encerrada")
    void deveLancarExcecaoQuandoSessaoEstiverEncerrada() {
        // Arrange
        UUID sessaoId = UUID.randomUUID();
        VotoRequestDTO dto = new VotoRequestDTO(UUID.randomUUID(), VotoDecisao.SIM);

        SessaoVotacao sessaoEncerrada = new SessaoVotacao();
        sessaoEncerrada.setId(sessaoId);
        sessaoEncerrada.setDataFechamento(LocalDateTime.now().minusMinutes(1));

        when(sessaoVotacaoRepository.findById(sessaoId)).thenReturn(Optional.of(sessaoEncerrada));

        // Act & Assert
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.votar(sessaoId, dto)
        );

        assertEquals("A sessão de votação já está encerrada.", exception.getMessage());
        verify(associadoRepository, never()).findById(any());
        verify(cpfValidationFacade, never()).validarElegibilidadeVoto(any());
        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("Deve lançar RuntimeException quando o associado não for encontrado")
    void deveLancarExcecaoQuandoAssociadoNaoEncontrado() {
        // Arrange
        UUID sessaoId = UUID.randomUUID();
        UUID associadoId = UUID.randomUUID();
        VotoRequestDTO dto = new VotoRequestDTO(associadoId, VotoDecisao.NAO);

        SessaoVotacao sessao = new SessaoVotacao();
        sessao.setId(sessaoId);
        sessao.setDataFechamento(LocalDateTime.now().plusMinutes(5));

        when(sessaoVotacaoRepository.findById(sessaoId)).thenReturn(Optional.of(sessao));
        when(associadoRepository.findById(associadoId)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.votar(sessaoId, dto)
        );

        assertEquals("Associado não encontrado", exception.getMessage());
        verify(cpfValidationFacade, never()).validarElegibilidadeVoto(any());
        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("Deve lançar exceção quando o CPF do associado for inelegível no sistema externo")
    void deveLancarExcecaoQuandoCpfForInelegivel() {
        // Arrange
        UUID sessaoId = UUID.randomUUID();
        UUID associadoId = UUID.randomUUID();
        String cpf = "98765432100";
        VotoRequestDTO dto = new VotoRequestDTO(associadoId, VotoDecisao.SIM);

        SessaoVotacao sessao = new SessaoVotacao();
        sessao.setId(sessaoId);
        sessao.setDataFechamento(LocalDateTime.now().plusMinutes(5));

        Associado associado = new Associado();
        associado.setId(associadoId);
        associado.setCpf(cpf);

        when(sessaoVotacaoRepository.findById(sessaoId)).thenReturn(Optional.of(sessao));
        when(associadoRepository.findById(associadoId)).thenReturn(Optional.of(associado));
        doThrow(new IllegalArgumentException("Falha na Votação: O associado do CPF " + cpf + " não possui permissão para votar (UNABLE_TO_VOTE)."))
                .when(cpfValidationFacade).validarElegibilidadeVoto(cpf);

        // Act & Assert
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> service.votar(sessaoId, dto)
        );

        assertTrue(exception.getMessage().contains("UNABLE_TO_VOTE"));
        verify(repository, never()).save(any());
    }
}

