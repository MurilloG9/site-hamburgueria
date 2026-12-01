# Relato do projeto

## Integrantes DS3
Leonardo velloso da silva
Murillo Gomes de Almeida
Nicolas do prado santiago
Valter josé forster junior

## Tema

Cardapio e gerenciamento de produtos para uma hamburgueria.

## Prompts utilizados e contribuicao da IA

1. "Analise os arquivos deste projeto e compare as funcionalidades e tecnologias existentes com cada requisito do projeto pratico. Organize o resultado em uma lista de itens atendidos, parciais e pendentes, citando os arquivos relevantes."
   - A IA identificou que a versao inicial usava JavaScript puro e armazenamento local, sem frontend React, API ou banco de dados.
2. "Evolua este cardapio de hamburgueria para React com Vite e uma API Node.js/Express conectada ao MongoDB. Implemente cadastro e login com senha protegida por hash e token JWT; proteja as rotas de produtos e permita que cada usuario liste, cadastre e exclua somente os proprios produtos. Valide os dados e mantenha o tema visual existente."
   - A IA estruturou o frontend e o backend e implementou autenticacao, validacao e persistencia de produtos por usuario.
3. "Prepare este projeto para deploy com frontend na Vercel e backend na Railway. Use variaveis de ambiente para a URL da API e os segredos do servidor, configure CORS para o dominio do frontend, use a porta definida pelo ambiente e inclua o rewrite necessario para as rotas do React. Documente os passos sem incluir credenciais no repositorio."
   - A IA adicionou exemplos seguros de configuracao, o rewrite da Vercel e orientacoes de deploy sem expor segredos.

## Problema resolvido com ajuda da IA

O site inicial guardava os usuarios e produtos somente no navegador e nao validava o acesso em um backend. Com a ajuda da IA, a aplicacao passou a usar uma API Express, autenticacao por token e persistencia de dados no MongoDB.
