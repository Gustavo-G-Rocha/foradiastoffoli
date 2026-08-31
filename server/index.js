require("dotenv").config();

const { app } = require("./app");
const { init } = require("./db");

const PORTA = Number(process.env.PORT) || 3000;

async function iniciar() {
  await init();
  app.listen(PORTA, () => {
    console.log(`Servidor no ar em http://localhost:${PORTA}`);
  });
}

iniciar().catch((erro) => {
  console.error("Falha ao iniciar o servidor:", erro);
  console.error("Verifique se o PostgreSQL esta rodando e se o .env esta correto.");
  process.exit(1);
});
