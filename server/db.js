const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

// Conexao com o Postgres local. Aceita DATABASE_URL ou as variaveis soltas.
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL })
  : new Pool({
      host: process.env.PGHOST || "localhost",
      port: Number(process.env.PGPORT) || 5432,
      user: process.env.PGUSER || "postgres",
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE || "foradiastoffoli",
    });

// Cria as tabelas se ainda nao existirem.
async function init() {
  const schema = fs.readFileSync(
    path.join(__dirname, "..", "db", "schema.sql"),
    "utf8"
  );
  await pool.query(schema);
}

module.exports = { pool, init };
