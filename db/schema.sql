-- Esquema do banco local (PostgreSQL) do site Fora Dias Toffoli.
-- Executado automaticamente na subida do servidor (idempotente).

CREATE TABLE IF NOT EXISTS assinaturas (
    id          BIGSERIAL PRIMARY KEY,
    nome        TEXT        NOT NULL,
    email       TEXT        NOT NULL,
    telefone    TEXT        NOT NULL,
    estado      CHAR(2)     NOT NULL,
    cidade      TEXT        NOT NULL,
    consentiu   BOOLEAN     NOT NULL DEFAULT TRUE,
    criado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Uma assinatura por e-mail (case-insensitive).
CREATE UNIQUE INDEX IF NOT EXISTS assinaturas_email_unico
    ON assinaturas (LOWER(email));

-- Usado pelos relatorios por regiao.
CREATE INDEX IF NOT EXISTS assinaturas_estado_idx
    ON assinaturas (estado);
