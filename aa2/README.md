# Bora

Projeto da disciplina Web 2.

Gustavo Gonçalves de Souza Geraldelli, RA 800523

O Bora é uma aplicação para ajudar a encontrar lugares e atividades de acordo com categoria, preço e distância. Os lugares, as avaliações e as coordenadas dos marcadores usam dados de exemplo.

## Páginas

- `/` - sugestões de lugares, filtros de categoria, distância e preço e opção de favoritar.
- `/detalhes/:id` - informações, avaliações e formulário para avaliar o lugar com foto opcional.
- `/favoritos` - lugares salvos no `localStorage`, com opção de remover favoritos.
- `/mapa` - mapa com marcadores dos lugares, links para detalhes e localização do usuário mediante permissão.
- `/preferencias` - categorias favoritas, distância máxima e modo escuro.

O frontend usa React, Vite, React Router, Tailwind CSS compilado localmente e Leaflet com OpenStreetMap. O catálogo é compartilhado entre as páginas pelo Context do React. Favoritos, preferências e tema ficam no `localStorage`, e a localização autorizada fica na sessão do navegador.

O backend usa Node.js e Express. As rotas `GET /api/lugares` e `GET /api/lugares/:id` consultam o catálogo. A rota `POST /api/lugares/:id/avaliacoes` recebe avaliações e fotos por formulário. As avaliações ficam em `backend/dados.json` e as fotos enviadas ficam em `backend/fotos/`.

## Como executar

Na pasta do projeto, instale as dependências:

```bash
npm install
```

Inicie o backend em um terminal:

```bash
npm run backend
```

Em outro terminal, na mesma pasta, inicie o frontend:

```bash
npm run dev
```

Abra o endereço mostrado pelo Vite. O backend utiliza `http://127.0.0.1:3001` e precisa permanecer em execução.

Para verificar o build, execute `npm run build`. Para visualizar o build localmente, mantenha o backend ligado e execute `npm run preview`.
