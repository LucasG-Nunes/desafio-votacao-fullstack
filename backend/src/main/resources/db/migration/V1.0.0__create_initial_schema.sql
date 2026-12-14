CREATE TABLE associado (
                           id UUID PRIMARY KEY,
                           cpf VARCHAR(11) UNIQUE NOT NULL,
                           nome VARCHAR(255)
);

CREATE TABLE pauta (
                       id UUID PRIMARY KEY,
                       descricao VARCHAR(255) NOT NULL,
                       criada_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sessao_votacao (
                                id UUID PRIMARY KEY,
                                pauta_id UUID NOT NULL,
                                data_abertura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                data_fechamento TIMESTAMP NOT NULL,
                                CONSTRAINT fk_sessao_pauta FOREIGN KEY (pauta_id) REFERENCES pauta(id)
);

CREATE TYPE voto_decisao AS ENUM ('SIM', 'NAO');

CREATE TABLE voto (
                      id UUID PRIMARY KEY,
                      sessao_id UUID NOT NULL,
                      associado_id UUID NOT NULL,
                      decisao voto_decisao NOT NULL,
                      registrado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                      CONSTRAINT fk_voto_sessao FOREIGN KEY (sessao_id) REFERENCES sessao_votacao(id),
                      CONSTRAINT fk_voto_associado FOREIGN KEY (associado_id) REFERENCES associado(id),
                      CONSTRAINT uk_sessao_associado UNIQUE (sessao_id, associado_id)
);