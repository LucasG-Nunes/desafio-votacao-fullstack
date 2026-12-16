# Frontend

SPA para criar pautas, abrir sessões, votar e acompanhar a apuração. Faz parte do projeto [Votação Cooperativa](../README.md) e consome a [API do backend](../backend/README.md).

- [Stack](#stack)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Arquitetura](#arquitetura)
- [Telas](#telas)
- [Identidade visual](#identidade-visual)
- [Tour guiado](#tour-guiado)
- [Acessibilidade](#acessibilidade)
- [Testes](#testes)
- [Imagem Docker](#imagem-docker)

## Stack

| Área | Tecnologia |
| --- | --- |
| Base | React 19, TypeScript 5.9 e Vite 7 |
| Rotas | React Router 7 |
| Dados da API | TanStack Query 5 e Axios |
| Formulários | React Hook Form e Zod |
| Animações | Motion 15 (sucessor do Framer Motion) |
| Ícones e fontes | Lucide React, Geist e Geist Mono |
| Estilos | CSS puro com variáveis |
| Qualidade | Oxlint, Prettier, Vitest e Testing Library |
| Pacotes | pnpm |

## Como rodar

Você precisa do Node.js 22 (22.12 ou mais novo), do pnpm 10 e do [backend no ar](../backend/README.md#como-rodar).

```bash
pnpm install
pnpm dev
```

A aplicação abre em <http://localhost:5173>. Essa é a origem que o CORS do backend libera por padrão: em outra porta, as chamadas são bloqueadas.

> **`Cannot find native binding` no `pnpm lint`?** O Node está desatualizado. O Oxlint exige 20.19 ou 22.12 em diante. Atualize o Node e rode `pnpm install --force`.

## Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:8080` | Origem do backend, sem barra no final e **sem** `/api/v1`, que o cliente HTTP acrescenta |

Para mudar o valor, copie o exemplo e edite o `.env`:

```bash
cp .env.example .env
```

O Vite grava o valor no pacote durante o build, então mudar a URL exige um novo build. Tudo que começa com `VITE_` fica visível no navegador: nunca coloque segredos ali.

## Scripts

| Comando | O que faz |
| --- | --- |
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` | Checa os tipos e gera o build em `dist/` |
| `pnpm preview` | Serve o build gerado |
| `pnpm run lint` | Oxlint, sem tolerar avisos |
| `pnpm type-check` | Checagem de tipos |
| `pnpm format` | Formata os arquivos com Prettier |
| `pnpm format:check` | Confere a formatação |
| `pnpm test` | Testes em modo contínuo |
| `pnpm test:run` | Testes uma única vez, como no CI |
| `pnpm check` | Tipos, lint e formatação de uma vez |

Antes de abrir um pull request, rode `pnpm check` e `pnpm test:run`.

## Arquitetura

O projeto combina **Clean Architecture**, para separar regras de tecnologia, e **Atomic Design**, para organizar a interface.

```mermaid
flowchart LR
    presentation["presentation<br/>telas, componentes e hooks"] --> app["app<br/>factories"]
    app --> usecases["core/useCases"]
    app --> infrastructure["infrastructure<br/>Axios e mappers"]
    usecases --> ports["core/ports<br/>interfaces"]
    infrastructure -.->|"implementa"| ports
    infrastructure --> api(["API REST"])
```

```text
src/
├── core/                  Regras, sem React nem Axios
│   ├── entities/          Pauta, SessaoVotacao, Voto, Associado, Resultado...
│   ├── ports/out/         Interfaces dos repositórios
│   └── useCases/          Casos de uso, agrupados por assunto
├── infrastructure/        Comunicação com a API
│   ├── http/              Instância do Axios
│   ├── services/          Implementação das interfaces de core/ports
│   └── mappers/           Conversão de DTOs em entidades
├── app/factories/         Ligam casos de uso às implementações
├── utils/                 Funções puras, sem React nem DOM
├── presentation/
│   ├── components/
│   │   ├── atoms/         Peças indivisíveis: Botao, Logo, StatusSessao
│   │   ├── molecules/     Combinações simples: CampoFormulario, CartaoPauta, OpcaoVoto
│   │   └── organisms/     Seções completas: VotoForm, PainelSessao, SpotlightTour
│   ├── templates/         Estrutura comum das telas
│   ├── pages/             Uma por rota
│   ├── hooks/             Acesso aos casos de uso e comportamentos de tela
│   ├── contexts/          Estado do tour
│   ├── constants/         Passos do tour, rótulos e padrão de ícones
│   └── utils/             Utilitários ligados à interface: animação e localStorage
└── styles/                Tokens e estilos, importados pelo index.css
```

`core/` reúne os papéis que a Clean Architecture costuma chamar de domínio (`entities`, `ports`) e de aplicação (`useCases`).

**Convenções:**

- **Os componentes só dependem de níveis abaixo.** Um átomo não importa uma molécula, e uma molécula não importa um organismo.
- **As páginas só compõem.** A lógica fica em hooks e organismos.
- **Cada utilitário tem a própria pasta**, com teste e ponto de entrada:

  ```text
  utils/cpf/
  ├── cpf.ts
  ├── cpf.test.ts
  └── index.ts
  ```

- **O atalho `@/` aponta para `src/`.**

## Telas

| Rota | Página | Função |
| --- | --- | --- |
| `/` | `LoginPage` | Identificação pelo CPF |
| `/pautas` | `PautasListPage` | Criação e lista de pautas |
| `/pautas/:id` | `PautaDetailPage` | Abertura da sessão, cronômetro e resultado |
| `/votar/:sessaoId` | `VotacaoPage` | Voto `SIM` ou `NÃO` |

O identificador do associado fica no `localStorage`. Não há senha nem sessão autenticada, como permite o [enunciado](../docs/desafio.md).

## Identidade visual

O tema **Obsidian High-Contrast Dark** usa fundo quase preto, texto claro e branco sólido para o que está ativo. O âmbar marca destaques e foco. Os tokens ficam em [`src/styles/tokens.css`](src/styles/tokens.css):

| Token | Valor | Uso |
| --- | --- | --- |
| `--canvas` | `#060608` | Fundo da página |
| `--superficie` | `#101116` | Painéis e cartões |
| `--titulo` | `#ffffff` | Títulos |
| `--texto-suave` | `#8e929e` | Textos de apoio |
| `--ativo-fundo` | `#ffffff` | Item ativo e ação principal |
| `--ambar`, `--foco` | `#f5b942` | Destaques e anel de foco |
| `--sim` | `#5fd3a2` | Voto SIM e sucesso |
| `--nao` | `#f08a80` | Voto NÃO e erros |

As animações respeitam a preferência do sistema por menos movimento (`prefers-reduced-motion`).

## Tour guiado

Na primeira visita, o `SpotlightTour` apresenta o fluxo em sete passos, destacando cada parte da tela. Ele navega entre as páginas e, ao fechar, volta para onde a pessoa estava. O botão **Tour guiado** o reabre quando quiser.

| Tecla | Ação |
| --- | --- |
| `→` e `←` | Avançar e voltar |
| `Tab` e `Shift+Tab` | Percorrer os botões, sem sair do tour |
| `Esc` | Fechar |

Os textos ficam em [`passosDoTour.ts`](src/presentation/constants/passosDoTour.ts). Para rever a abertura automática, apague a chave `votacao_onboarding_v1_seen` do `localStorage`.

**Sobre o CPF:** o tour explica que o sistema consulta se o associado está apto a votar. Essa consulta tem [resultado aleatório de propósito](../backend/README.md#validação-de-cpf). Se o CPF for recusado, com `UNABLE_TO_VOTE` na mensagem, basta tentar de novo.

## Acessibilidade

A referência é o WCAG nível AA:

- **Teclado:** todo o fluxo funciona sem mouse, com foco visível, link "Pular para o conteúdo" e foco levado à tela nova ao navegar.
- **Formulários:** cada campo tem rótulo, e os erros são ligados a ele por `aria-describedby` e `aria-invalid`.
- **Leitores de tela:** erros, confirmações e mudanças de estado da sessão são anunciados.
- **Tour:** é um diálogo modal que prende o foco e o devolve ao fechar.
- **Contraste:** pelo menos 4,5:1 em textos e 3:1 na borda dos campos.

Ao criar componentes, prefira elementos nativos (`button`, `a`, `input`), nunca use `tabIndex` positivo e aplique `ICONE_DECORATIVO` aos ícones que acompanham texto.

### `data-testid`

Os principais pontos da interface têm `data-testid` em `kebab-case`, para testes de ponta a ponta:

| Padrão | Exemplos |
| --- | --- |
| `pagina-*`, `menu-*` | `pagina-pautas`, `menu-principal` |
| `form-*`, `campo-*`, `botao-*` | `form-associado`, `campo-cpf`, `botao-entrar` |
| `voto-*`, `apuracao-*`, `alerta-*` | `voto-sim`, `apuracao-nao`, `alerta-erro` |
| `tour-*` | `tour-popover`, `tour-proximo`, `tour-reabrir` |

Nos testes de componente, prefira `getByRole` e `getByLabelText`, que também verificam a acessibilidade. Use `data-testid` quando eles forem ambíguos.

## Testes

```bash
pnpm test:run
```

Os testes ficam ao lado do código que cobrem. Os de `core`, `infrastructure`, hooks e `utils` são unitários. O [`App.test.tsx`](src/App.test.tsx) percorre os fluxos na aplicação montada, com a API simulada, e cobre tour, formulários, voto, teclado e atributos de acessibilidade.

## Imagem Docker

```bash
docker build --build-arg VITE_API_URL=http://localhost:8080 -t votacao-frontend .
```

O [`Dockerfile`](Dockerfile) gera o build com Node 22 e serve os arquivos com Nginx, que devolve o `index.html` nas rotas do React Router. Em produção, a imagem não é usada: o build vai para o S3 e é servido pelo CloudFront, como descrito em [infra/README.md](../infra/README.md#o-que-o-cdyml-faz).
