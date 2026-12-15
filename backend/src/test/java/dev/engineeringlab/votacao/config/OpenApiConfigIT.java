package dev.engineeringlab.votacao.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.equalTo;

class OpenApiConfigIT extends AbstractIntegrationTest {

    @Test
    @DisplayName("Deve anunciar URL relativa para o Swagger usar o mesmo domínio aberto no navegador")
    void deveAnunciarServidorRelativo() {
        given()
        .when()
                .get("/v3/api-docs")
        .then()
                .statusCode(200)
                .body("servers.url", contains("/"));
    }

    @Test
    @DisplayName("Deve respeitar o endereço público informado pelo proxy")
    void deveRespeitarCabecalhosDoProxy() {
        // Mesma origem do endereço público: só é aceita se o backend considerar os cabeçalhos X-Forwarded-*
        given()
                .header("Origin", "https://app.exemplo.com")
                .header("X-Forwarded-Proto", "https")
                .header("X-Forwarded-Host", "app.exemplo.com")
        .when()
                .get("/v3/api-docs")
        .then()
                .statusCode(200)
                .body("servers[0].url", equalTo("/"));
    }
}
