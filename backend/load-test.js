/*
 * Teste de carga do registro de votos (k6).
 *
 * Mede votos realmente aceitos (201) sob concorrência. O setup() cria uma pauta,
 * abre a sessão e cadastra um associado por voto. Depois, os usuários virtuais
 * dividem os associados entre si, sem repetir nenhum.
 *
 * O validador de CPF sorteia ABLE_TO_VOTE ou UNABLE_TO_VOTE a cada chamada:
 * - no cadastro, um CPF recusado é descartado e o script tenta o próximo;
 * - no voto, o mesmo associado tenta de novo até o sorteio permitir.
 *
 * COMO EXECUTAR
 *
 * 1. Suba a aplicação, na raiz do repositório:
 *
 *      docker compose up -d --build
 *
 * 2. Ainda na raiz, rode o k6. No Windows, use o Git Bash:
 *
 *      MSYS_NO_PATHCONV=1 docker run --rm -u "$(id -u):$(id -g)" \
 *        --network "container:$(docker compose ps -q backend)" \
 *        -v "$(pwd):/app" -w /app/backend grafana/k6 run load-test.js
 *
 *    O k6 entra na rede do backend para não passar pelo proxy de portas do
 *    Docker Desktop, que derruba conexões sob carga e distorce o resultado.
 *
 *    Com o k6 instalado na máquina, rode "k6 run load-test.js" na pasta backend.
 *
 * O relatório em docs/performance/relatorio-performance.html é sobrescrito.
 *
 * Opções, com -e NOME=valor depois de "run": BASE_URL, VUS (padrão 100) e
 * VOTOS (padrão 3000).
 *
 * Use só em ambiente local: a pauta, os associados e os votos ficam no banco.
 */
import http from 'k6/http';
import exec from 'k6/execution';
import { check } from 'k6';
import { Counter, Trend } from 'k6/metrics';

import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.1.0/index.js';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';
const VUS = Number(__ENV.VUS || 100);
const VOTOS = Number(__ENV.VOTOS || 3000);

const API = `${BASE_URL}/api/v1`;
const RELATORIO = '../docs/performance/relatorio-performance.html';
const LOTE_DE_CADASTRO = 50;
const MAX_TENTATIVAS = 50;
const JSON_HEADERS = { 'Content-Type': 'application/json' };

const votosAceitos = new Counter('votos_aceitos');
const recusasDoSorteio = new Counter('votos_recusados_pelo_sorteio');
const duracaoVotoAceito = new Trend('duracao_voto_aceito', true);

// O 400 do sorteio é esperado e não conta como falha. Os checks separam os casos.
http.setResponseCallback(http.expectedStatuses(200, 201, 400));

export const options = {
    setupTimeout: '10m',
    batch: LOTE_DE_CADASTRO,
    batchPerHost: LOTE_DE_CADASTRO,
    scenarios: {
        votacao: {
            executor: 'shared-iterations',
            vus: VUS,
            iterations: VOTOS,
            maxDuration: '10m',
        },
    },
    thresholds: {
        checks: ['rate==1'],
        votos_aceitos: [`count==${VOTOS}`],
        'http_req_failed{fase:voto}': ['rate==0'],
        'http_req_duration{fase:voto}': ['p(95)<2000'],
    },
};

function parametros(fase) {
    return { headers: JSON_HEADERS, tags: { fase } };
}

function recusadoPeloSorteio(res) {
    return res.status === 400 && String(res.json('mensagem')).includes('UNABLE_TO_VOTE');
}

function criar(url, corpo) {
    const res = http.post(url, JSON.stringify(corpo), parametros('preparacao'));
    if (res.status !== 201) {
        exec.test.abort(`Falha ao preparar o teste em ${url}: ${res.status} ${res.body}`);
    }
    return res.json('id');
}

function cadastrarAssociados(quantidade) {
    const ids = [];
    // Início aleatório para que execuções seguidas não repitam CPFs
    let proximoCpf = Math.floor(Math.random() * 9e10);

    while (ids.length < quantidade) {
        const lote = Array.from({ length: LOTE_DE_CADASTRO }, () => [
            'POST',
            `${API}/associado`,
            JSON.stringify({ cpf: String(proximoCpf++).padStart(11, '0') }),
            parametros('preparacao'),
        ]);

        for (const res of http.batch(lote)) {
            if (res.status === 201) {
                ids.push(res.json('id'));
            } else if (res.status !== 409 && !recusadoPeloSorteio(res)) {
                exec.test.abort(`Falha ao cadastrar associado: ${res.status} ${res.body}`);
            }
        }
    }
    return ids.slice(0, quantidade);
}

export function setup() {
    const associados = cadastrarAssociados(VOTOS);
    const pautaId = criar(`${API}/pautas`, { descricao: 'Teste de carga' });
    const sessaoId = criar(`${API}/pautas/${pautaId}/sessoes`, { tempoMinutos: 30 });
    return { pautaId, sessaoId, associados };
}

export default function ({ sessaoId, associados }) {
    // Índice único entre todos os usuários virtuais: cada associado vota uma vez
    const associadoId = associados[exec.scenario.iterationInTest];
    const url = `${API}/sessoes/${sessaoId}/votos`;
    const corpo = JSON.stringify({
        associadoId,
        decisao: Math.random() > 0.5 ? 'SIM' : 'NAO',
    });

    let res;
    for (let tentativa = 0; tentativa < MAX_TENTATIVAS; tentativa++) {
        res = http.post(url, corpo, parametros('voto'));
        if (!recusadoPeloSorteio(res)) break;
        recusasDoSorteio.add(1);
    }

    if (check(res, { 'voto aceito (201)': (r) => r.status === 201 })) {
        votosAceitos.add(1);
        duracaoVotoAceito.add(res.timings.duration);
    }
}

export function teardown({ pautaId }) {
    const res = http.get(`${API}/pautas/${pautaId}/resultados`, parametros('apuracao'));
    check(res, {
        'apuração contou todos os votos': (r) =>
            r.status === 200 && r.json('votosSim') + r.json('votosNao') === VOTOS,
    });
}

export function handleSummary(data) {
    return {
        [RELATORIO]: htmlReport(data, { title: 'Teste de carga: registro de votos' }),
        stdout: textSummary(data, { indent: ' ', enableColors: false }),
    };
}
