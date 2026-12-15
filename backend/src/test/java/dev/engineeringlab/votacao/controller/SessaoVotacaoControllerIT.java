package dev.engineeringlab.votacao.controller;

import dev.engineeringlab.votacao.config.AbstractIntegrationTest;
import dev.engineeringlab.votacao.domain.Associado;
import dev.engineeringlab.votacao.domain.Pauta;
import dev.engineeringlab.votacao.domain.SessaoVotacao;
import dev.engineeringlab.votacao.domain.Voto;
import dev.engineeringlab.votacao.dto.VotoDecisao;
import dev.engineeringlab.votacao.repository.AssociadoRepository;
import dev.engineeringlab.votacao.repository.PautaRepository;
import dev.engineeringlab.votacao.repository.SessaoVotacaoRepository;
import dev.engineeringlab.votacao.repository.VotoRepository;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.UUID;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

class SessaoVotacaoControllerIT extends AbstractIntegrationTest {

    @Autowired
    private PautaRepository pautaRepository;

    @Autowired
    private SessaoVotacaoRepository sessaoVotacaoRepository;

    @Autowired
    private VotoRepository votoRepository;

    @Autowired
    private AssociadoRepository associadoRepository;

    @BeforeEach
    void setUp() {
        votoRepository.deleteAll();
        sessaoVotacaoRepository.deleteAll();
        pautaRepository.deleteAll();
        associadoRepository.deleteAll();
    }

    @Test
    @DisplayName("POST /api/v1/pautas/{pautaId}/sessoes - Deve abrir sessão com tempo customizado e retornar 201 Created")
    void deveCriarSessaoComTempoCustomizado() {
        Pauta pauta = new Pauta();
        pauta.setDescricao("Pauta Sessão Customizada");
        Pauta pautaSalva = pautaRepository.save(pauta);

        String payload = "{\"tempoMinutos\": 5}";

        given()
                .contentType(ContentType.JSON)
                .body(payload)
        .when()
                .post("/api/v1/pautas/{pautaId}/sessoes", pautaSalva.getId())
        .then()
                .statusCode(201)
                .body("id", notNullValue())
                .body("dataAbertura", notNullValue())
                .body("dataFechamento", notNullValue());
    }

    @Test
    @DisplayName("POST /api/v1/pautas/{pautaId}/sessoes - Deve abrir sessão com tempo padrão de 1 minuto sem body informado")
    void deveCriarSessaoComTempoPadraoQuandoSemBody() {
        Pauta pauta = new Pauta();
        pauta.setDescricao("Pauta Sessão Padrão");
        Pauta pautaSalva = pautaRepository.save(pauta);

        given()
                .contentType(ContentType.JSON)
        .when()
                .post("/api/v1/pautas/{pautaId}/sessoes", pautaSalva.getId())
        .then()
                .statusCode(201)
                .body("id", notNullValue())
                .body("dataAbertura", notNullValue())
                .body("dataFechamento", notNullValue());
    }

    @Test
    @DisplayName("POST /api/v1/pautas/{pautaId}/sessoes - Deve retornar 422 quando pauta não existir")
    void deveRetornar422AoCriarSessaoParaPautaInexistente() {
        UUID idInexistente = UUID.randomUUID();

        given()
                .contentType(ContentType.JSON)
                .body("{\"tempoMinutos\": 2}")
        .when()
                .post("/api/v1/pautas/{pautaId}/sessoes", idInexistente)
        .then()
                .statusCode(422)
                .body("mensagem", equalTo("Pauta não encontrada"));
    }

    @Test
    @DisplayName("POST /api/v1/pautas/{pautaId}/sessoes - Deve retornar 422 ao tentar abrir segunda sessão para a mesma pauta")
    void deveRetornar422AoTentarAbrirSegundaSessao() {
        Pauta pauta = new Pauta();
        pauta.setDescricao("Pauta Sessão Única");
        Pauta pautaSalva = pautaRepository.save(pauta);

        SessaoVotacao sessao = new SessaoVotacao();
        sessao.setPauta(pautaSalva);
        sessao.setDataFechamento(LocalDateTime.now().plusMinutes(5));
        sessaoVotacaoRepository.save(sessao);

        given()
                .contentType(ContentType.JSON)
                .body("{\"tempoMinutos\": 5}")
        .when()
                .post("/api/v1/pautas/{pautaId}/sessoes", pautaSalva.getId())
        .then()
                .statusCode(422)
                .body("mensagem", equalTo("Já existe uma sessão aberta/encerrada para esta pauta."));
    }

    @Test
    @DisplayName("GET /api/v1/pautas/{pautaId}/resultados - Deve retornar 200 OK com a apuração dos votos")
    void deveObterResultadoDaVotacaoComSucesso() {
        Pauta pauta = new Pauta();
        pauta.setDescricao("Pauta com Resultado");
        Pauta pautaSalva = pautaRepository.save(pauta);

        SessaoVotacao sessao = new SessaoVotacao();
        sessao.setPauta(pautaSalva);
        sessao.setDataFechamento(LocalDateTime.now().plusMinutes(10));
        SessaoVotacao sessaoSalva = sessaoVotacaoRepository.save(sessao);

        Associado associado1 = new Associado();
        associado1.setCpf("11111111111");
        associadoRepository.save(associado1);

        Associado associado2 = new Associado();
        associado2.setCpf("22222222222");
        associadoRepository.save(associado2);

        Voto voto1 = new Voto();
        voto1.setSessao(sessaoSalva);
        voto1.setAssociado(associado1);
        voto1.setDecisao(VotoDecisao.SIM);
        votoRepository.save(voto1);

        Voto voto2 = new Voto();
        voto2.setSessao(sessaoSalva);
        voto2.setAssociado(associado2);
        voto2.setDecisao(VotoDecisao.SIM);
        votoRepository.save(voto2);

        given()
                .contentType(ContentType.JSON)
        .when()
                .get("/api/v1/pautas/{pautaId}/resultados", pautaSalva.getId())
        .then()
                .statusCode(200)
                .body("pautaId", equalTo(pautaSalva.getId().toString()))
                .body("sessaoId", equalTo(sessaoSalva.getId().toString()))
                .body("votosSim", equalTo(2))
                .body("votosNao", equalTo(0))
                .body("resultado", equalTo("APROVADA"));
    }

    @Test
    @DisplayName("GET /api/v1/pautas/{pautaId}/resultados - Deve retornar 422 quando a pauta não tiver sessão de votação")
    void deveRetornar422QuandoPautaNaoTiverSessao() {
        Pauta pauta = new Pauta();
        pauta.setDescricao("Pauta Sem Sessão Registrada");
        Pauta pautaSalva = pautaRepository.save(pauta);

        given()
                .contentType(ContentType.JSON)
        .when()
                .get("/api/v1/pautas/{pautaId}/resultados", pautaSalva.getId())
        .then()
                .statusCode(422)
                .body("mensagem", equalTo("Sessão de votação não encontrada para esta pauta"));
    }
}

