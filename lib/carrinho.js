'use client';

export const CHAVE_CARRINHO = 'lojageek-carrinho';
export const CHAVE_ENDERECOS = 'lojageek-enderecos';

export function lerCarrinho() {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(CHAVE_CARRINHO) || '[]'); }
  catch { return []; }
}

export function salvarCarrinho(itens) {
  localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itens));
  window.dispatchEvent(new Event('carrinho-atualizado'));
}

export function adicionarProduto(produto, quantidade = 1) {
  const itens = lerCarrinho();
  const indice = itens.findIndex((item) => item.id === produto.id);
  if (indice >= 0) itens[indice].quantidade = Math.min((itens[indice].quantidade || 1) + quantidade, produto.estoque || 99);
  else itens.push({ id: produto.id, nome: produto.nome, preco: Number(produto.preco), imagem: produto.imagem || '', estoque: produto.estoque || 0, quantidade });
  salvarCarrinho(itens);
  return itens;
}

export function alterarQuantidade(id, quantidade) {
  const itens = lerCarrinho().map((item) => item.id === id
    ? { ...item, quantidade: Math.max(1, Math.min(Number(quantidade) || 1, item.estoque || 99)) }
    : item);
  salvarCarrinho(itens);
}

export function removerProduto(id) {
  salvarCarrinho(lerCarrinho().filter((item) => item.id !== id));
}

export function limparCarrinho() {
  salvarCarrinho([]);
}

export function lerEnderecos() {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(CHAVE_ENDERECOS) || '[]'); }
  catch { return []; }
}

export function salvarEndereco(endereco) {
  const enderecos = lerEnderecos();
  const novo = { ...endereco, id: endereco.id || String(Date.now()) };
  const outros = enderecos.filter((item) => item.id !== novo.id);
  localStorage.setItem(CHAVE_ENDERECOS, JSON.stringify([novo, ...outros].slice(0, 5)));
  return novo;
}
