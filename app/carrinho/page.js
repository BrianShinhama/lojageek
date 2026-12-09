'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { lerCarrinho, alterarQuantidade, removerProduto } from '@/lib/carrinho';
import { imagemDoProduto } from '@/config/imagens';

const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function CarrinhoPage() {
  const [itens, setItens] = useState([]);

  useEffect(() => setItens(lerCarrinho()), []);

  function atualizar() {
    setItens(lerCarrinho());
  }

  const subtotal = itens.reduce((total, item) => total + item.preco * item.quantidade, 0);

  if (!itens.length) {
    return (
      <section className="carrinho-vazio">
        <h1>Seu carrinho está vazio</h1>
        <p>Adicione produtos da loja para iniciar o pagamento simulador.</p>
        <Link className="btn" href="/">Explorar produtos</Link>
      </section>
    );
  }

  return (
    <section className="checkout-wrap">
      <div>
        <h1 className="checkout-titulo">Seu carrinho</h1>
        <div className="lista-carrinho">
          {itens.map((item) => (
            <article className="item-carrinho" key={item.id}>
              <img src={imagemDoProduto({ imagem: item.imagem })} alt={item.nome} />
              <div className="item-dados">
                <h2>{item.nome}</h2>
                <strong>{brl(item.preco)}</strong>
              </div>
              <div className="item-controles">
                <label>
                  Quantidade
                  <input
                    className="input qtd-input"
                    type="number"
                    min="1"
                    max={item.estoque || 99}
                    value={item.quantidade}
                    onChange={(e) => { alterarQuantidade(item.id, e.target.value); atualizar(); }}
                  />
                </label>
                <button className="btn perigo pequeno" onClick={() => { removerProduto(item.id); atualizar(); }}>
                  Remover
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <aside className="resumo-pedido">
        <h2>Resumo</h2>
        <div className="linha-resumo"><span>Subtotal</span><strong>{brl(subtotal)}</strong></div>
        <p className="resumo-aviso">O frete será calculado no próximo passo.</p>
        <Link className="btn" href="/checkout">Continuar para entrega</Link>
      </aside>
    </section>
  );
}
