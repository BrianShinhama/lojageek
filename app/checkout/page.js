'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { lerCarrinho, lerEnderecos, salvarEndereco, limparCarrinho } from '@/lib/carrinho';

const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const vazio = {
  nome: '', cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '',
};

export default function CheckoutPage() {
  const [itens, setItens] = useState([]);
  const [enderecos, setEnderecos] = useState([]);
  const [endereco, setEndereco] = useState(vazio);
  const [frete, setFrete] = useState('padrao');
  const [pagamento, setPagamento] = useState('pix');
  const [cartao, setCartao] = useState({ nome: '', numero: '', validade: '', cvv: '' });
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState('');
  const [pedido, setPedido] = useState(null);

  useEffect(() => {
    setItens(lerCarrinho());
    setEnderecos(lerEnderecos());
  }, []);

  const opcoesFrete = {
    economico: { nome: 'Econômico', dias: '8–12 dias úteis', valor: 19.9 },
    padrao: { nome: 'Padrão', dias: '5–8 dias úteis', valor: 29.9 },
    expresso: { nome: 'Expresso', dias: '2–3 dias úteis', valor: 49.9 },
  };

  const subtotal = itens.reduce((total, item) => total + item.preco * item.quantidade, 0);
  const total = subtotal + opcoesFrete[frete].valor;

  function escolherEndereco(item) {
    setEndereco({ ...item });
  }

  function atualizarEndereco(campo, valor) {
    setEndereco((atual) => ({ ...atual, [campo]: valor }));
  }

  async function finalizar(e) {
    e.preventDefault();
    setErro('');

    if (!itens.length) {
      setErro('Seu carrinho está vazio.');
      return;
    }

    if (pagamento === 'cartao' && (!cartao.nome || cartao.numero.replace(/\D/g, '').length < 16)) {
      setErro('Preencha os dados do cartão.');
      return;
    }

    setProcessando(true);
    try {
      const resposta = await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itens,
          endereco,
          frete,
          pagamento: { metodo: pagamento, cartao: pagamento === 'cartao' ? { final: cartao.numero.slice(-4) } : null },
        }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) throw new Error(dados.erro || 'Não foi possível finalizar o pedido.');

      salvarEndereco(endereco);
      setEnderecos(lerEnderecos());
      limparCarrinho();
      setPedido(dados.pedido);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (erroCapturado) {
      setErro(erroCapturado.message);
    } finally {
      setProcessando(false);
    }
  }

  if (pedido) {
    return (
      <section className="pedido-sucesso">
        <div className="pedido-check">✓</div>
        <h1>Pedido confirmado!</h1>
        <p>Pedido nº <strong>#{pedido.id}</strong></p>
        <div className="pedido-resumo">
          <div><span>Subtotal</span><strong>{brl(pedido.subtotal)}</strong></div>
          <div><span>Frete</span><strong>{brl(pedido.frete)}</strong></div>
          <div className="pedido-total"><span>Total</span><strong>{brl(pedido.total)}</strong></div>
        </div>
        <p className="aviso-simulacao">Nenhuma cobrança real foi realizada.</p>
        <Link className="btn" href="/">Continuar comprando</Link>
      </section>
    );
  }

  if (!itens.length) {
    return (
      <section className="carrinho-vazio">
        <h1>Nada para pagar</h1>
        <p>Adicione produtos ao carrinho antes de acessar o checkout.</p>
        <Link className="btn" href="/">Voltar à loja</Link>
      </section>
    );
  }

  return (
    <form className="checkout-wrap" onSubmit={finalizar}>
      <div className="checkout-etapas">
        <h1 className="checkout-titulo">Finalizar compra simulada</h1>

        {enderecos.length > 0 && (
          <fieldset className="bloco-checkout">
            <legend>Endereços salvos</legend>
            <div className="enderecos-salvos">
              {enderecos.map((item) => (
                <button type="button" key={item.id} className="endereco-card" onClick={() => escolherEndereco(item)}>
                  <strong>{item.nome}</strong>
                  <span>{item.logradouro}, {item.numero} — {item.bairro}</span>
                  <span>{item.cidade}/{item.estado} — CEP {item.cep}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="bloco-checkout">
          <legend>1. Endereço de entrega</legend>
          <div className="form-grid">
            <div className="campo"><label>Nome do destinatário</label><input className="input" required value={endereco.nome} onChange={(e) => atualizarEndereco('nome', e.target.value)} /></div>
            <div className="campo"><label>CEP</label><input className="input" required placeholder="00000-000" value={endereco.cep} onChange={(e) => atualizarEndereco('cep', e.target.value)} /></div>
            <div className="campo campo-endereco"><label>Rua / avenida</label><input className="input" required value={endereco.logradouro} onChange={(e) => atualizarEndereco('logradouro', e.target.value)} /></div>
            <div className="campo"><label>Número</label><input className="input" required value={endereco.numero} onChange={(e) => atualizarEndereco('numero', e.target.value)} /></div>
            <div className="campo"><label>Complemento</label><input className="input" value={endereco.complemento} onChange={(e) => atualizarEndereco('complemento', e.target.value)} /></div>
            <div className="campo"><label>Bairro</label><input className="input" value={endereco.bairro} onChange={(e) => atualizarEndereco('bairro', e.target.value)} /></div>
            <div className="campo"><label>Cidade</label><input className="input" required value={endereco.cidade} onChange={(e) => atualizarEndereco('cidade', e.target.value)} /></div>
            <div className="campo"><label>Estado</label><input className="input" required maxLength="2" placeholder="SP" value={endereco.estado} onChange={(e) => atualizarEndereco('estado', e.target.value.toUpperCase())} /></div>
          </div>
        </fieldset>

        <fieldset className="bloco-checkout">
          <legend>2. Frete</legend>
          <div className="opcoes-frete">
            {Object.entries(opcoesFrete).map(([chave, opcao]) => (
              <label className={`opcao-frete ${frete === chave ? 'selecionada' : ''}`} key={chave}>
                <input type="radio" name="frete" value={chave} checked={frete === chave} onChange={(e) => setFrete(e.target.value)} />
                <span><strong>{opcao.nome}</strong><small>{opcao.dias}</small></span>
                <strong>{brl(opcao.valor)}</strong>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="bloco-checkout">
          <legend>3. Pagamento</legend>
          <div className="metodos-pagamento">
            {[['pix', 'Pix'], ['cartao', 'Cartão'], ['boleto', 'Boleto']].map(([valor, titulo]) => (
              <label className={pagamento === valor ? 'selecionado' : ''} key={valor}>
                <input type="radio" name="pagamento" value={valor} checked={pagamento === valor} onChange={(e) => setPagamento(e.target.value)} />
                {titulo}
              </label>
            ))}
          </div>

          {pagamento === 'cartao' && (
            <div className="form-grid dados-cartao">
              <div className="campo campo-endereco"><label>Nome no cartão</label><input className="input" value={cartao.nome} onChange={(e) => setCartao({ ...cartao, nome: e.target.value })} /></div>
              <div className="campo"><label>Número (dados fictícios)</label><input className="input" inputMode="numeric" placeholder="0000 0000 0000 0000" value={cartao.numero} onChange={(e) => setCartao({ ...cartao, numero: e.target.value })} /></div>
              <div className="campo"><label>Validade</label><input className="input" placeholder="12/30" value={cartao.validade} onChange={(e) => setCartao({ ...cartao, validade: e.target.value })} /></div>
              <div className="campo"><label>CVV</label><input className="input" inputMode="numeric" placeholder="123" value={cartao.cvv} onChange={(e) => setCartao({ ...cartao, cvv: e.target.value })} /></div>
            </div>
          )}

          {pagamento === 'pix' && <p className="aviso-simulacao">Ao confirmar, o Pix será aprovado automaticamente em modo de demonstração.</p>}
          {pagamento === 'boleto' && <p className="aviso-simulacao">Ao confirmar, será gerado um pedido; nenhum boleto real será emitido.</p>}
        </fieldset>
      </div>

      <aside className="resumo-pedido checkout-resumo">
        <h2>Resumo do pedido</h2>
        {itens.map((item) => (
          <div className="resumo-item" key={item.id}>
            <span>{item.quantidade}× {item.nome}</span>
            <strong>{brl(item.preco * item.quantidade)}</strong>
          </div>
        ))}
        <div className="linha-resumo"><span>Subtotal</span><strong>{brl(subtotal)}</strong></div>
        <div className="linha-resumo"><span>Frete</span><strong>{brl(opcoesFrete[frete].valor)}</strong></div>
        <div className="linha-resumo total"><span>Total</span><strong>{brl(total)}</strong></div>
        {erro && <p className="msg-erro">{erro}</p>}
        <button className="btn" type="submit" disabled={processando}>{processando ? 'Processando…' : 'Confirmar pagamento'}</button>
      </aside>
    </form>
  );
}
