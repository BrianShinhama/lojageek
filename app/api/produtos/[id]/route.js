import { NextResponse } from 'next/server';
import { getAdmin } from '@/lib/auth';
import { atualizarProduto, removerProduto } from '@/lib/produtos';

export async function PUT(req, { params }) {
  if (!getAdmin()) return NextResponse.json({ erro: 'Acesso negado.' }, { status: 403 });
  const n = await atualizarProduto(Number(params.id), await req.json());
  return NextResponse.json({ ok: true, alterados: n });
}

export async function DELETE(_req, { params }) {
  if (!getAdmin()) return NextResponse.json({ erro: 'Acesso negado.' }, { status: 403 });
  const n = await removerProduto(Number(params.id));
  return NextResponse.json({ ok: true, removidos: n });
}
