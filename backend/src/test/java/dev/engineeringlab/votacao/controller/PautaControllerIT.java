package dev.engineeringlab.votacao.controller;

import dev.engineeringlab.votacao.config.AbstractIntegrationTest;
import dev.engineeringlab.votacao.domain.Pauta;
import dev.engineeringlab.votacao.repository.PautaRepository;
import dev.engineeringlab.votacao.repository.SessaoVotacaoRepository;
import dev.engineeringlab.votacao.repository.VotoRepository;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.UUID;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

class PautaControllerIT extends AbstractIntegrationTest {

    @Autowired
    private PautaRepository pautaRepository;

    @Autowired
    private SessaoVotacaoRepository sessaoVotacaoRepository;

    @Autowired
    private VotoRepository votoRepository;

    @BeforeEach
    void setUp() {
        votoRepository.deleteAll();
        sessaoVotacaoRepository.deleteAll();
        pautaRepository.deleteAll();
    }

    @Test
    @DisplayName("POST /api/v1/pautas - Deve cadastrar uma nova pauta e retornar 201 Created")
    void deveCriarPautaComSucesso() {
        String payload = "{\"descricao\": \"Nova Pauta para Votação\"}";

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/pautas")
        .then()
                .statusCode(201)
                .body("id", notNullValue())
                .body("descricao", equalTo("Nova Pauta para Votação"))
                .body("criadoEm", notNullValue());
    }

    @Test
    @DisplayName("POST /api/v1/pautas - Deve retornar 400 Bad Request ao tentar criar pauta com descrição em branco")
    void deveRetornar400AoCriarPautaComDescricaoEmBranco() {
        String payload = "{\"descricao\": \"\"}";

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/pautas")
        .then()
                .statusCode(400)
                .body("status", equalTo(400))
                .body("erro", equalTo("Erro de Validação nos Campos"))
                .body("mensagem", equalTo("A descrição da pauta não pode estar em branco"));
    }

    @Test
    @DisplayName("GET /api/v1/pautas - Deve retornar 200 OK e a lista de pautas cadastradas")
    void deveListarPautasCadastradas() {
        Pauta pauta = new Pauta();
        pauta.setDescricao("Pauta Listagem");
        pautaRepository.save(pauta);

        given()
                .contentType(ContentType.JSON)
        .when()
                .get("/api/v1/pautas")
        .then()
                .statusCode(200)
                .body("size()", greaterThanOrEqualTo(1))
                .body("[0].descricao", equalTo("Pauta Listagem"))
                .body("[0].criadoEm", notNullValue());
    }

    @Test
    @DisplayName("GET /api/v1/pautas/{pautaId} - Deve retornar 200 OK com os detalhes da pauta")
    void deveBuscarDetalhesDaPautaPorId() {
        Pauta pauta = new Pauta();
        pauta.setDescricao("Pauta Detalhada");
        Pauta pautaSalva = pautaRepository.save(pauta);

        given()
                .contentType(ContentType.JSON)
        .when()
                .get("/api/v1/pautas/{pautaId}", pautaSalva.getId())
        .then()
                .statusCode(200)
                .body("id", equalTo(pautaSalva.getId().toString()))
                .body("descricao", equalTo("Pauta Detalhada"));
    }

    @Test
    @DisplayName("GET /api/v1/pautas/{pautaId} - Deve retornar 422 Unprocessable Entity quando pauta não existir")
    void deveRetornar422QuandoPautaNaoEncontrada() {
        UUID idInexistente = UUID.randomUUID();

        given()
                .contentType(ContentType.JSON)
        .when()
                .get("/api/v1/pautas/{pautaId}", idInexistente)
        .then()
                .statusCode(422)
                .body("status", equalTo(422))
                .body("mensagem", equalTo("Pauta não encontrada"));
    }
}

