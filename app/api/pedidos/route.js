import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { getUsuario } from '@/lib/auth';

export async function POST(req) {
  const body = await req.json();
  const itensCarrinho = Array.isArray(body.itens) ? body.itens : [];
  const endereco = body.endereco || {};
  const pagamento = body.pagamento || {};

  if (!itensCarrinho.length) {
    return NextResponse.json({ erro: 'Seu carrinho está vazio.' }, { status: 400 });
  }
  if (!endereco.nome || !endereco.cep || !endereco.logradouro || !endereco.numero || !endereco.cidade || !endereco.estado) {
    return NextResponse.json({ erro: 'Preencha todos os dados de entrega.' }, { status: 400 });
  }
  if (!['pix', 'cartao', 'boleto'].includes(pagamento.metodo)) {
    return NextResponse.json({ erro: 'Selecione uma forma de pagamento válida.' }, { status: 400 });
  }

  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();
    let subtotal = 0;
    const itensValidados = [];

    for (const item of itensCarrinho) {
      const id = Number(item.id);
      const quantidade = Math.max(1, Math.min(Number(item.quantidade) || 1, 99));
      const [rows] = await conexao.query('SELECT id, name AS nome, price AS preco, stock FROM products WHERE id = ? FOR UPDATE', [id]);
      const produto = rows[0];
      if (!produto) throw new Error(`Produto ${id} não encontrado.`);
      if (produto.stock < quantidade) throw new Error(`Estoque insuficiente para ${produto.nome}.`);
      subtotal += Number(produto.preco) * quantidade;
      itensValidados.push({ ...produto, quantidade });
    }

    const opcoesFrete = { economico: 19.9, padrao: 29.9, expresso: 49.9 };
    const frete = opcoesFrete[body.frete] ?? opcoesFrete.padrao;
    const total = subtotal + frete;
    const usuario = getUsuario();

    const [resultadoPedido] = await conexao.query(`
      INSERT INTO pedidos
      (usuario_id, status, subtotal, frete, total, endereco, pagamento, criado_em)
      VALUES (?, 'simulado_aprovado', ?, ?, ?, ?, ?, NOW())
    `, [
      usuario?.id || null,
      subtotal,
      frete,
      total,
      JSON.stringify(endereco),
      JSON.stringify({ metodo: pagamento.metodo, simulacao: true }),
    ]);

    for (const item of itensValidados) {
      await conexao.query(`
        INSERT INTO pedido_itens
        (pedido_id, produto_id, nome, preco, quantidade)
        VALUES (?, ?, ?, ?, ?)
      `, [resultadoPedido.insertId, item.id, item.nome, item.preco, item.quantidade]);
      await conexao.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantidade, item.id]);
    }

    if (usuario?.id) {
      await conexao.query(`
        INSERT INTO enderecos
        (usuario_id, nome, cep, logradouro, numero, complemento, bairro, cidade, estado)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [usuario.id, endereco.nome, endereco.cep, endereco.logradouro, endereco.numero,
          endereco.complemento || null, endereco.bairro || null, endereco.cidade, endereco.estado]);
    }

    await conexao.commit();
    return NextResponse.json({
      ok: true,
      pedido: {
        id: resultadoPedido.insertId,
        subtotal,
        frete,
        total,
        status: 'Pagamento aprovado (simulação)',
      },
    }, { status: 201 });
  } catch (erro) {
    await conexao.rollback();
    return NextResponse.json({ erro: erro.message || 'Não foi possível finalizar o pedido.' }, { status: 400 });
  } finally {
    conexao.release();
  }
}
