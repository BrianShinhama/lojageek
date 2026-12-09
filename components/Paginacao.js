import Link from 'next/link';

export default function Paginacao({ pagina, paginas, params }) {
  if (paginas <= 1) return null;

  const href = (p) => {
    const sp = new URLSearchParams(params);
    if (p > 1) sp.set('page', p); else sp.delete('page');
    const s = sp.toString();
    return s ? `/?${s}` : '/';
  };

  // janela de páginas ao redor da atual
  const inicio = Math.max(1, pagina - 2);
  const fim = Math.min(paginas, pagina + 2);
  const nums = [];
  for (let i = inicio; i <= fim; i++) nums.push(i);

  return (
    <nav className="paginacao" aria-label="Paginação">
      {pagina > 1 && <Link className="btn secundario pequeno" href={href(pagina - 1)}>Anterior</Link>}
      {inicio > 1 && <Link className="chip" href={href(1)}>1</Link>}
      {nums.map((n) => (
        <Link key={n} className={`chip ${n === pagina ? 'ativo' : ''}`} href={href(n)}>{n}</Link>
      ))}
      {fim < paginas && <Link className="chip" href={href(paginas)}>{paginas}</Link>}
      {pagina < paginas && <Link className="btn secundario pequeno" href={href(pagina + 1)}>Próxima</Link>}
    </nav>
  );
}
