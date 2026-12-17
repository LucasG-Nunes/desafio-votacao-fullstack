# Votação Cooperativa

[![Backend CI](https://github.com/LucasG-Nunes/desafio-votacao-fullstack/actions/workflows/backend-ci.yml/badge.svg?branch=main)](https://github.com/LucasG-Nunes/desafio-votacao-fullstack/actions/workflows/backend-ci.yml)
[![Frontend CI](https://github.com/LucasG-Nunes/desafio-votacao-fullstack/actions/workflows/frontend-ci.yml/badge.svg?branch=main)](https://github.com/LucasG-Nunes/desafio-votacao-fullstack/actions/workflows/frontend-ci.yml)
[![CD](https://github.com/LucasG-Nunes/desafio-votacao-fullstack/actions/workflows/cd.yml/badge.svg?branch=main)](https://github.com/LucasG-Nunes/desafio-votacao-fullstack/actions/workflows/cd.yml)
![Java 21](https://img.shields.io/badge/Java-21-437291)
![Spring Boot 4.1](https://img.shields.io/badge/Spring_Boot-4.1-6DB33F?logo=springboot&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-20232A?logo=react)
![PostgreSQL 15](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-AWS-844FBA?logo=terraform&logoColor=white)

No cooperativismo, cada associado tem um voto e as decisões são tomadas em assembleia. Esta aplicação cobre esse processo de ponta a ponta:

- **Pautas:** cadastro do que será decidido.
- **Sessões:** abertura da votação de uma pauta, com duração informada ou 1 minuto por padrão.
- **Associados:** identificação pelo CPF, com consulta de elegibilidade em um serviço externo simulado.
- **Votos:** `SIM` ou `NAO`, um por associado em cada sessão.
- **Apuração:** contagem e resultado (aprovada, rejeitada ou empatada).

| Ambiente | Aplicação | Swagger UI |
| --- | --- | --- |
| Produção (HTTPS) | <https://d1mi0somq5eh9f.cloudfront.net> | <https://d1mi0somq5eh9f.cloudfront.net/swagger-ui/index.html> |
| Local | <http://localhost:5173> | <http://localhost:8080/swagger-ui/index.html> |

### Demonstração

![Demonstração da aplicação em produção](docs/demo/prd_votacao.gif)

Versão em vídeo, com melhor qualidade: [prd_votacao.mp4](docs/demo/prd_votacao.mp4).

**Documentação por área:** [Backend](backend/README.md) · [Frontend](frontend/README.md) · [Infraestrutura](infra/README.md) · [Enunciado do desafio](docs/desafio.md)

## Sumário

- [Arquitetura e decisões](#arquitetura-e-decisões)
- [Infraestrutura na AWS](#infraestrutura-na-aws)
- [Banco de dados](#banco-de-dados)
- [Ambiente de desenvolvimento local](#ambiente-de-desenvolvimento-local)
- [Provisionamento na AWS com Terraform](#provisionamento-na-aws-com-terraform)
- [CI/CD](#cicd)

## Arquitetura e decisões

```text
.
├── backend/             API REST em Spring Boot
├── frontend/            SPA em React
├── infra/               Terraform da AWS
├── docs/                Enunciado, diagrama da AWS e relatório de carga
├── .github/workflows/   CI do backend, CI do frontend e CD
└── docker-compose.yml   Ambiente local completo
```

| Decisão | Motivo |
| --- | --- |
| **Backend em camadas** (controller, service, repository) | O domínio é pequeno. Camadas simples bastam e evitam abstrações sem uso. |
| **Clean Architecture no frontend** | Entidades e casos de uso não conhecem React nem Axios, e são testados sem tela e sem rede. |
| **Atomic Design na interface** | Componentes pequenos e reutilizáveis, com dependência em um só sentido: dos átomos às páginas. |
| **API versionada na URL** (`/api/v1`) | A versão fica visível em rotas, logs e documentação. Uma `/api/v2` pode conviver com a atual. |
| **OpenAPI gerado do código** | O contrato no Swagger acompanha os controllers. |
| **Facade para a validação de CPF** | Isola a integração externa. Trocar o simulador por um serviço real exige só mudar `EXTERNAL_CPF_VALIDATOR_URL`, se ele seguir o mesmo contrato. |
| **Unicidade do voto no banco** | Uma constraint única resiste a requisições simultâneas, o que uma checagem só na aplicação não garante. |
| **Um domínio para SPA e API** | O CloudFront atende os dois em HTTPS, sem conteúdo misto e sem expor a EC2. |

> **O resultado da consulta de CPF é aleatório de propósito.** O simulador sorteia `ABLE_TO_VOTE` ou `UNABLE_TO_VOTE` a cada chamada, como pede o enunciado. O mesmo CPF pode ser recusado agora e aceito na tentativa seguinte. A consulta acontece ao identificar o associado **e** ao votar. Veja os detalhes no [README do backend](backend/README.md#validação-de-cpf).

## Infraestrutura na AWS

![Arquitetura na AWS](docs/architecture/aws-infra.jpg)

1. **Usuário → CloudFront (`HTTPS`):** único ponto de entrada público da aplicação.
2. **CloudFront → S3 (`SPA React · OAC`):** bucket privado com os arquivos estáticos, de leitura restrita a esta distribuição.
3. **CloudFront → EC2 (`API REST · 8080`):** rotas `/api/*`, `/external/*`, `/swagger-ui*` e `/v3/api-docs*`, na VPC padrão. A porta `8080` só aceita a Managed Prefix List do CloudFront, e a porta `22` (SSH) não é aberta.
4. **EC2 → RDS PostgreSQL 15 (`JDBC 5432`):** banco privado, acessível apenas pelo Security Group da EC2.

O provisionamento com Terraform, o pipeline de CI/CD e o acesso operacional via SSM estão detalhados em [`infra/README.md`](infra/README.md).

## Banco de dados

O esquema é criado pelo Flyway em [`V1.0.0__create_initial_schema.sql`](backend/src/main/resources/db/migration/V1.0.0__create_initial_schema.sql). O Hibernate apenas o valida (`ddl-auto: validate`).

```mermaid
erDiagram
    PAUTA ||--o| SESSAO_VOTACAO : "é votada em"
    SESSAO_VOTACAO ||--o{ VOTO : "recebe"
    ASSOCIADO ||--o{ VOTO : "registra"

    PAUTA {
        uuid id PK
        varchar descricao "255, NOT NULL"
        timestamp criada_em "DEFAULT now"
    }
    SESSAO_VOTACAO {
        uuid id PK
        uuid pauta_id FK "NOT NULL"
        timestamp data_abertura "DEFAULT now"
        timestamp data_fechamento "NOT NULL"
    }
    ASSOCIADO {
        uuid id PK
        varchar cpf UK "11, NOT NULL"
        varchar nome "255, não usado pela API"
    }
    VOTO {
        uuid id PK
        uuid sessao_id FK "UK composta com associado_id"
        uuid associado_id FK "UK composta com sessao_id"
        voto_decisao decisao "enum SIM ou NAO, NOT NULL"
        timestamp registrado_em "DEFAULT now"
    }
```

- **Voto único:** `uk_sessao_associado UNIQUE (sessao_id, associado_id)`. Como cada pauta tem no máximo uma sessão, isso equivale a um voto por associado em cada pauta.
- **Uma sessão por pauta:** a regra está no serviço e no mapeamento `@OneToOne`. O banco não tem constraint única em `sessao_votacao.pauta_id`.

## Ambiente de desenvolvimento local

### Pré-requisitos

| Para | Você precisa de |
| --- | --- |
| Subir tudo em containers | Docker com Docker Compose v2 |
| Desenvolver o backend | JDK 21. O Gradle vem pelo wrapper (`gradlew`) |
| Desenvolver o frontend | Node.js 22 (22.12 ou mais novo) e pnpm 10 |

### Por que Docker

O Docker padroniza o ambiente: todos usam a mesma versão do PostgreSQL, com o mesmo banco e usuário, sem instalar nem configurar nada na máquina. Um comando sobe o que for preciso e outro remove tudo, o que evita o "funciona na minha máquina". Os testes de integração do backend também dependem dele, porque criam um PostgreSQL descartável.

### Opção A: tudo em containers

Na raiz do repositório:

```bash
docker compose up --build
```

| Serviço | Endereço |
| --- | --- |
| Frontend | <http://localhost:5173> |
| API | <http://localhost:8080/api/v1> |
| Swagger UI | <http://localhost:8080/swagger-ui/index.html> |
| PostgreSQL | `localhost:5432` |

Os valores padrão já funcionam. Para mudar algum, copie o exemplo e edite o `.env`, que não é versionado:

```bash
cp .env.example .env
```

Para encerrar, use `docker compose down`. Com `-v`, os dados do banco também são apagados.

### Opção B: banco no Docker, aplicações na máquina

É a melhor opção para desenvolver, com recarga automática no frontend. Use um terminal para cada aplicação.

**1. Banco**, na raiz:

```bash
docker compose up -d postgres
```

**2. Backend**, em <http://localhost:8080>. O Flyway cria as tabelas na primeira subida:

```bash
cd backend
./gradlew bootRun
```

**3. Frontend**, em <http://localhost:5173>:

```bash
cd frontend
pnpm install
pnpm dev
```

> As duas opções usam as mesmas portas. Se a opção A estiver no ar, pare os containers antes: `docker compose stop backend frontend`.

### Primeiro uso

1. Abra <http://localhost:5173>. Na primeira visita, um tour guiado apresenta a aplicação.
2. Informe um CPF com 11 dígitos. Se vier `UNABLE_TO_VOTE`, tente de novo: o sorteio é refeito a cada envio.
3. Crie uma pauta, abra a sessão e vote. O resultado aparece na página da pauta quando o tempo acaba.

## Provisionamento na AWS com Terraform

O passo a passo completo, com permissões, variáveis e operação, está em **[infra/README.md](infra/README.md)**. Em resumo:

1. **Conta e usuário.** Crie a conta no Console da AWS e não use o root no dia a dia. Crie um usuário IAM dedicado, como `terraform-deployer`, com chave de acesso programática.
2. **Credenciais locais.** Rode `aws configure` e informe a região `us-east-1`.
3. **Variáveis.** Copie o exemplo e defina a senha do banco. O arquivo real nunca é versionado.

   ```bash
   cd infra
   cp terraform.tfvars.example terraform.tfvars
   ```

4. **Ciclo do Terraform.**

   ```bash
   terraform init
   terraform fmt -check
   terraform validate
   terraform plan
   terraform apply
   ```

   Para desligar o ambiente, use `terraform destroy`. Ele apaga o banco sem snapshot e exige esvaziar o bucket antes ([como fazer](infra/README.md#destruir-o-ambiente)).

5. **Deploy automático.** Cadastre os [7 secrets](infra/README.md#secrets-do-github-actions) no GitHub para habilitar o `cd.yml`.

> Os recursos criados podem gerar cobrança. Confira os limites do seu plano antes do `apply`.

## CI/CD

| Workflow | Quando roda | O que faz |
| --- | --- | --- |
| [`backend-ci.yml`](.github/workflows/backend-ci.yml) | Pull requests para `main` e push na `main` que altere `backend/` | Testes com Testcontainers e geração do JAR |
| [`frontend-ci.yml`](.github/workflows/frontend-ci.yml) | Pull requests para `main` e push na `main` que altere `frontend/` | Lint, formatação, testes, tipos e build |
| [`cd.yml`](.github/workflows/cd.yml) | Todo push na `main`, ou manualmente | Publica a imagem no GHCR, atualiza a EC2 via SSM, envia o build ao S3 e invalida o CloudFront |

O CD não espera os workflows de CI da `main`, e qualquer push nela dispara o deploy, mesmo só de documentação. Por isso, a verificação acontece antes, no pull request.

## Licença

Distribuído sob os termos do arquivo [LICENSE](LICENSE).
