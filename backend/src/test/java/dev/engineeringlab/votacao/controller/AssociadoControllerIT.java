package dev.engineeringlab.votacao.controller;

import dev.engineeringlab.votacao.config.AbstractIntegrationTest;
import dev.engineeringlab.votacao.domain.Associado;
import dev.engineeringlab.votacao.facade.CpfValidationFacade;
import dev.engineeringlab.votacao.repository.AssociadoRepository;
import dev.engineeringlab.votacao.repository.SessaoVotacaoRepository;
import dev.engineeringlab.votacao.repository.VotoRepository;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static io.restassured.RestAssured.given;

class AssociadoControllerIT extends AbstractIntegrationTest {

    @Autowired
    private AssociadoRepository associadoRepository;

    @Autowired
    private VotoRepository votoRepository;

    @Autowired
    private SessaoVotacaoRepository sessaoVotacaoRepository;

    @MockitoBean
    private CpfValidationFacade cpfValidationFacade;

    @BeforeEach
    void setUp() {
        votoRepository.deleteAll();
        sessaoVotacaoRepository.deleteAll();
        associadoRepository.deleteAll();
    }

    @Test
    @DisplayName("POST /api/v1/associado - Deve cadastrar associado e retornar 201 Created quando CPF for elegível")
    void deveCriarAssociadoComSucesso() {
        doNothing().when(cpfValidationFacade).validarElegibilidadeVoto(anyString());

        String payload = "{\"cpf\": \"12345678901\"}";

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/associado")
        .then()
                .statusCode(201)
                .body("id", notNullValue())
                .body("cpf", equalTo("12345678901"));
    }

    @Test
    @DisplayName("POST /api/v1/associado - Deve retornar 409 Conflict ao tentar cadastrar associado com CPF duplicado")
    void deveRetornar409QuandoCpfJaExistente() {
        doNothing().when(cpfValidationFacade).validarElegibilidadeVoto(anyString());

        Associado associado = new Associado();
        associado.setCpf("12345678901");
        associadoRepository.save(associado);

        String payload = "{\"cpf\": \"12345678901\"}";

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/associado")
        .then()
                .statusCode(409)
                .body("status", equalTo(409))
                .body("erro", equalTo("Conflito de Dados"));
    }

    @Test
    @DisplayName("POST /api/v1/associado - Deve retornar 400 Bad Request quando CPF for inelegível para votação")
    void deveRetornar400QuandoCpfInelegivel() {
        String cpf = "99999999999";
        doThrow(new IllegalArgumentException("Falha na Votação: O associado do CPF " + cpf + " não possui permissão para votar (UNABLE_TO_VOTE)."))
                .when(cpfValidationFacade).validarElegibilidadeVoto(cpf);

        String payload = "{\"cpf\": \"" + cpf + "\"}";

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/associado")
        .then()
                .statusCode(400)
                .body("status", equalTo(400))
                .body("erro", equalTo("Regra de Negócio Violada"))
                .body("mensagem", containsString("UNABLE_TO_VOTE"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{}", "{\"cpf\": null}"})
    @DisplayName("POST /api/v1/associado - Deve retornar 400 quando o CPF não for informado")
    void deveRetornar400QuandoCpfNaoInformado(String payload) {
        verificarCpfRejeitado(payload, "O CPF é obrigatório");
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "   ", "123", "123456789012", "1234567890A", "123.456.789-01"})
    @DisplayName("POST /api/v1/associado - Deve retornar 400 quando o CPF estiver em branco ou fora do padrão")
    void deveRetornar400QuandoCpfForaDoPadrao(String cpf) {
        verificarCpfRejeitado("{\"cpf\": \"" + cpf + "\"}", "O CPF deve ter 11 dígitos numéricos");
    }

    private void verificarCpfRejeitado(String payload, String mensagem) {
        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/associado")
        .then()
                .statusCode(400)
                .body("timestamp", notNullValue())
                .body("status", equalTo(400))
                .body("erro", equalTo("Erro de Validação nos Campos"))
                .body("mensagem", equalTo(mensagem))
                .body("caminho", equalTo("/api/v1/associado"));

        verifyNoInteractions(cpfValidationFacade);
        assertEquals(0, associadoRepository.count());
    }
}
