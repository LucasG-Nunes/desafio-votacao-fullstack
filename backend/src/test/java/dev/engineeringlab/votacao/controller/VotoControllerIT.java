package dev.engineeringlab.votacao.controller;

import dev.engineeringlab.votacao.config.AbstractIntegrationTest;
import dev.engineeringlab.votacao.domain.Associado;
import dev.engineeringlab.votacao.domain.Pauta;
import dev.engineeringlab.votacao.domain.SessaoVotacao;
import dev.engineeringlab.votacao.facade.CpfValidationFacade;
import dev.engineeringlab.votacao.repository.AssociadoRepository;
import dev.engineeringlab.votacao.repository.PautaRepository;
import dev.engineeringlab.votacao.repository.SessaoVotacaoRepository;
import dev.engineeringlab.votacao.repository.VotoRepository;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.time.LocalDateTime;
import java.util.UUID;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;

class VotoControllerIT extends AbstractIntegrationTest {

    @Autowired
    private PautaRepository pautaRepository;

    @Autowired
    private SessaoVotacaoRepository sessaoVotacaoRepository;

    @Autowired
    private AssociadoRepository associadoRepository;

    @Autowired
    private VotoRepository votoRepository;

    @MockitoBean
    private CpfValidationFacade cpfValidationFacade;

    @BeforeEach
    void setUp() {
        votoRepository.deleteAll();
        sessaoVotacaoRepository.deleteAll();
        pautaRepository.deleteAll();
        associadoRepository.deleteAll();
    }

    @Test
    @DisplayName("POST /api/v1/sessoes/{sessaoId}/votos - Deve registrar voto com sucesso e retornar 201 Created")
    void deveRegistrarVotoComSucesso() {
        doNothing().when(cpfValidationFacade).validarElegibilidadeVoto(anyString());

        Pauta pauta = pautaRepository.save(new Pauta(null, "Pauta para Votação", null));
        SessaoVotacao sessao = new SessaoVotacao(null, pauta, null, LocalDateTime.now().plusMinutes(10));
        sessao = sessaoVotacaoRepository.save(sessao);

        Associado associado = associadoRepository.save(new Associado(null, "12345678901"));

        String payload = String.format("{\"associadoId\": \"%s\", \"decisao\": \"SIM\"}", associado.getId());

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/sessoes/{sessaoId}/votos", sessao.getId())
        .then()
                .statusCode(201)
                .body("id", notNullValue())
                .body("registradoEm", notNullValue());
    }

    @Test
    @DisplayName("POST /api/v1/sessoes/{sessaoId}/votos - Deve retornar 409 Conflict quando o associado tentar votar mais de uma vez na mesma sessão")
    void deveRetornar409QuandoVotoDuplicado() {
        doNothing().when(cpfValidationFacade).validarElegibilidadeVoto(anyString());

        Pauta pauta = pautaRepository.save(new Pauta(null, "Pauta Voto Duplicado", null));
        SessaoVotacao sessao = new SessaoVotacao(null, pauta, null, LocalDateTime.now().plusMinutes(10));
        sessao = sessaoVotacaoRepository.save(sessao);

        Associado associado = associadoRepository.save(new Associado(null, "12345678901"));

        String payload = String.format("{\"associadoId\": \"%s\", \"decisao\": \"SIM\"}", associado.getId());

        // Primeiro voto -> 201 Created
        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/sessoes/{sessaoId}/votos", sessao.getId())
        .then()
                .statusCode(201);

        // Segundo voto na mesma sessão com mesmo associado -> 409 Conflict
        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/sessoes/{sessaoId}/votos", sessao.getId())
        .then()
                .statusCode(409)
                .body("status", equalTo(409))
                .body("erro", equalTo("Conflito de Dados"))
                .body("mensagem", equalTo("Operação negada: Este associado já registrou um voto para esta sessão."));
    }

    @Test
    @DisplayName("POST /api/v1/sessoes/{sessaoId}/votos - Deve retornar 422 Unprocessable Entity quando a sessão estiver encerrada")
    void deveRetornar422QuandoSessaoEstiverEncerrada() {
        doNothing().when(cpfValidationFacade).validarElegibilidadeVoto(anyString());

        Pauta pauta = pautaRepository.save(new Pauta(null, "Pauta Sessão Encerrada", null));
        // Sessão com data de fechamento no passado
        SessaoVotacao sessao = new SessaoVotacao(null, pauta, null, LocalDateTime.now().minusMinutes(5));
        sessao = sessaoVotacaoRepository.save(sessao);

        Associado associado = associadoRepository.save(new Associado(null, "12345678901"));

        String payload = String.format("{\"associadoId\": \"%s\", \"decisao\": \"NAO\"}", associado.getId());

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/sessoes/{sessaoId}/votos", sessao.getId())
        .then()
                .statusCode(422)
                .body("status", equalTo(422))
                .body("mensagem", equalTo("A sessão de votação já está encerrada."));
    }

    @Test
    @DisplayName("POST /api/v1/sessoes/{sessaoId}/votos - Deve retornar 422 quando a sessão não for encontrada")
    void deveRetornar422QuandoSessaoNaoEncontrada() {
        UUID sessaoInexistente = UUID.randomUUID();
        Associado associado = associadoRepository.save(new Associado(null, "12345678901"));

        String payload = String.format("{\"associadoId\": \"%s\", \"decisao\": \"SIM\"}", associado.getId());

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/sessoes/{sessaoId}/votos", sessaoInexistente)
        .then()
                .statusCode(422)
                .body("mensagem", equalTo("Sessão não encontrada"));
    }

    @Test
    @DisplayName("POST /api/v1/sessoes/{sessaoId}/votos - Deve retornar 422 quando o associado não for encontrado")
    void deveRetornar422QuandoAssociadoNaoEncontrado() {
        Pauta pauta = pautaRepository.save(new Pauta(null, "Pauta Associado Inexistente", null));
        SessaoVotacao sessao = new SessaoVotacao(null, pauta, null, LocalDateTime.now().plusMinutes(10));
        sessao = sessaoVotacaoRepository.save(sessao);

        UUID associadoInexistente = UUID.randomUUID();

        String payload = String.format("{\"associadoId\": \"%s\", \"decisao\": \"SIM\"}", associadoInexistente);

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/sessoes/{sessaoId}/votos", sessao.getId())
        .then()
                .statusCode(422)
                .body("mensagem", equalTo("Associado não encontrado"));
    }

    @Test
    @DisplayName("POST /api/v1/sessoes/{sessaoId}/votos - Deve retornar 400 quando o associado for inelegível para votar (UNABLE_TO_VOTE)")
    void deveRetornar400QuandoCpfInelegivel() {
        String cpf = "98765432100";
        doThrow(new IllegalArgumentException("Falha na Votação: O associado do CPF " + cpf + " não possui permissão para votar (UNABLE_TO_VOTE)."))
                .when(cpfValidationFacade).validarElegibilidadeVoto(cpf);

        Pauta pauta = pautaRepository.save(new Pauta(null, "Pauta Inelegível", null));
        SessaoVotacao sessao = new SessaoVotacao(null, pauta, null, LocalDateTime.now().plusMinutes(10));
        sessao = sessaoVotacaoRepository.save(sessao);

        Associado associado = associadoRepository.save(new Associado(null, "98765432100"));

        String payload = String.format("{\"associadoId\": \"%s\", \"decisao\": \"SIM\"}", associado.getId());

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/sessoes/{sessaoId}/votos", sessao.getId())
        .then()
                .statusCode(400)
                .body("status", equalTo(400))
                .body("erro", equalTo("Regra de Negócio Violada"))
                .body("mensagem", containsString("UNABLE_TO_VOTE"));
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '`', textBlock = """
            {"decisao": "SIM"}                                                        | O ID do associado é obrigatório
            {"associadoId": null, "decisao": "SIM"}                                   | O ID do associado é obrigatório
            {"associadoId": "", "decisao": "SIM"}                                     | O ID do associado é obrigatório
            {"associadoId": "0b1f7c1e-6f0e-4a53-9a39-3f1f5f6f7a10"}                   | Decisão é necessária para votar (SIM ou NAO)
            {"associadoId": "0b1f7c1e-6f0e-4a53-9a39-3f1f5f6f7a10", "decisao": null}  | Decisão é necessária para votar (SIM ou NAO)
            """)
    @DisplayName("POST /api/v1/sessoes/{sessaoId}/votos - Deve retornar 400 quando faltar um campo obrigatório")
    void deveRetornar400QuandoFaltarCampoObrigatorio(String payload, String mensagem) {
        verificarVotoRejeitado(payload, "Erro de Validação nos Campos", mensagem);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"associadoId\": \"0b1f7c1e-6f0e-4a53-9a39-3f1f5f6f7a10\", \"decisao\": \"TALVEZ\"}",
            "{\"associadoId\": \"nao-e-uuid\", \"decisao\": \"SIM\"}",
            "{\"associadoId\":"
    })
    @DisplayName("POST /api/v1/sessoes/{sessaoId}/votos - Deve retornar 400 quando o corpo não puder ser lido")
    void deveRetornar400QuandoCorpoForIlegivel(String payload) {
        verificarVotoRejeitado(payload, "Requisição Inválida",
                "O corpo da requisição está ausente, malformado ou tem valores inválidos.");
    }

    private void verificarVotoRejeitado(String payload, String erro, String mensagem) {
        Pauta pauta = pautaRepository.save(new Pauta(null, "Pauta Payload Inválido", null));
        SessaoVotacao sessao = sessaoVotacaoRepository.save(
                new SessaoVotacao(null, pauta, null, LocalDateTime.now().plusMinutes(10)));

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/sessoes/{sessaoId}/votos", sessao.getId())
        .then()
                .statusCode(400)
                .body("timestamp", notNullValue())
                .body("status", equalTo(400))
                .body("erro", equalTo(erro))
                .body("mensagem", equalTo(mensagem))
                .body("caminho", equalTo("/api/v1/sessoes/" + sessao.getId() + "/votos"));
    }
}
