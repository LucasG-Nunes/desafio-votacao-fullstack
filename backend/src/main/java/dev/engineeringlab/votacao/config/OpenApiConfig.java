package dev.engineeringlab.votacao.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

/**
 * A URL relativa faz o "Try it out" do Swagger chamar o mesmo domínio e protocolo abertos no navegador.
 * Sem ela, o Springdoc anuncia o endereço HTTP interno da EC2, que o navegador bloqueia em páginas HTTPS.
 */
@Configuration
@OpenAPIDefinition(servers = @Server(url = "/", description = "Servidor atual"))
public class OpenApiConfig {
}
