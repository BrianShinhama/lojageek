# Loja Geek (Next.js + MySQL)

Front e back no mesmo repositório (Next.js App Router + rotas de API).

## Como rodar

1. `npm install`
2. Copie `.env.local.example` para `.env.local` e preencha usuário/senha do MySQL, `JWT_SECRET` e `ADMIN_CODE`.
3. Rode o `schema.sql` no MySQL (cria a tabela `usuarios`; a `produtos` só se ainda não existir).
4. `npm run dev` e abra http://localhost:3000

## Primeiro admin
Em **Criar conta**, abra "Sou administrador" e digite o `ADMIN_CODE` do `.env.local`.

## Colunas do banco
O código espera a tabela `produtos` com: `id, nome, descricao, preco, estoque, categoria, imagem`.
Se os seus nomes forem diferentes, ajuste só em `lib/produtos.js`.

## Imagens e logos
Coloque os arquivos em `public/imagens/` e registre em `config/imagens.js`.
Para fotos de produtos, grave na coluna `imagem` um caminho como `/imagens/produtos/goku.jpg` (ou uma URL completa).

## Estrutura
- `app/page.js` — vitrine com busca, categorias e paginação
- `app/login`, `app/cadastro` — autenticação (cookie JWT httpOnly)
- `app/admin` — painel (só admin): adicionar, editar, remover, preço e estoque
- `app/api/*` — rotas de back-end
- `components/` — Navbar, ProductCard, ThemeToggle, AdminPanel
