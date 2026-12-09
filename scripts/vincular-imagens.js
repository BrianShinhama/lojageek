import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';

const pasta = path.join(process.cwd(), 'public', 'imagens', 'produtos');

function normalizar(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b(do|dos|da|das|de|e|a|o)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

const arquivos = fs.readdirSync(pasta)
  .filter((nome) => /\.(png|jpe?g|webp|gif|svg)$/i.test(nome))
  .map((nome) => ({
    nome,
    chave: normalizar(path.parse(nome).name),
  }));

const conexao = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'lojageek',
});

const [produtos] = await conexao.query(
  'SELECT id, name FROM products WHERE imagem IS NULL OR imagem = ? OR TRIM(imagem) = ?',
  ['', '']
);

const mapeamentosEspeciais = {
  'Mousepad Gamer Grande - Tema Anime': 'mousepad-gamer-anime.png',
  'Camiseta Dragon Ball Z - Esferas do Dragão': 'camiseta-dragon-ball-z-esferas.png',
  'Mangá Demon Slayer (Kimetsu no Yaiba) Vol. 1': 'manga-demon-slayer-vol-1.png',
  'Hoodie/Moletom Piratas do Barba Branca': 'moletom-piratas-barba-branca.png',
  'Chaveiro Bisento (Arma do Barba Branca)': 'chaveiro-bisento-barba-branca.png',
  'Action Figure Marco a Fênix (1ª Divisão)': 'action-figure-marco-fenix.png',
  'Quadro Decorativo Navio Moby Dick': 'quadro-navio-moby-dick.png',
  'Mangá One Piece Vol. 58 (Chegada do Barba Branca)': 'manga-one-piece-vol-58.png',
  'Réplica Gura Gura no Mi (Fruta do Terremoto)': 'replica-gura-gura-no-mi.png',
};

let vinculados = 0;
for (const produto of produtos) {
  const chave = normalizar(produto.name);
  let arquivo = arquivos.find((item) => item.chave === chave);
  const nomeEspecial = mapeamentosEspeciais[produto.name];
  if (nomeEspecial) arquivo = arquivos.find((item) => item.nome === nomeEspecial);
  if (!arquivo) continue;

  await conexao.query(
    'UPDATE products SET imagem = ? WHERE id = ?',
    [`/imagens/produtos/${arquivo.nome}`, produto.id]
  );
  vinculados++;
}

await conexao.end();
console.log(`${vinculados} imagem(ns) vinculada(s) a produtos.`);
