// 🎨 ARQUIVO DE IMAGENS E LOGOS DA LOJA
// Coloque os arquivos dentro de /public/imagens/... e registre aqui.
// Os caminhos começam com "/imagens/" (a pasta "public" não entra no caminho).

export const imagens = {
  // Logo do topo do site (use .svg ou .png com fundo transparente)
  logo: '/imagens/logos/logo.svg',

  // Ícone da aba do navegador
  favicon: '/imagens/logos/logo.svg',

  // Imagem usada quando o produto não tem foto
  produtoPadrao: '/imagens/produtos/sem-imagem.svg',

  // Banner principal da home (deixe '' para esconder)
  banner: '',

  // Imagens por categoria (opcional). A chave é o nome EXATO da categoria no banco.
  categorias: {
    // 'Funko Pop': '/imagens/categorias/funko.png',
    // 'Mangás': '/imagens/categorias/mangas.png',
  },

  // Logos de parceiros/marcas (opcional, aparecem no rodapé)
  marcas: [
    // { nome: 'Marvel', src: '/imagens/logos/marvel.png' },
  ],
};

export function imagemDoProduto(produto) {
  return produto?.imagem || imagens.produtoPadrao;
}
