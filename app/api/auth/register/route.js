import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { pool } from '@/lib/db';
import { criarToken, cookieOpts } from '@/lib/auth';

export async function POST(req) {
  const { nome, email, senha, codigoAdmin } = await req.json();

  if (!nome?.trim() || !email?.trim() || !senha) {
    return NextResponse.json({ erro: 'Preencha nome, e-mail e senha.' }, { status: 400 });
  }
  if (senha.length < 6) {
    return NextResponse.json({ erro: 'A senha precisa ter pelo menos 6 caracteres.' }, { status: 400 });
  }

  const [existe] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email.trim().toLowerCase()]);
  if (existe.length) {
    return NextResponse.json({ erro: 'Este e-mail já está cadastrado.' }, { status: 409 });
  }

  let role = 'cliente';
  if (codigoAdmin) {
    if (process.env.ADMIN_CODE && codigoAdmin === process.env.ADMIN_CODE) role = 'admin';
    else return NextResponse.json({ erro: 'Código de administrador inválido.' }, { status: 403 });
  }

  const senha_hash = await bcrypt.hash(senha, 10);
  const [r] = await pool.query(
    'INSERT INTO usuarios (nome, email, senha_hash, role) VALUES (?,?,?,?)',
    [nome.trim(), email.trim().toLowerCase(), senha_hash, role]
  );

  const user = { id: r.insertId, nome: nome.trim(), email: email.trim().toLowerCase(), role };
  const res = NextResponse.json({ ok: true, role });
  res.cookies.set('token', criarToken(user), cookieOpts);
  return res;
}
