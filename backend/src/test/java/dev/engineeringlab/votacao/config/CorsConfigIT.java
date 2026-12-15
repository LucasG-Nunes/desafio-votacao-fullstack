package dev.engineeringlab.votacao.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.equalTo;

@TestPropertySource(properties = "APP_CORS_ALLOWED_ORIGINS=https://app.exemplo.com, https://admin.exemplo.com")
class CorsConfigIT extends AbstractIntegrationTest {

    @ParameterizedTest
    @ValueSource(strings = {"https://app.exemplo.com", "https://admin.exemplo.com"})
    @DisplayName("Deve permitir todas as origens configuradas em APP_CORS_ALLOWED_ORIGINS")
    void devePermitirOrigensConfiguradas(String origem) {
        given()
                .header("Origin", origem)
                .header("Access-Control-Request-Method", "POST")
        .when()
                .options("/api/v1/pautas")
        .then()
                .statusCode(200)
                .header("Access-Control-Allow-Origin", equalTo(origem));
    }

    @Test
    @DisplayName("Deve rejeitar origem que não foi configurada, inclusive a padrão de desenvolvimento")
    void deveRejeitarOrigemNaoConfigurada() {
        given()
                .header("Origin", "http://localhost:5173")
                .header("Access-Control-Request-Method", "POST")
        .when()
                .options("/api/v1/pautas")
        .then()
                .statusCode(403);
    }
}
