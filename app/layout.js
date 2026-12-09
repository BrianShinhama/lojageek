import './globals.css';
import Link from 'next/link';
import { Bricolage_Grotesque, DM_Sans } from 'next/font/google';
import Navbar from '@/components/Navbar';
import { getUsuario } from '@/lib/auth';
import { imagens } from '@/config/imagens';

const titulo = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-titulo', weight: ['500', '700', '800'] });
const corpo = DM_Sans({ subsets: ['latin'], variable: '--font-corpo' });

// ✏️ Texto da faixa no topo do site. Deixe '' para esconder.
const AVISO_TOPO = 'Pagamento demonstrativo — nenhuma cobrança real será realizada';

export const metadata = {
  title: 'Loja Geek — HQs, Funkos, jogos e muito mais',
  description: 'Milhares de produtos geek em um só lugar.',
  icons: { icon: imagens.favicon },
};

// Aplica o tema salvo antes de renderizar, evitando "piscar" branco
const temaScript = `(function(){try{var t=localStorage.getItem('tema');if(!t){t=matchMedia('(prefers-color-scheme: light)').matches?'claro':'escuro'}document.documentElement.dataset.tema=t}catch(e){document.documentElement.dataset.tema='escuro'}})()`;

export default function RootLayout({ children }) {
  const usuario = getUsuario();
  const ano = new Date().getFullYear();

  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${titulo.variable} ${corpo.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: temaScript }} />
      </head>
      <body>
        <a href="#conteudo" className="pular-conteudo">Pular para o conteúdo</a>

        {AVISO_TOPO && <div className="aviso-topo">{AVISO_TOPO}</div>}

        <Navbar usuario={usuario ? { nome: usuario.nome, role: usuario.role } : null} />

        <main id="conteudo" className="container">{children}</main>

        <footer className="rodape">
          <div className="container">
            <div className="rodape-grade">
              <div className="rodape-marca">
                <Link href="/" className="logo">
                  <img src={imagens.logo} alt="" />
                  <span>Loja Geek</span>
                </Link>
                <p>HQs, colecionáveis, jogos e vestuário para quem leva a nerdice a sério.</p>
              </div>

              <nav aria-label="Loja">
                <h3>Loja</h3>
                <ul>
                  <li><Link href="/">Todos os produtos</Link></li>
                  {usuario?.role === 'admin' && <li><Link href="/admin">Painel admin</Link></li>}
                </ul>
              </nav>

              {!usuario && (
                <nav aria-label="Conta">
                  <h3>Conta</h3>
                  <ul>
                    <li><Link href="/login">Entrar</Link></li>
                    <li><Link href="/cadastro">Criar conta</Link></li>
                  </ul>
                </nav>
              )}
            </div>

            {imagens.marcas.length > 0 && (
              <div className="marcas">
                {imagens.marcas.map((m) => (
                  <img key={m.nome} src={m.src} alt={m.nome} />
                ))}
              </div>
            )}

            <div className="rodape-fim">
              <span>© {ano} Loja Geek. Feito por nerds, para nerds.</span>
              <span>Pressione Start para continuar.</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
