# Burger Hub

Aplicacao full stack para cadastrar e consultar o cardapio de uma hamburgueria.

## Tecnologias

- Frontend: React, Vite e React Router
- Backend: Node.js, Express e JWT
- Banco de dados: MongoDB Atlas com Mongoose
- Deploy: Vercel (frontend) e Railway (backend)

## Rodar localmente

Requisitos: Node.js 20 ou superior e uma instancia MongoDB local ou Atlas.

1. Configure a API:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

   Edite `backend/.env` e informe `MONGODB_URI` e um `JWT_SECRET` forte.

2. Em um terminal, instale e inicie o backend:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

3. Em outro terminal, instale e inicie o frontend:

   ```powershell
   cd frontend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

   Abra o endereco mostrado pelo Vite (normalmente `http://localhost:5173`).

## API

- `GET /api/health` - verifica se a API esta ativa.
- `POST /api/auth/register` - cria uma conta e retorna token JWT.
- `POST /api/auth/login` - valida e-mail/senha no servidor e retorna token JWT.
- `GET /api/products` - lista produtos do usuario autenticado; aceita `q` e `category`.
- `POST /api/products` - cria produto para o usuario autenticado.
- `DELETE /api/products/:id` - remove produto pertencente ao usuario autenticado.

As senhas sao armazenadas com bcrypt. As rotas de produtos exigem `Authorization: Bearer <token>`. Cada usuario so pode listar, criar e excluir os proprios produtos.

## Publicar no GitHub

Crie um repositorio vazio no GitHub e, na raiz deste projeto, execute:

```powershell
git init
git add .
git commit -m "Cria aplicacao full stack Burger Hub"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

Substitua a URL pelo endereco do repositorio criado. O `.gitignore` exclui arquivos `.env`; nunca envie a URI do banco, `JWT_SECRET` ou outros segredos.

## Publicar o backend na Railway

1. Crie um cluster MongoDB Atlas, um usuario de banco com senha forte e configure o acesso de rede para a Railway. O Atlas pode exigir `0.0.0.0/0` quando o provedor nao oferece IP de saida fixo; use isso apenas com credenciais fortes e permissao minima.
2. Crie um projeto Railway e conecte o repositorio GitHub. Configure o **Root Directory** como `/backend`.
3. Adicione estas variaveis no servico Railway:
   - `MONGODB_URI`: string de conexao do Atlas, com usuario, senha e nome do banco.
   - `JWT_SECRET`: valor aleatorio forte e privado.
   - `CORS_ORIGINS`: URL do frontend Vercel, sem barra final. Pode conter varias origens separadas por virgula.
4. O comando de inicio e `npm start`; a Railway fornece `PORT` automaticamente.
5. Gere um dominio publico e teste `https://SEU-DOMINIO/api/health`. A resposta deve indicar `status: "ok"` e `database: "connected"`.

## Publicar o frontend na Vercel

1. Importe o mesmo repositorio na Vercel e defina **Root Directory** como `frontend`.
2. A Vercel detecta Vite. Os comandos sao `npm run build` e a pasta de saida `dist`.
3. Configure a variavel de ambiente `VITE_API_URL` com a URL publica da Railway, sem barra no final, por exemplo `https://SEU-DOMINIO`.
4. Publique. Copie o dominio Vercel e atualize `CORS_ORIGINS` na Railway com esse dominio; se usar dominio proprio, inclua tambem a origem dele.
5. Faca novo deploy do backend e teste cadastro, login, criacao e exclusao de produtos no frontend publicado.

`frontend/vercel.json` inclui o rewrite necessario para que rotas do React Router continuem funcionando ao atualizar a pagina.

## Integrantes e uso de IA

- Integrantes: preencher com os nomes do grupo (ate 4).
- Tema: catalogo/cardapio de hamburgueria.
- Prompts de exemplo para registrar na entrega (substituam/ajustem para refletir o uso real):
  1. "Crie uma API Express com MongoDB para cadastro e login, validando dados e armazenando senhas com hash."
  2. "Implemente protecao JWT nas rotas de produtos e garanta que cada usuario acesse somente os proprios registros."
  3. "Conecte um frontend React a uma API Express por variaveis de ambiente e trate erros de autenticacao e CORS."

## Seguranca e configuracao

- `backend/.env.example` e `frontend/.env.example` sao modelos; copie-os para `.env` local e preencha conforme necessario.
- No frontend publicado, `VITE_API_URL` e publico por definicao; nunca coloque segredos nele.
- A URI do MongoDB e o segredo JWT ficam somente nas variaveis privadas do backend.
