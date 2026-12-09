'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';
import { imagens } from '@/config/imagens';
import { lerCarrinho } from '@/lib/carrinho';

function BarraBusca() {
  const router = useRouter();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get('q') || '');

  function buscar(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    router.push(`/${params.toString() ? '?' + params : ''}`);
  }

  return (
    <form className="busca" onSubmit={buscar} role="search">
      <input
        className="input"
        type="search"
        placeholder="Busque por Funko, mangá, camiseta, jogo…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Buscar produtos"
      />
      <button className="btn" type="submit">Buscar</button>
    </form>
  );
}

export default function Navbar({ usuario }) {
  const router = useRouter();
  const [carrinho, setCarrinho] = useState([]);

  useEffect(() => {
    const atualizar = () => setCarrinho(lerCarrinho());
    atualizar();
    window.addEventListener('carrinho-atualizado', atualizar);
    window.addEventListener('storage', atualizar);
    return () => {
      window.removeEventListener('carrinho-atualizado', atualizar);
      window.removeEventListener('storage', atualizar);
    };
  }, []);

  async function sair() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  return (
    <header className="navbar">
      <div className="container navbar-in">
        <Link href="/" className="logo">
          <img src={imagens.logo} alt="" />
          <span>Loja Geek</span>
        </Link>

        <Suspense fallback={<div className="busca" />}>
          <BarraBusca />
        </Suspense>

        <nav className="nav-acoes">
          <ThemeToggle />
          {usuario ? (
            <>
              <span className="nav-usuario">Olá, {usuario.nome.split(' ')[0]}</span>
              {usuario.role === 'admin' && (
                <Link href="/admin" className="btn pequeno">Painel admin</Link>
              )}
              <button className="btn secundario pequeno" onClick={sair}>Sair</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn secundario pequeno">Entrar</Link>
              <Link href="/cadastro" className="btn pequeno">Criar conta</Link>
            </>
          )}
          <Link href="/carrinho" className="btn secundario pequeno">🛒 Carrinho ({carrinho.reduce((n, item) => n + item.quantidade, 0)})</Link>
        </nav>
      </div>
    </header>
  );
}
