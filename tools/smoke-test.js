// Teste de fumaca do servidor, com o Postgres substituido por um banco em
// memoria — assim da para validar rotas, validacao e deduplicacao sem precisar
// de um banco no ar.  Uso:  node tools/smoke-test.js
process.env.META_ASSINATURAS = "14000";

const { pool } = require("../server/db");

// ---------- banco falso ----------
const linhas = [];
pool.query = async (sql, params = []) => {
  if (/COUNT\(\*\)/i.test(sql)) return { rows: [{ total: linhas.length }] };

  if (/^\s*INSERT/i.test(sql)) {
    const email = String(params[1]).toLowerCase();
    if (linhas.some((l) => l.email.toLowerCase() === email)) return { rows: [] };
    linhas.push({ email, nome: params[0] });
    return { rows: [{ id: linhas.length }] };
  }

  return { rows: [] };
};

const { app } = require("../server/app");

// ---------- utilidades ----------
let falhas = 0;
function checar(descricao, condicao, detalhe = "") {
  if (condicao) {
    console.log(`  ok   ${descricao}`);
  } else {
    falhas++;
    console.log(`  FALHOU  ${descricao} ${detalhe}`);
  }
}

async function main() {
  const servidor = app.listen(0);
  await new Promise((r) => servidor.once("listening", r));
  const base = `http://127.0.0.1:${servidor.address().port}`;

  const enviar = (corpo) =>
    fetch(`${base}/api/assinaturas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });

  const valida = {
    nome: "Maria da Silva",
    email: "Maria@Exemplo.com",
    telefone: "(41) 99999-1234",
    estado: "PR",
    cidade: "Curitiba",
    consentiu: true,
  };

  console.log("\nArquivos estaticos");
  const home = await fetch(`${base}/`);
  const htmlHome = await home.text();
  checar("GET / responde 200", home.status === 200, `(${home.status})`);
  checar("home traz o formulario", htmlHome.includes('id="form-assinatura"'));
  checar("home nao aponta mais para o Google Forms", !htmlHome.includes("forms.gle"));

  for (const arquivo of [
    "lgpd.html", "style.css", "lgpd.css", "script.js", "site.webmanifest",
    "favicon.ico", "favicon-16x16.png", "favicon-32x32.png",
    "apple-touch-icon.png", "android-chrome-192x192.png",
    "android-chrome-512x512.png", "bgmm.png", "bgm.jpeg",
  ]) {
    const r = await fetch(`${base}/${arquivo}`);
    checar(`GET /${arquivo} responde 200`, r.status === 200, `(${r.status})`);
  }

  console.log("\nAPI");
  const zero = await (await fetch(`${base}/api/assinaturas/contagem`)).json();
  checar("contagem comeca em 0", zero.responseCount === 0, JSON.stringify(zero));
  checar("contagem devolve a meta", zero.meta === 14000);

  const ruim = await enviar({ nome: "A", email: "nao-e-email", telefone: "1", estado: "ZZ", cidade: "", consentiu: false });
  const corpoRuim = await ruim.json();
  checar("dados invalidos devolvem 400", ruim.status === 400, `(${ruim.status})`);
  checar("400 lista os erros", Array.isArray(corpoRuim.erros) && corpoRuim.erros.length === 6, JSON.stringify(corpoRuim.erros));

  const boa = await enviar(valida);
  const corpoBoa = await boa.json();
  checar("assinatura valida devolve 201", boa.status === 201, `(${boa.status})`);
  checar("201 devolve a contagem atualizada", corpoBoa.responseCount === 1, JSON.stringify(corpoBoa));

  const repetida = await enviar({ ...valida, email: "maria@exemplo.com" });
  checar("e-mail repetido devolve 409", repetida.status === 409, `(${repetida.status})`);

  const semAceite = await enviar({ ...valida, email: "outro@exemplo.com", consentiu: false });
  const corpoSemAceite = await semAceite.json();
  checar("sem aceite da LGPD devolve 400", semAceite.status === 400, `(${semAceite.status})`);
  checar("erro cita a Politica de Privacidade", String(corpoSemAceite.erros).includes("Politica de Privacidade"));

  const um = await (await fetch(`${base}/api/assinaturas/contagem`)).json();
  checar("contagem final e 1", um.responseCount === 1, JSON.stringify(um));

  servidor.close();

  console.log(falhas === 0 ? "\nTodos os testes passaram.\n" : `\n${falhas} teste(s) falharam.\n`);
  process.exit(falhas === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
