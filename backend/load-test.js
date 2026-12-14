import http from 'k6/http';
import { check } from 'k6';

import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

export const options = {
    vus: 100,
    duration: '15s',
};

const SESSAO_ID = '37e6cdc7-9a81-4420-9bc0-06b79677e649';
const ASSOCIADO_ID = 'a3b8e360-ac3d-4eea-999b-cd410709d78d';

export default function () {
    // ATENÇÃO: Verifique se a porta 8080 é realmente onde o seu Spring Boot está rodando
    const url = `http://host.docker.internal:8080/api/v1/sessoes/${SESSAO_ID}/votos`;

    const payload = JSON.stringify({
        associadoId: ASSOCIADO_ID,
        decisao: Math.random() > 0.5 ? 'SIM' : 'NAO'
    });

    const params = {
        headers: { 'Content-Type': 'application/json' },
    };

    const res = http.post(url, payload, params);

    check(res, {
        'Status é 201 ou 400': (r) => r.status === 201 || r.status === 400,
    });
}

export function handleSummary(data) {
    return {
        "relatorio-performance.html": htmlReport(data),
    };
}