'use client';
import { useState } from 'react';
import { imagemDoProduto } from '@/config/imagens';
import { useRouter } from 'next/navigation';
import { adicionarProduto } from '@/lib/carrinho';

const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function ProductCard({ produto }) {
  const router = useRouter();
  const [aviso, setAviso] = useState('');
  const esgotado = produto.estoque <= 0;
  const poucas = produto.estoque > 0 && produto.estoque <= 5;

  function acao(tipo) {
    if (esgotado) return;
    adicionarProduto(produto);
    setAviso(tipo === 'comprar' ? 'Indo para o checkout…' : 'Adicionado ao carrinho!');
    if (tipo === 'comprar') {
      setTimeout(() => router.push('/carrinho'), 350);
    } else {
      setTimeout(() => setAviso(''), 1800);
    }
  }

  return (
    <article className="card">
      <div className="card-img">
        <img src={imagemDoProduto(produto)} alt={produto.nome} loading="lazy" />
        {esgotado && <span className="selo esgotado">Esgotado</span>}
        {poucas && <span className="selo">Só {produto.estoque} restantes</span>}
      </div>
      <div className="card-corpo">
        {produto.categoria && <span className="card-cat">{produto.categoria}</span>}
        <h3>{produto.nome}</h3>
        {produto.descricao && <p className="card-desc">{produto.descricao}</p>}
        <div className="preco">{brl(produto.preco)}</div>
        <div className="card-acoes">
          <button className="btn" disabled={esgotado} onClick={() => acao('comprar')}>
            {aviso || 'Comprar'}
          </button>
          <button className="btn secundario" disabled={esgotado} onClick={() => acao('carrinho')} aria-label="Adicionar ao carrinho">
            🛒
          </button>
        </div>
      </div>
    </article>
  );
}
