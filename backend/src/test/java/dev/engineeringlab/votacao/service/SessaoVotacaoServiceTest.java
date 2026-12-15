package dev.engineeringlab.votacao.service;

import dev.engineeringlab.votacao.domain.Pauta;
import dev.engineeringlab.votacao.domain.SessaoVotacao;
import dev.engineeringlab.votacao.dto.VotoDecisao;
import dev.engineeringlab.votacao.dto.request.SessaoVotacaoRequestDTO;
import dev.engineeringlab.votacao.dto.response.ResultadoPautaResponseDTO;
import dev.engineeringlab.votacao.dto.response.SessaoVotacaoResponseDTO;
import dev.engineeringlab.votacao.repository.PautaRepository;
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
class SessaoVotacaoServiceTest {

    @Mock
    private SessaoVotacaoRepository sessaoRepository;

    @Mock
    private PautaRepository pautaRepository;

    @Mock
    private VotoRepository votoRepository;

    @InjectMocks
    private SessaoVotacaoService service;

    @Test
    @DisplayName("Deve criar sessão de votação com tempo customizado")
    void deveCriarSessaoComTempoCustomizado() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        UUID sessaoId = UUID.randomUUID();
        Pauta pauta = new Pauta(pautaId, "Pauta Custom", LocalDateTime.now());
        SessaoVotacaoRequestDTO dto = new SessaoVotacaoRequestDTO(10);

        LocalDateTime agora = LocalDateTime.now();
        SessaoVotacao sessaoSalva = new SessaoVotacao();
        sessaoSalva.setId(sessaoId);
        sessaoSalva.setPauta(pauta);
        sessaoSalva.setDataAbertura(agora);
        sessaoSalva.setDataFechamento(agora.plusMinutes(10));

        when(pautaRepository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoRepository.findFirstByPautaId(pautaId)).thenReturn(Optional.empty());
        when(sessaoRepository.save(any(SessaoVotacao.class))).thenReturn(sessaoSalva);

        // Act
        SessaoVotacaoResponseDTO response = service.criarSessaoParaVotacao(pautaId, dto);

        // Assert
        assertNotNull(response);
        assertEquals(sessaoId, response.id());
        assertEquals(sessaoSalva.getDataAbertura(), response.dataAbertura());
        assertEquals(sessaoSalva.getDataFechamento(), response.dataFechamento());

        ArgumentCaptor<SessaoVotacao> captor = ArgumentCaptor.forClass(SessaoVotacao.class);
        verify(sessaoRepository).save(captor.capture());
        SessaoVotacao sessaoCriada = captor.getValue();
        assertEquals(pauta, sessaoCriada.getPauta());
        assertTrue(sessaoCriada.getDataFechamento().isAfter(LocalDateTime.now().plusMinutes(9)));
    }

    @Test
    @DisplayName("Deve aplicar tempo padrão de 1 minuto quando tempoMinutos for nulo no DTO")
    void deveAplicarTempoPadraoQuandoTempoForNulo() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        Pauta pauta = new Pauta(pautaId, "Pauta 1 min", LocalDateTime.now());
        SessaoVotacaoRequestDTO dto = new SessaoVotacaoRequestDTO(null);

        SessaoVotacao sessaoSalva = new SessaoVotacao();
        sessaoSalva.setId(UUID.randomUUID());
        sessaoSalva.setDataAbertura(LocalDateTime.now());
        sessaoSalva.setDataFechamento(LocalDateTime.now().plusMinutes(1));

        when(pautaRepository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoRepository.findFirstByPautaId(pautaId)).thenReturn(Optional.empty());
        when(sessaoRepository.save(any(SessaoVotacao.class))).thenReturn(sessaoSalva);

        // Act
        SessaoVotacaoResponseDTO response = service.criarSessaoParaVotacao(pautaId, dto);

        // Assert
        assertNotNull(response);
        ArgumentCaptor<SessaoVotacao> captor = ArgumentCaptor.forClass(SessaoVotacao.class);
        verify(sessaoRepository).save(captor.capture());
        assertTrue(captor.getValue().getDataFechamento().isAfter(LocalDateTime.now()));
    }

    @Test
    @DisplayName("Deve aplicar tempo padrão de 1 minuto quando DTO for nulo")
    void deveAplicarTempoPadraoQuandoDtoForNulo() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        Pauta pauta = new Pauta(pautaId, "Pauta Sem DTO", LocalDateTime.now());

        SessaoVotacao sessaoSalva = new SessaoVotacao();
        sessaoSalva.setId(UUID.randomUUID());
        sessaoSalva.setDataAbertura(LocalDateTime.now());
        sessaoSalva.setDataFechamento(LocalDateTime.now().plusMinutes(1));

        when(pautaRepository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoRepository.findFirstByPautaId(pautaId)).thenReturn(Optional.empty());
        when(sessaoRepository.save(any(SessaoVotacao.class))).thenReturn(sessaoSalva);

        // Act
        SessaoVotacaoResponseDTO response = service.criarSessaoParaVotacao(pautaId, null);

        // Assert
        assertNotNull(response);
        verify(sessaoRepository, times(1)).save(any(SessaoVotacao.class));
    }

    @Test
    @DisplayName("Deve lançar RuntimeException ao tentar criar sessão para pauta inexistente")
    void deveLancarExcecaoAoCriarSessaoParaPautaInexistente() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        when(pautaRepository.findById(pautaId)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.criarSessaoParaVotacao(pautaId, new SessaoVotacaoRequestDTO(5))
        );

        assertEquals("Pauta não encontrada", exception.getMessage());
        verify(sessaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve lançar RuntimeException quando já existir uma sessão para a pauta")
    void deveLancarExcecaoQuandoJaExistirSessaoParaPauta() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        Pauta pauta = new Pauta(pautaId, "Pauta Duplicada", LocalDateTime.now());
        SessaoVotacao sessaoExistente = new SessaoVotacao();

        when(pautaRepository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoRepository.findFirstByPautaId(pautaId)).thenReturn(Optional.of(sessaoExistente));

        // Act & Assert
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.criarSessaoParaVotacao(pautaId, new SessaoVotacaoRequestDTO(5))
        );

        assertEquals("Já existe uma sessão aberta/encerrada para esta pauta.", exception.getMessage());
        verify(sessaoRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve retornar status APROVADA quando votos SIM superarem os votos NAO")
    void deveRetornarStatusAprovada() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        UUID sessaoId = UUID.randomUUID();
        Pauta pauta = new Pauta(pautaId, "Pauta Vencedora", LocalDateTime.now());
        SessaoVotacao sessao = new SessaoVotacao(sessaoId, pauta, LocalDateTime.now(), LocalDateTime.now().plusMinutes(1));

        when(pautaRepository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoRepository.findByPautaId(pautaId)).thenReturn(Optional.of(sessao));
        when(votoRepository.countBySessaoIdAndDecisao(sessaoId, VotoDecisao.SIM)).thenReturn(10L);
        when(votoRepository.countBySessaoIdAndDecisao(sessaoId, VotoDecisao.NAO)).thenReturn(3L);

        // Act
        ResultadoPautaResponseDTO resultado = service.obterResultado(pautaId);

        // Assert
        assertNotNull(resultado);
        assertEquals(pautaId, resultado.pautaId());
        assertEquals(sessaoId, resultado.sessaoId());
        assertEquals(10L, resultado.votosSim());
        assertEquals(3L, resultado.votosNao());
        assertEquals("APROVADA", resultado.resultado());
    }

    @Test
    @DisplayName("Deve retornar status REJEITADA quando votos NAO superarem os votos SIM")
    void deveRetornarStatusRejeitada() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        UUID sessaoId = UUID.randomUUID();
        Pauta pauta = new Pauta(pautaId, "Pauta Rejeitada", LocalDateTime.now());
        SessaoVotacao sessao = new SessaoVotacao(sessaoId, pauta, LocalDateTime.now(), LocalDateTime.now().plusMinutes(1));

        when(pautaRepository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoRepository.findByPautaId(pautaId)).thenReturn(Optional.of(sessao));
        when(votoRepository.countBySessaoIdAndDecisao(sessaoId, VotoDecisao.SIM)).thenReturn(2L);
        when(votoRepository.countBySessaoIdAndDecisao(sessaoId, VotoDecisao.NAO)).thenReturn(8L);

        // Act
        ResultadoPautaResponseDTO resultado = service.obterResultado(pautaId);

        // Assert
        assertEquals("REJEITADA", resultado.resultado());
    }

    @Test
    @DisplayName("Deve retornar status EMPATADA quando votos SIM forem iguais aos votos NAO")
    void deveRetornarStatusEmpatada() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        UUID sessaoId = UUID.randomUUID();
        Pauta pauta = new Pauta(pautaId, "Pauta Empatada", LocalDateTime.now());
        SessaoVotacao sessao = new SessaoVotacao(sessaoId, pauta, LocalDateTime.now(), LocalDateTime.now().plusMinutes(1));

        when(pautaRepository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoRepository.findByPautaId(pautaId)).thenReturn(Optional.of(sessao));
        when(votoRepository.countBySessaoIdAndDecisao(sessaoId, VotoDecisao.SIM)).thenReturn(5L);
        when(votoRepository.countBySessaoIdAndDecisao(sessaoId, VotoDecisao.NAO)).thenReturn(5L);

        // Act
        ResultadoPautaResponseDTO resultado = service.obterResultado(pautaId);

        // Assert
        assertEquals("EMPATADA", resultado.resultado());
    }

    @Test
    @DisplayName("Deve lançar RuntimeException ao obter resultado de pauta inexistente")
    void deveLancarExcecaoAoObterResultadoDePautaInexistente() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        when(pautaRepository.findById(pautaId)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.obterResultado(pautaId)
        );

        assertEquals("Pauta não encontrada", exception.getMessage());
    }

    @Test
    @DisplayName("Deve lançar RuntimeException ao obter resultado de pauta sem sessão")
    void deveLancarExcecaoAoObterResultadoDePautaSemSessao() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        Pauta pauta = new Pauta(pautaId, "Pauta Sem Sessão", LocalDateTime.now());

        when(pautaRepository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoRepository.findByPautaId(pautaId)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.obterResultado(pautaId)
        );

        assertEquals("Sessão de votação não encontrada para esta pauta", exception.getMessage());
    }
}

