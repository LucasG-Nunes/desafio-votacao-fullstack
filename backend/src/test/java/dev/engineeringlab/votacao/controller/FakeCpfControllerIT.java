package dev.engineeringlab.votacao.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.hamcrest.Matchers.anyOf;
import static org.hamcrest.Matchers.equalTo;

@WebMvcTest(FakeCpfController.class)
@DisplayName("Testes Web (MockMvc) - FakeCpfController")
class FakeCpfControllerIT {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("GET /external/cpf/{cpf} - Deve retornar 200 e status ABLE_TO_VOTE ou UNABLE_TO_VOTE para CPF válido")
    void deveRetornarStatusAleatorioParaCpfValido() throws Exception {
        mockMvc.perform(get("/external/cpf/12345678901"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", anyOf(equalTo("ABLE_TO_VOTE"), equalTo("UNABLE_TO_VOTE"))));
    }

    @Test
    @DisplayName("GET /external/cpf/{cpf} - Deve retornar 404 Not Found quando CPF tiver menos de 11 dígitos")
    void deveRetornar404ParaCpfComMenosDe11Digitos() throws Exception {
        mockMvc.perform(get("/external/cpf/1234567890"))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /external/cpf/{cpf} - Deve retornar 404 Not Found quando CPF tiver mais de 11 dígitos")
    void deveRetornar404ParaCpfComMaisDe11Digitos() throws Exception {
        mockMvc.perform(get("/external/cpf/123456789012"))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /external/cpf/{cpf} - Deve retornar 404 Not Found quando CPF contiver caracteres não numéricos")
    void deveRetornar404ParaCpfComLetras() throws Exception {
        mockMvc.perform(get("/external/cpf/1234567890A"))
                .andExpect(status().isNotFound());
    }
}