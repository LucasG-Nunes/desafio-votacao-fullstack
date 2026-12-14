package dev.engineeringlab.votacao.facade;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

@Component
@Slf4j
public class CpfValidationFacade {

    private final RestClient restClient;

    @Autowired
    public CpfValidationFacade(
            @Value("${external.cpf-validator.url:http://localhost:8080/external/cpf}") String baseUrl) {
        this(RestClient.builder().baseUrl(baseUrl).build());
    }

    public CpfValidationFacade(RestClient restClient) {
        this.restClient = restClient;
    }

    public void validarElegibilidadeVoto(String cpf) {
        try {
            CpfStatusResponseDTO response = restClient.get()
                    .uri("/{cpf}", cpf)
                    .retrieve()
                    .body(CpfStatusResponseDTO.class);

            if (response == null || "UNABLE_TO_VOTE".equalsIgnoreCase(response.status())) {
                throw new IllegalArgumentException("Falha na Votação: O associado do CPF " + cpf + " não possui permissão para votar (UNABLE_TO_VOTE).");
            }
            log.info("Validado com sucesso, cpf:" + response.status());
        } catch (HttpClientErrorException.NotFound e) {
            throw new IllegalArgumentException("Falha na Validação: O CPF " + cpf + " não é válido no sistema externo (404).");

        } catch (IllegalArgumentException e) {
            throw e;

        } catch (Exception e) {
            throw new RuntimeException("Sistema de validação de CPF indisponível no momento.", e);
        }
    }
}