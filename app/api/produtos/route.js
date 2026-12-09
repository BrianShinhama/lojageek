import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/auth';
import { listarProdutos, criarProduto } from '@/lib/produtos';

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const data = await listarProdutos({
    q: sp.get('q') || '',
    categoria: sp.get('categoria') || '',
    page: Number(sp.get('page')) || 1,
    limit: Math.min(Number(sp.get('limit')) || 24, 100),
    baixoEstoque: sp.get('baixoEstoque') === '1',
  });
  return NextResponse.json(data);
}

export async function POST(req) {
  if (!getAdmin()) return NextResponse.json({ erro: 'Acesso negado.' }, { status: 403 });
  const p = await req.json();
  if (!p.nome?.trim()) return NextResponse.json({ erro: 'Informe o nome do produto.' }, { status: 400 });
  const id = await criarProduto(p);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
