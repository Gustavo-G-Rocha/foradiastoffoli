document.addEventListener("DOMContentLoaded", () => {
  const barra = document.getElementById("progress-bar");
  const rotulo = document.getElementById("progress-label");
  const formulario = document.getElementById("form-assinatura");
  const aviso = document.getElementById("aviso");
  const botao = document.getElementById("botao-enviar");
  const sucesso = document.getElementById("sucesso");
  const compartilhar = document.getElementById("botao-compartilhar");
  const selectEstado = document.getElementById("estado");

  const UFS = [
    "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS",
    "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC",
    "SP", "SE", "TO",
  ];

  let meta = 14000;

  // ---------- estados ----------

  UFS.forEach((uf) => {
    const opcao = document.createElement("option");
    opcao.value = uf;
    opcao.textContent = uf;
    selectEstado.appendChild(opcao);
  });

  // ---------- barra de progresso ----------

  function pintarProgresso(total) {
    const porcentagem = Math.min((total / meta) * 100, 100);
    barra.style.width = `${porcentagem}%`;
    rotulo.innerHTML =
      `<strong>${total.toLocaleString("pt-BR")}</strong> de ` +
      `${meta.toLocaleString("pt-BR")}<br>assinaturas pelo impeachment`;
  }

  async function carregarContagem() {
    try {
      const resposta = await fetch("/api/assinaturas/contagem");
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
      const dados = await resposta.json();
      if (dados.meta) meta = dados.meta;
      pintarProgresso(dados.responseCount || 0);
    } catch (erro) {
      console.error("Erro ao buscar a contagem:", erro);
      rotulo.innerHTML = `Meta: <strong>${meta.toLocaleString("pt-BR")}</strong><br>assinaturas pelo impeachment`;
    }
  }

  // ---------- máscara de telefone ----------

  const telefone = document.getElementById("telefone");
  telefone.addEventListener("input", () => {
    const d = telefone.value.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) {
      telefone.value = d;
    } else if (d.length <= 6) {
      telefone.value = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    } else if (d.length <= 10) {
      telefone.value = `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    } else {
      telefone.value = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    }
  });

  // ---------- envio ----------

  function mostrarAviso(mensagens) {
    aviso.innerHTML = mensagens.map((m) => `• ${m}`).join("<br>");
    aviso.hidden = false;
  }

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    aviso.hidden = true;

    const corpo = {
      nome: document.getElementById("nome").value,
      email: document.getElementById("email").value,
      telefone: telefone.value,
      estado: selectEstado.value,
      cidade: document.getElementById("cidade").value,
      consentiu: document.getElementById("consentiu").checked,
    };

    botao.disabled = true;
    botao.textContent = "Enviando…";

    try {
      const resposta = await fetch("/api/assinaturas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });
      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        mostrarAviso(dados.erros || [dados.erro || "Não foi possível enviar. Tente novamente."]);
        return;
      }

      pintarProgresso(dados.responseCount || 0);
      formulario.hidden = true;
      sucesso.hidden = false;
    } catch (erro) {
      console.error("Erro ao enviar assinatura:", erro);
      mostrarAviso(["Falha de conexão. Verifique sua internet e tente novamente."]);
    } finally {
      botao.disabled = false;
      botao.textContent = "Assine agora!";
    }
  });

  // ---------- compartilhar ----------

  compartilhar.addEventListener("click", async () => {
    const dados = {
      title: "Impeachment Já — Fora Dias Toffoli",
      text: "Assinei o abaixo-assinado pelo impeachment do ministro Dias Toffoli. Assine você também:",
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(dados);
        return;
      } catch (erro) {
        if (erro.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(dados.url);
      compartilhar.textContent = "Link copiado!";
      setTimeout(() => (compartilhar.textContent = "Compartilhar"), 2500);
    } catch (erro) {
      console.error("Não foi possível copiar o link:", erro);
    }
  });

  carregarContagem();
});
