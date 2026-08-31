# Impeachment Já — Fora Dias Toffoli

Site do abaixo-assinado pelo impeachment do ministro do STF Dias Toffoli.

O formulário de assinaturas é **próprio**, gravado em um **PostgreSQL local** —
não depende mais do Google Forms nem do Google Apps Script.

## O que tem aqui

```
public/          site estático (home, política de privacidade, imagens, ícones)
server/          API em Node + Express
  app.js         rotas e regras
  db.js          conexão com o PostgreSQL
  validacao.js   validação dos campos do formulário
  index.js       sobe o servidor
db/schema.sql    tabela de assinaturas (criada sozinha na subida)
tools/           gerador de ícones e teste de fumaça
```

## Como rodar

### 1. Tenha um PostgreSQL

Se você já tem um instalado, crie o banco:

```sql
CREATE DATABASE foradiastoffoli;
```

Se não tiver, suba um com Docker (já vem configurado):

```bash
docker compose up -d
```

### 2. Configure o `.env`

```bash
cp .env.example .env
```

Ajuste usuário, senha e nome do banco. Aceita também `DATABASE_URL`.

### 3. Instale e suba

```bash
npm install
npm start
```

O site fica em <http://localhost:3000>. A tabela `assinaturas` é criada
automaticamente na primeira subida.

Durante o desenvolvimento, `npm run dev` reinicia a cada alteração.

## Testes

```bash
npm test
```

Sobe o servidor com um banco em memória no lugar do PostgreSQL e verifica as
rotas, os arquivos estáticos, a validação e a deduplicação por e-mail — sem
precisar de banco no ar.

## API

| Método | Rota                          | O que faz                                            |
| ------ | ----------------------------- | ---------------------------------------------------- |
| `GET`  | `/api/assinaturas/contagem`   | Total de assinaturas e a meta (alimenta a barra).     |
| `POST` | `/api/assinaturas`            | Registra uma assinatura.                              |

`POST /api/assinaturas` espera:

```json
{
  "nome": "Maria da Silva",
  "email": "maria@exemplo.com",
  "telefone": "(41) 99999-1234",
  "estado": "PR",
  "cidade": "Curitiba",
  "consentiu": true
}
```

Respostas: `201` criada, `400` dados inválidos (lista em `erros`),
`409` e-mail já assinou, `429` limite de envios por IP.

## Ícones

Os favicons e ícones de app são gerados por código, na paleta da campanha:

```bash
npm run icones
```

Gera `favicon-16/32/48`, `apple-touch-icon`, `android-chrome-192/512` e
empacota o `favicon.ico`.

## Privacidade

O tratamento dos dados segue a LGPD (Lei nº 13.709/2018) e está descrito em
[`public/lgpd.html`](public/lgpd.html). Coletamos apenas nome, e-mail, telefone,
estado e cidade, com aceite explícito no formulário. Não usamos cookies de
rastreamento nem ferramentas de análise de terceiros.
