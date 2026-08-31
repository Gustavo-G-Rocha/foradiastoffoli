const path = require("path");
const express = require("express");
const rateLimit = require("express-rate-limit");

const { pool } = require("./db");
const { validarAssinatura } = require("./validacao");

const META = Number(process.env.META_ASSINATURAS) || 14000;

const app = express();

app.set("trust proxy", 1);
app.use(express.json({ limit: "16kb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

// Poucas assinaturas por IP: evita enxurrada de envios repetidos.
const limiteEnvio = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erros: ["Muitas tentativas. Tente novamente em alguns minutos."] },
});

async function contar() {
  const { rows } = await pool.query("SELECT COUNT(*)::int AS total FROM assinaturas");
  return rows[0].total;
}

// Contagem usada pela barra de progresso da home.
app.get("/api/assinaturas/contagem", async (_req, res) => {
  try {
    res.json({ responseCount: await contar(), meta: META });
  } catch (erro) {
    console.error("Erro ao contar assinaturas:", erro);
    res.status(500).json({ erro: "Nao foi possivel ler a contagem." });
  }
});

// Recebe uma assinatura do formulario local.
app.post("/api/assinaturas", limiteEnvio, async (req, res) => {
  const { dados, erros } = validarAssinatura(req.body || {});
  if (erros) return res.status(400).json({ erros });

  try {
    const { rows } = await pool.query(
      `INSERT INTO assinaturas (nome, email, telefone, estado, cidade, consentiu)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       ON CONFLICT (LOWER(email)) DO NOTHING
       RETURNING id`,
      [dados.nome, dados.email, dados.telefone, dados.estado, dados.cidade]
    );

    if (rows.length === 0) {
      return res.status(409).json({ erros: ["Este e-mail ja assinou. Obrigado!"] });
    }

    res.status(201).json({ ok: true, responseCount: await contar(), meta: META });
  } catch (erro) {
    console.error("Erro ao gravar assinatura:", erro);
    res.status(500).json({ erros: ["Nao foi possivel registrar sua assinatura."] });
  }
});

module.exports = { app, META };
