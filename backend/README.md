# Backend

API REST para gerenciar pautas, sessões de votação, associados e votos. Faz parte do projeto [Votação Cooperativa](../README.md).

- [Stack](#stack)
- [Como rodar](#como-rodar)
- [Configuração](#configuração)
- [Arquitetura](#arquitetura)
- [Regras de negócio](#regras-de-negócio)
- [API](#api)
- [Banco de dados](#banco-de-dados)
- [Testes](#testes)
- [Imagem Docker](#imagem-docker)
- [Desempenho](#desempenho)

## Stack

| Tecnologia | Versão |
| --- | --- |
| Java | 21 |
| Spring Boot (Web MVC, Data JPA, Validation, Flyway) | 4.1.1 |
| Gradle (via wrapper) | 9.8.0 |
| PostgreSQL | 15 |
| Springdoc OpenAPI | 3.1.0 |
| Testcontainers | 1.19.7 |
| REST Assured | 6.0.0 |

O Lombok reduz o código repetitivo das entidades e da injeção por construtor.

## Como rodar

Você precisa do JDK 21 e do Docker.

**1. Suba o PostgreSQL**, na raiz do repositório:

```bash
docker compose up -d postgres
```

**2. Rode a aplicação**, na pasta `backend`:

```bash
./gradlew bootRun
```

A API responde em <http://localhost:8080>. O Flyway cria as tabelas na primeira execução.

## Configuração

Os padrões atendem ao ambiente local. Em outros ambientes, defina as variáveis:

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/votacao_db` | URL JDBC do banco |
| `SPRING_DATASOURCE_USERNAME` | `votacao_user` | Usuário do banco |
| `SPRING_DATASOURCE_PASSWORD` | Senha do ambiente local | Troque fora do ambiente local |
| `SERVER_PORT` | `8080` | Porta HTTP |
| `APP_CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Origens liberadas, separadas por vírgula |
| `EXTERNAL_CPF_VALIDATOR_URL` | `http://localhost:<porta>/external/cpf` | Serviço de validação de CPF |

## Arquitetura

Arquitetura em camadas, com dependências em um só sentido:

```mermaid
flowchart LR
    cliente(["Cliente HTTP"]) --> controller["controller"]
    controller --> service["service"]
    service --> repository["repository"]
    repository --> banco[("PostgreSQL")]
    service --> facade["facade<br/>CpfValidationFacade"]
    facade -->|"HTTP"| fake["FakeCpfController<br/>simula o serviço externo"]
```

```text
src/main/java/dev/engineeringlab/votacao/
├── config/       CORS e OpenAPI
├── controller/   Endpoints REST e o simulador de CPF
├── domain/       Entidades JPA
├── dto/          Contratos de entrada (request) e saída (response)
├── exception/    Tratamento global de erros
├── facade/       Cliente do serviço de validação de CPF
├── repository/   Acesso a dados com Spring Data JPA
└── service/      Regras de negócio
src/main/resources/
├── application.yaml
└── db/migration/ Migrations do Flyway
```

As entidades não saem pela API: os serviços as convertem em DTOs, que são `records` imutáveis.

## Regras de negócio

| Regra | Onde é garantida |
| --- | --- |
| A descrição da pauta é obrigatória | Validação no `PautaRequestDTO` |
| O CPF tem exatamente 11 dígitos, sem pontuação | Validação no `AssociadoRequestDTO` |
| O voto exige associado e decisão (`SIM` ou `NAO`) | Validação no `VotoRequestDTO` |
| A sessão dura `tempoMinutos`, ou **1 minuto** se não for informado | `SessaoVotacaoService` |
| Cada pauta tem no máximo uma sessão, mesmo depois de encerrada | `SessaoVotacaoService` |
| Não se vota em sessão encerrada | `VotoService`, pelo relógio do servidor |
| Cada associado vota **uma vez por sessão** | Constraint `uk_sessao_associado` no banco |
| Cada CPF é cadastrado uma única vez | Constraint única em `associado.cpf` |
| O CPF precisa estar apto, ao cadastrar e ao votar | `CpfValidationFacade` |

Como uma pauta só tem uma sessão, um voto por sessão equivale a um voto por pauta.

**Apuração.** O resultado é `APROVADA` quando há mais votos `SIM`, `REJEITADA` quando há mais `NAO` e `EMPATADA` em caso de empate, inclusive sem votos. O endpoint também responde com a sessão aberta e, nesse caso, traz a contagem parcial.

### Validação de CPF

São duas peças:

- **`CpfValidationFacade`** é o cliente HTTP. Ela consulta o serviço e traduz as respostas em erros da aplicação.
- **`FakeCpfController`** (`GET /external/cpf/{cpf}`) simula o serviço externo dentro da própria aplicação.

**O resultado é aleatório de propósito**, como pede o [enunciado](../docs/desafio.md). Cada chamada sorteia de novo, então o mesmo CPF pode ser recusado agora e aceito depois:

| CPF recebido | Resposta do simulador | Resposta da API de negócio |
| --- | --- | --- |
| 11 dígitos, sorteado como apto | `200 {"status": "ABLE_TO_VOTE"}` | Segue o fluxo |
| 11 dígitos, sorteado como inapto | `200 {"status": "UNABLE_TO_VOTE"}` | `400` |
| Fora do formato de 11 dígitos | `404` | `400` |
| Serviço fora do ar | — | `422` |

No cadastro, um CPF fora do formato é recusado pela própria API, antes de consultar o simulador. Nenhum dos dois confere os dígitos verificadores. Para usar um serviço real com o mesmo contrato, mude `EXTERNAL_CPF_VALIDATOR_URL`.

## API

Com a aplicação no ar:

- **Swagger UI:** <http://localhost:8080/swagger-ui/index.html>
- **OpenAPI em JSON:** <http://localhost:8080/v3/api-docs>

| Método | Caminho | Descrição | Sucesso |
| --- | --- | --- | --- |
| `POST` | `/api/v1/associado` | Cadastra um associado | `201` |
| `GET` | `/api/v1/pautas` | Lista as pautas | `200` |
| `POST` | `/api/v1/pautas` | Cria uma pauta | `201` |
| `GET` | `/api/v1/pautas/{pautaId}` | Detalha a pauta e a sua sessão | `200` |
| `POST` | `/api/v1/pautas/{pautaId}/sessoes` | Abre a sessão de votação | `201` |
| `GET` | `/api/v1/pautas/{pautaId}/resultados` | Apura os votos | `200` |
| `POST` | `/api/v1/sessoes/{sessaoId}/votos` | Registra um voto | `201` |
| `GET` | `/external/cpf/{cpf}` | Simulador de validação de CPF | `200` |

### Exemplo completo

Troque os valores entre `<>` pelos `id` de cada resposta:

```bash
# 1. Cadastrar o associado. Se vier UNABLE_TO_VOTE, repita
curl -X POST http://localhost:8080/api/v1/associado \
  -H "Content-Type: application/json" -d '{"cpf": "12345678901"}'

# 2. Criar a pauta
curl -X POST http://localhost:8080/api/v1/pautas \
  -H "Content-Type: application/json" -d '{"descricao": "Aprovar o orçamento anual"}'

# 3. Abrir a sessão por 5 minutos. Sem corpo, dura 1 minuto
curl -X POST http://localhost:8080/api/v1/pautas/<PAUTA_ID>/sessoes \
  -H "Content-Type: application/json" -d '{"tempoMinutos": 5}'

# 4. Votar. O CPF é sorteado de novo aqui
curl -X POST http://localhost:8080/api/v1/sessoes/<SESSAO_ID>/votos \
  -H "Content-Type: application/json" \
  -d '{"associadoId": "<ASSOCIADO_ID>", "decisao": "SIM"}'

# 5. Apurar
curl http://localhost:8080/api/v1/pautas/<PAUTA_ID>/resultados
```

Os comandos usam a sintaxe do Bash. No Windows, use o Git Bash ou o Swagger UI.

### Erros

Todos seguem o mesmo formato, definido no `GlobalExceptionHandler`:

```json
{
  "timestamp": "2026-01-15T10:30:00",
  "status": 409,
  "erro": "Conflito de Dados",
  "mensagem": "Este CPF já está cadastrado.",
  "caminho": "/api/v1/associado"
}
```

| Status | Quando acontece |
| --- | --- |
| `400` | Campo ausente ou fora do formato, corpo ilegível ou associado inapto a votar |
| `409` | CPF já cadastrado ou voto repetido |
| `422` | Pauta, sessão ou associado inexistente, sessão encerrada, pauta que já tem sessão ou validador fora do ar |

### Versionamento

A versão fica na URL (`/api/v1`). Mudanças compatíveis, como um campo novo na resposta, entram na versão atual. Uma mudança que quebre clientes criaria `/api/v2`, com as duas convivendo até a migração.

### Funcionamento atrás do CloudFront

Em produção, o navegador usa HTTPS e o CloudFront fala com a EC2 em HTTP. Duas configurações evitam que o Swagger aponte para o endereço interno, o que o navegador bloquearia como conteúdo misto:

- **`OpenApiConfig`** declara o servidor como `"/"`. O "Try it out" chama o mesmo domínio e protocolo da página aberta.
- **`server.forward-headers-strategy: framework`** faz o Spring considerar os cabeçalhos `X-Forwarded-*` enviados pelo proxy.

## Banco de dados

O diagrama entidade-relacionamento está no [README principal](../README.md#banco-de-dados).

As mudanças de esquema são feitas com Flyway, em `src/main/resources/db/migration`. O Hibernate só valida o mapeamento (`ddl-auto: validate`) e não altera tabelas. Para evoluir o esquema, crie um arquivo novo, como `V1.1.0__descricao.sql`, e **nunca edite uma migration já aplicada**: o Flyway confere o checksum e a aplicação não sobe.

## Testes

```bash
./gradlew test
```

O Docker precisa estar no ar, mas não é preciso subir o banco: os testes criam o próprio PostgreSQL.

| Tipo | Arquivos | Como funciona |
| --- | --- | --- |
| Unitários | `*Test.java` | Serviços e Facade, com dependências simuladas |
| Integração | `*IT.java` | Aplicação completa, com REST Assured e PostgreSQL 15 via Testcontainers. A Facade é simulada onde o sorteio atrapalharia |

O relatório fica em `build/reports/tests/test/index.html`.

## Imagem Docker

```bash
docker build -t votacao-backend .
```

O [`Dockerfile`](Dockerfile) tem dois estágios: um compila com o JDK 21 e o outro leva só o JRE e o JAR. O processo roda com um usuário sem privilégios, e as dependências ficam em uma camada de cache própria.

Para rodar a imagem com o banco, use o [Compose da raiz](../README.md#opção-a-tudo-em-containers). O deploy em produção está descrito em [infra/README.md](../infra/README.md#o-que-o-cdyml-faz).

## Desempenho

Pensando em centenas de milhares de votos:

- **A contagem é feita pelo banco**, com `COUNT`, sem carregar votos na memória.
- **O índice da constraint única começa por `sessao_id`**, então também serve para localizar os votos de uma sessão.

O script [`load-test.js`](load-test.js) usa o [k6](https://k6.io/) para medir **votos aceitos** sob concorrência. Ele cria uma pauta, abre a sessão, cadastra 3.000 associados e divide os votos entre 100 usuários virtuais, um voto por associado. Quando o sorteio do CPF recusa o voto, o script tenta de novo.

Com a aplicação no ar pelo Compose, rode na raiz do repositório (no Windows, use o Git Bash):

```bash
MSYS_NO_PATHCONV=1 docker run --rm -u "$(id -u):$(id -g)" \
  --network "container:$(docker compose ps -q backend)" \
  -v "$(pwd):/app" -w /app/backend grafana/k6 run load-test.js
```

O comando sobrescreve o [relatório salvo](../docs/performance/relatorio-performance.html). Use só em ambiente local, porque os dados do teste ficam no banco.

Resultado do relatório atual, com k6, API e banco na mesma máquina:

| Métrica | Valor |
| --- | --- |
| Votos aceitos | 3.000 de 3.000 |
| Falhas | 0 |
| Votos recusados pelo sorteio e repetidos | 3.016 |
| Duração de um voto aceito, mediana | 163 ms |
| Duração de um voto aceito, p95 | 385 ms |

O total de requisições do relatório inclui o cadastro dos associados. Para avaliar a votação, use `duracao_voto_aceito` e as métricas com `fase:voto`.
