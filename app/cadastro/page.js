'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function Cadastro() {
  const router = useRouter();
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);
    const f = new FormData(e.target);
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: f.get('nome'),
        email: f.get('email'),
        senha: f.get('senha'),
        codigoAdmin: f.get('codigoAdmin'),
      }),
    });
    const data = await res.json();
    setCarregando(false);
    if (!res.ok) return setErro(data.erro);
    router.push(data.role === 'admin' ? '/admin' : '/');
    router.refresh();
  }

  return (
    <div className="auth-box">
      <h1>Criar conta</h1>
      {erro && <p className="msg-erro" role="alert">{erro}</p>}
      <form onSubmit={enviar}>
        <div className="campo">
          <label htmlFor="nome">Nome</label>
          <input className="input" id="nome" name="nome" required autoComplete="name" />
        </div>
        <div className="campo">
          <label htmlFor="email">E-mail</label>
          <input className="input" id="email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="campo">
          <label htmlFor="senha">Senha (mín. 6 caracteres)</label>
          <input className="input" id="senha" name="senha" type="password" required minLength={6} autoComplete="new-password" />
        </div>
        <details className="admin-opcao">
          <summary>Sou administrador</summary>
          <div className="campo">
            <label htmlFor="codigoAdmin">Código de administrador</label>
            <input className="input" id="codigoAdmin" name="codigoAdmin" type="password" />
          </div>
        </details>
        <button className="btn" disabled={carregando}>{carregando ? 'Criando…' : 'Criar conta'}</button>
      </form>
      <p className="auth-troca">Já tem conta? <Link href="/login">Entrar</Link></p>
    </div>
  );
}
