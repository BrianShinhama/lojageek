'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function Login() {
  const router = useRouter();
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    const f = new FormData(e.target);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: f.get('email'), senha: f.get('senha') }),
    });
    const data = await res.json();
    setCarregando(false);
    if (!res.ok) return setErro(data.erro);
    router.push(data.role === 'admin' ? '/admin' : '/');
    router.refresh();
  }

  return (
    <div className="auth-box">
      <h1>Entrar</h1>
      {erro && <p className="msg-erro" role="alert">{erro}</p>}
      <form onSubmit={enviar}>
        <div className="campo">
          <label htmlFor="email">E-mail</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="campo">
          <label htmlFor="senha">Senha</label>
          <input className="input" id="senha" name="senha" type="password" required autoComplete="current-password" />
        </div>
        <button className="btn" disabled={carregando}>{carregando ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <p className="auth-troca">Ainda não tem conta? <Link href="/cadastro">Criar conta</Link></p>
    </div>
  );
}
