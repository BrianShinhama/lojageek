'use client';
import { useCallback, useEffect, useState } from 'react';
import { imagemDoProduto } from '@/config/imagens';

const vazio = { nome: '', descricao: '', preco: '', estoque: '', categoria: '', imagem: '' };

export default function AdminPanel() {
  const [lista, setLista] = useState({ produtos: [], total: 0, paginas: 1 });
  const [q, setQ] = useState('');
  const [busca, setBusca] = useState('');
  const [baixo, setBaixo] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [form, setForm] = useState(null); // null = fechado
  const [editId, setEditId] = useState(null);
  const [edicoes, setEdicoes] = useState({}); // {id: {preco, estoque}}
  const [toast, setToast] = useState('');

  const avisar = (t) => { setToast(t); setTimeout(() => setToast(''), 2200); };

  const carregar = useCallback(async () => {
    const sp = new URLSearchParams({ page: pagina, limit: 20 });
    if (busca) sp.set('q', busca);
    if (baixo) sp.set('baixoEstoque', '1');
    const res = await fetch(`/api/produtos?${sp}`);
    setLista(await res.json());
  }, [pagina, busca, baixo]);

  useEffect(() => { carregar(); }, [carregar]);

  function editarCampo(id, campo, valor) {
    setEdicoes((e) => ({ ...e, [id]: { ...e[id], [campo]: valor } }));
  }

  async function salvarLinha(p) {
    const ed = edicoes[p.id];
    if (!ed) return;
    const res = await fetch(`/api/produtos/${p.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ed),
    });
    if (!res.ok) return avisar('Erro ao salvar.');
    setEdicoes((e) => { const n = { ...e }; delete n[p.id]; return n; });
    avisar('Produto atualizado');
    carregar();
  }

  async function remover(p) {
    if (!confirm(`Remover “${p.nome}” do catálogo?`)) return;
    const res = await fetch(`/api/produtos/${p.id}`, { method: 'DELETE' });
    if (!res.ok) return avisar('Erro ao remover.');
    avisar('Produto removido');
    carregar();
  }

  function abrirNovo() { setEditId(null); setForm({ ...vazio }); }
  function abrirEdicao(p) {
    setEditId(p.id);
    setForm({ nome: p.nome, descricao: p.descricao || '', preco: p.preco, estoque: p.estoque, categoria: p.categoria || '', imagem: p.imagem || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function enviarForm(e) {
    e.preventDefault();
    const res = await fetch(editId ? `/api/produtos/${editId}` : '/api/produtos', {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) return avisar((await res.json()).erro || 'Erro ao salvar.');
    avisar(editId ? 'Produto atualizado' : 'Produto adicionado');
    setForm(null);
    carregar();
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Painel admin</h1>
          <p className="resultado-info">{lista.total.toLocaleString('pt-BR')} produtos {baixo && '(estoque baixo)'}</p>
        </div>
        <button className="btn" onClick={abrirNovo}>+ Novo produto</button>
      </div>

      {form && (
        <form className="form-produto" onSubmit={enviarForm}>
          <h2 style={{ marginBottom: '1rem' }}>{editId ? 'Editar produto' : 'Novo produto'}</h2>
          <div className="form-grid">
            <div className="campo"><label>Nome</label><input className="input" required value={form.nome} onChange={set('nome')} /></div>
            <div className="campo"><label>Categoria</label><input className="input" value={form.categoria} onChange={set('categoria')} /></div>
            <div className="campo"><label>Preço (R$)</label><input className="input" type="number" step="0.01" min="0" required value={form.preco} onChange={set('preco')} /></div>
            <div className="campo"><label>Estoque</label><input className="input" type="number" min="0" required value={form.estoque} onChange={set('estoque')} /></div>
            <div className="campo"><label>Imagem (ex: /imagens/produtos/foto.jpg)</label><input className="input" value={form.imagem} onChange={set('imagem')} /></div>
          </div>
          <div className="campo"><label>Descrição</label><textarea className="input" rows={3} value={form.descricao} onChange={set('descricao')} /></div>
          <div style={{ display: 'flex', gap: '.6rem' }}>
            <button className="btn">{editId ? 'Salvar alterações' : 'Adicionar produto'}</button>
            <button type="button" className="btn secundario" onClick={() => setForm(null)}>Cancelar</button>
          </div>
        </form>
      )}

      <div className="admin-filtros">
        <input className="input" type="search" placeholder="Buscar por nome, descrição ou categoria"
          value={q} onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { setPagina(1); setBusca(q); } }} />
        <button className="btn secundario" onClick={() => { setPagina(1); setBusca(q); }}>Buscar</button>
        <label style={{ display: 'flex', gap: '.4rem', alignItems: 'center' }}>
          <input type="checkbox" checked={baixo} onChange={(e) => { setPagina(1); setBaixo(e.target.checked); }} />
          Só estoque baixo (≤ 5)
        </label>
      </div>

      <div className="tabela-wrap">
        <table>
          <thead>
            <tr><th></th><th>Produto</th><th>Categoria</th><th>Preço (R$)</th><th>Estoque</th><th>Ações</th></tr>
          </thead>
          <tbody>
            {lista.produtos.map((p) => {
              const ed = edicoes[p.id] || {};
              const estoque = ed.estoque ?? p.estoque;
              return (
                <tr key={p.id}>
                  <td><img className="miniatura" src={imagemDoProduto(p)} alt="" /></td>
                  <td className="nome-col">{p.nome}</td>
                  <td>{p.categoria}</td>
                  <td><input className="input" type="number" step="0.01" min="0" value={ed.preco ?? p.preco} onChange={(e) => editarCampo(p.id, 'preco', e.target.value)} /></td>
                  <td>
                    <input className={`input ${estoque <= 0 ? 'estoque-zero' : estoque <= 5 ? 'estoque-baixo' : ''}`}
                      type="number" min="0" value={estoque} onChange={(e) => editarCampo(p.id, 'estoque', e.target.value)} />
                  </td>
                  <td>
                    <div className="linha-acoes">
                      <button className="btn pequeno" disabled={!edicoes[p.id]} onClick={() => salvarLinha(p)}>Salvar</button>
                      <button className="btn secundario pequeno" onClick={() => abrirEdicao(p)}>Editar</button>
                      <button className="btn perigo pequeno" onClick={() => remover(p)}>Remover</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="paginacao">
        <button className="btn secundario pequeno" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
        <span>Página {pagina} de {lista.paginas}</span>
        <button className="btn secundario pequeno" disabled={pagina >= lista.paginas} onClick={() => setPagina(pagina + 1)}>Próxima</button>
      </div>

      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
