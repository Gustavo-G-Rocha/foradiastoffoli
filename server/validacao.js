const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS",
  "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC",
  "SP", "SE", "TO",
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

function texto(valor) {
  return typeof valor === "string" ? valor.trim().replace(/\s+/g, " ") : "";
}

// Devolve { dados } quando esta tudo certo ou { erros } com as mensagens.
function validarAssinatura(corpo) {
  const erros = [];

  const nome = texto(corpo.nome);
  if (nome.length < 3 || nome.length > 120) {
    erros.push("Informe seu nome completo.");
  }

  const email = texto(corpo.email).toLowerCase();
  if (!EMAIL.test(email) || email.length > 160) {
    erros.push("Informe um e-mail valido.");
  }

  const telefone = texto(corpo.telefone);
  const digitos = telefone.replace(/\D/g, "");
  if (digitos.length < 10 || digitos.length > 13) {
    erros.push("Informe um telefone com DDD.");
  }

  const estado = texto(corpo.estado).toUpperCase();
  if (!UFS.includes(estado)) {
    erros.push("Selecione seu estado.");
  }

  const cidade = texto(corpo.cidade);
  if (cidade.length < 2 || cidade.length > 100) {
    erros.push("Informe sua cidade.");
  }

  if (corpo.consentiu !== true) {
    erros.push("E preciso aceitar a Politica de Privacidade para assinar.");
  }

  if (erros.length) return { erros };

  return { dados: { nome, email, telefone: digitos, estado, cidade } };
}

module.exports = { validarAssinatura, UFS };
