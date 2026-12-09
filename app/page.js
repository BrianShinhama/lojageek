import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import Paginacao from '@/components/Paginacao';
import { listarProdutos, listarCategorias } from '@/lib/produtos';
import { imagens } from '@/config/imagens';

export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }) {
  const q = (searchParams.q || '').trim();
  const categoria = searchParams.categoria || '';
  const pagina = Math.max(1, Number(searchParams.page) || 1);

  let dados = { produtos: [], total: 0, paginas: 1 };
  let categorias = [];
  let erroDb = null;
  try {
    [dados, categorias] = await Promise.all([
      listarProdutos({ q, categoria, page: pagina, limit: 24 }),
      listarCategorias(),
    ]);
  } catch (e) {
    erroDb = e?.message || 'Erro desconhecido ao consultar o banco.';
  }

  if (erroDb) {
    return (
      <div className="vazio">
        <h2>Não consegui conectar ao banco lojageek</h2>
        <p style={{ marginTop: '.8rem' }}>Confira o arquivo <code>.env.local</code> e se o MySQL está rodando.</p>
        <p style={{ marginTop: '.5rem', fontSize: '.85rem' }}>{erroDb}</p>
      </div>
    );
  }

  const params = {};
  if (q) params.q = q;
  if (categoria) params.categoria = categoria;

  const linkCat = (c) => {
    const sp = new URLSearchParams();
    if (q) sp.set('q', q);
    if (c) sp.set('categoria', c);
    const s = sp.toString();
    return s ? `/?${s}` : '/';
  };

  return (
    <>
      {!q && !categoria && (
        <section className="hero">
          <h1>Tudo o que um nerd precisa, em um só inventário.</h1>
          <p>{dados.total.toLocaleString('pt-BR')} itens entre HQs, colecionáveis, jogos e vestuário geek.</p>
          {imagens.banner && <img className="banner" src={imagens.banner} alt="Destaques da Loja Geek" />}
        </section>
      )}

      <div className="categorias" role="list">
        <Link href={linkCat('')} className={`chip ${!categoria ? 'ativo' : ''}`}>Todas</Link>
        {categorias.map((c) => (
          <Link key={c.categoria} href={linkCat(c.categoria)} className={`chip ${categoria === c.categoria ? 'ativo' : ''}`}>
            {c.categoria} ({c.qtd})
          </Link>
        ))}
      </div>

      {(q || categoria) && (
        <p className="resultado-info">
          {dados.total.toLocaleString('pt-BR')} resultado(s)
          {q && <> para “{q}”</>}
          {categoria && <> em {categoria}</>}
        </p>
      )}

      {dados.produtos.length === 0 ? (
        <div className="vazio">
          <h2>Nenhum item encontrado</h2>
          <p>Tente outra palavra ou <Link href="/" style={{ textDecoration: 'underline' }}>limpe os filtros</Link>.</p>
        </div>
      ) : (
        <div className="grade">
          {dados.produtos.map((p) => <ProductCard key={p.id} produto={p} />)}
        </div>
      )}

      <Paginacao pagina={pagina} paginas={dados.paginas} params={params} />
    </>
  );
}
