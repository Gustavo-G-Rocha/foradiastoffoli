// Empacota os PNGs 16/32/48 em um unico favicon.ico.
// Uso:  node tools/gerar-favicon-ico.js
const fs = require("fs");
const path = require("path");

const publico = path.join(__dirname, "..", "public");
const tamanhos = [16, 32, 48];

const imagens = tamanhos.map((t) => ({
  tamanho: t,
  dados: fs.readFileSync(path.join(publico, `favicon-${t}x${t}.png`)),
}));

const cabecalho = Buffer.alloc(6);
cabecalho.writeUInt16LE(0, 0); // reservado
cabecalho.writeUInt16LE(1, 2); // tipo: icone
cabecalho.writeUInt16LE(imagens.length, 4);

const diretorio = Buffer.alloc(16 * imagens.length);
let deslocamento = cabecalho.length + diretorio.length;

imagens.forEach((img, i) => {
  const base = i * 16;
  diretorio.writeUInt8(img.tamanho, base + 0); // largura
  diretorio.writeUInt8(img.tamanho, base + 1); // altura
  diretorio.writeUInt8(0, base + 2); // cores da paleta
  diretorio.writeUInt8(0, base + 3); // reservado
  diretorio.writeUInt16LE(1, base + 4); // planos
  diretorio.writeUInt16LE(32, base + 6); // bits por pixel
  diretorio.writeUInt32LE(img.dados.length, base + 8);
  diretorio.writeUInt32LE(deslocamento, base + 12);
  deslocamento += img.dados.length;
});

const ico = Buffer.concat([cabecalho, diretorio, ...imagens.map((i) => i.dados)]);
fs.writeFileSync(path.join(publico, "favicon.ico"), ico);
console.log(`favicon.ico gerado com ${imagens.length} tamanhos (${ico.length} bytes)`);
