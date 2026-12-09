import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { pool } from '@/lib/db';
import { criarToken, cookieOpts } from '@/lib/auth';

export async function POST(req) {
  const { email, senha } = await req.json();
  const [rows] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [(email || '').trim().toLowerCase()]);
  const u = rows[0];

  if (!u || !(await bcrypt.compare(senha || '', u.senha_hash))) {
    return NextResponse.json({ erro: 'E-mail ou senha incorretos.' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true, role: u.role });
  res.cookies.set('token', criarToken(u), cookieOpts);
  return res;
}
