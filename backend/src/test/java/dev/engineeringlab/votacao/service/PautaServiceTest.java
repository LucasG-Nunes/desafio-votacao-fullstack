package dev.engineeringlab.votacao.service;

import dev.engineeringlab.votacao.domain.Pauta;
import dev.engineeringlab.votacao.domain.SessaoVotacao;
import dev.engineeringlab.votacao.dto.request.PautaRequestDTO;
import dev.engineeringlab.votacao.dto.response.PautaDetalheResponseDTO;
import dev.engineeringlab.votacao.dto.response.PautaResponseDTO;
import dev.engineeringlab.votacao.repository.PautaRepository;
import dev.engineeringlab.votacao.repository.SessaoVotacaoRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PautaServiceTest {

    @Mock
    private PautaRepository repository;

    @Mock
    private SessaoVotacaoRepository sessaoVotacaoRepository;

    @InjectMocks
    private PautaService service;

    @Test
    @DisplayName("Deve criar uma nova pauta com sucesso")
    void deveCriarPautaComSucesso() {
        // Arrange
        PautaRequestDTO dto = new PautaRequestDTO("Nova Pauta de Teste");
        UUID idEsperado = UUID.randomUUID();
        LocalDateTime agora = LocalDateTime.now();

        Pauta pautaSalva = new Pauta();
        pautaSalva.setId(idEsperado);
        pautaSalva.setDescricao(dto.descricao());
        pautaSalva.setCriadaEm(agora);

        when(repository.save(any(Pauta.class))).thenReturn(pautaSalva);

        // Act
        PautaResponseDTO response = service.criar(dto);

        // Assert
        assertNotNull(response);
        assertEquals(idEsperado, response.id());
        assertEquals("Nova Pauta de Teste", response.descricao());
        assertEquals(agora, response.criadoEm());
        verify(repository, times(1)).save(any(Pauta.class));
    }

    @Test
    @DisplayName("Deve buscar detalhes da pauta com sessão aberta")
    void deveBuscarDetalhesComSessaoAberta() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        UUID sessaoId = UUID.randomUUID();
        LocalDateTime dataFechamentoFutura = LocalDateTime.now().plusMinutes(15);

        Pauta pauta = new Pauta();
        pauta.setId(pautaId);
        pauta.setDescricao("Pauta com Sessão Aberta");
        pauta.setCriadaEm(LocalDateTime.now().minusMinutes(5));

        SessaoVotacao sessao = new SessaoVotacao();
        sessao.setId(sessaoId);
        sessao.setPauta(pauta);
        sessao.setDataFechamento(dataFechamentoFutura);

        when(repository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoVotacaoRepository.findFirstByPautaId(pautaId)).thenReturn(Optional.of(sessao));

        // Act
        PautaDetalheResponseDTO response = service.buscarDetalhesPorId(pautaId);

        // Assert
        assertNotNull(response);
        assertEquals(pautaId, response.id());
        assertEquals("Pauta com Sessão Aberta", response.descricao());
        assertNotNull(response.sessao());
        assertEquals(sessaoId, response.sessao().id());
        assertTrue(response.sessao().aberta());
        assertEquals(dataFechamentoFutura, response.sessao().dataFechamento());
    }

    @Test
    @DisplayName("Deve buscar detalhes da pauta com sessão encerrada")
    void deveBuscarDetalhesComSessaoEncerrada() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        UUID sessaoId = UUID.randomUUID();
        LocalDateTime dataFechamentoPassada = LocalDateTime.now().minusMinutes(10);

        Pauta pauta = new Pauta();
        pauta.setId(pautaId);
        pauta.setDescricao("Pauta com Sessão Encerrada");
        pauta.setCriadaEm(LocalDateTime.now().minusMinutes(20));

        SessaoVotacao sessao = new SessaoVotacao();
        sessao.setId(sessaoId);
        sessao.setPauta(pauta);
        sessao.setDataFechamento(dataFechamentoPassada);

        when(repository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoVotacaoRepository.findFirstByPautaId(pautaId)).thenReturn(Optional.of(sessao));

        // Act
        PautaDetalheResponseDTO response = service.buscarDetalhesPorId(pautaId);

        // Assert
        assertNotNull(response);
        assertNotNull(response.sessao());
        assertFalse(response.sessao().aberta());
    }

    @Test
    @DisplayName("Deve buscar detalhes da pauta sem sessão vinculada")
    void deveBuscarDetalhesSemSessao() {
        // Arrange
        UUID pautaId = UUID.randomUUID();

        Pauta pauta = new Pauta();
        pauta.setId(pautaId);
        pauta.setDescricao("Pauta Sem Sessão");
        pauta.setCriadaEm(LocalDateTime.now());

        when(repository.findById(pautaId)).thenReturn(Optional.of(pauta));
        when(sessaoVotacaoRepository.findFirstByPautaId(pautaId)).thenReturn(Optional.empty());

        // Act
        PautaDetalheResponseDTO response = service.buscarDetalhesPorId(pautaId);

        // Assert
        assertNotNull(response);
        assertEquals(pautaId, response.id());
        assertNull(response.sessao());
    }

    @Test
    @DisplayName("Deve lançar RuntimeException ao buscar detalhes de pauta inexistente")
    void deveLancarExcecaoQuandoPautaNaoEncontrada() {
        // Arrange
        UUID pautaId = UUID.randomUUID();
        when(repository.findById(pautaId)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.buscarDetalhesPorId(pautaId)
        );

        assertEquals("Pauta não encontrada", exception.getMessage());
        verify(sessaoVotacaoRepository, never()).findFirstByPautaId(any());
    }

    @Test
    @DisplayName("Deve retornar todas as pautas cadastradas")
    void deveBuscarTodasPautas() {
        // Arrange
        Pauta pauta1 = new Pauta(UUID.randomUUID(), "Pauta 1", LocalDateTime.now());
        Pauta pauta2 = new Pauta(UUID.randomUUID(), "Pauta 2", LocalDateTime.now());
        when(repository.findAll()).thenReturn(List.of(pauta1, pauta2));

        // Act
        List<PautaResponseDTO> pautas = service.buscarPautas();

        // Assert
        assertEquals(2, pautas.size());
        assertEquals(pauta1.getId(), pautas.get(0).id());
        assertEquals("Pauta 1", pautas.get(0).descricao());
        assertEquals(pauta1.getCriadaEm(), pautas.get(0).criadoEm());
        verify(repository, times(1)).findAll();
    }
}

