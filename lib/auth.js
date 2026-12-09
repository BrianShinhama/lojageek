import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const SECRET = process.env.JWT_SECRET || 'dev-secret-troque-isso';

export function criarToken(u) {
  return jwt.sign({ id: u.id, nome: u.nome, email: u.email, role: u.role }, SECRET, { expiresIn: '7d' });
}

export function getUsuario() {
  const token = cookies().get('token')?.value;
  if (!token) return null;
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

export function getAdmin() {
  const u = getUsuario();
  return u && u.role === 'admin' ? u : null;
}

export const cookieOpts = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 7,
};
