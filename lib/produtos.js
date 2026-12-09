import { pool } from './db';

// Estrutura existente no banco: products (name, price, stock, category).
const T = 'products';
const COLS = 'id, name AS nome, descricao, price AS preco, stock AS estoque, category AS categoria, imagem';

export async function listarProdutos({ q = '', categoria = '', page = 1, limit = 24, baixoEstoque = false } = {}) {
  const where = [];
  const params = [];

  if (q) {
    where.push('(name LIKE ? OR descricao LIKE ? OR category LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  if (categoria) {
    where.push('category = ?');
    params.push(categoria);
  }
  if (baixoEstoque) where.push('stock <= 5');

  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const offset = (Math.max(1, page) - 1) * limit;

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM ${T} ${w}`, params);
  const [produtos] = await pool.query(
    `SELECT ${COLS} FROM ${T} ${w} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return { produtos, total, paginas: Math.max(1, Math.ceil(total / limit)) };
}

export async function listarCategorias() {
  const [rows] = await pool.query(
    `SELECT category AS categoria, COUNT(*) AS qtd FROM ${T} WHERE category IS NOT NULL AND category <> '' GROUP BY category ORDER BY category`
  );
  return rows;
}

export async function criarProduto(p) {
  const [r] = await pool.query(
    `INSERT INTO ${T} (name, descricao, price, stock, category, imagem) VALUES (?,?,?,?,?,?)`,
    [p.nome, p.descricao || null, Number(p.preco) || 0, parseInt(p.estoque) || 0, p.categoria || 'Outros', p.imagem || null]
  );
  return r.insertId;
}

export async function atualizarProduto(id, p) {
  const campos = {
    nome: 'name',
    descricao: 'descricao',
    preco: 'price',
    estoque: 'stock',
    categoria: 'category',
    imagem: 'imagem',
  };
  const sets = [];
  const vals = [];

  for (const [campoApp, campoDb] of Object.entries(campos)) {
    if (p[campoApp] !== undefined) {
      sets.push(`${campoDb} = ?`);
      vals.push(campoApp === 'preco' ? Number(p[campoApp]) : campoApp === 'estoque' ? parseInt(p[campoApp]) : p[campoApp]);
    }
  }
  if (!sets.length) return 0;
  const [r] = await pool.query(`UPDATE ${T} SET ${sets.join(', ')} WHERE id = ?`, [...vals, id]);
  return r.affectedRows;
}

export async function removerProduto(id) {
  const [r] = await pool.query(`DELETE FROM ${T} WHERE id = ?`, [id]);
  return r.affectedRows;
}
