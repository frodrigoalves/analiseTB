# TOPBUS Sinistros – Estado e Deploy

Este repositório contém:
- Front-end React (Create React App + Tailwind) em `analisetb/`
- API serverless (Netlify Functions) em `netlify/functions/`
- Schema do banco (Drizzle ORM) em `drizzle/schema.js`

Resumo do funcionamento:
- O front consome as rotas `/.netlify/functions/*` (já configurado em `analisetb/src/services/api.js`).
- As Functions usam `OPENAI_API_KEY` e `DATABASE_URL` do ambiente do Netlify (lado servidor).

Requisitos:
- Node 18
- Netlify CLI (para desenvolvimento local): `npm i -g netlify-cli` ou use o `npx` dos scripts.

Scripts na raiz:
- `npm run dev` – roda `netlify dev` (front + functions)
- `npm start` – roda o front (CRA) a partir de `analisetb/`
- `npm run build` – build de produção do front (gera `analisetb/build`)
- `npm run deploy` – deploy de produção via Netlify CLI
- `npm run db:push` – aplica o schema do Drizzle ao Postgres

Variáveis de ambiente (não commitar):
- `OPENAI_API_KEY` – chave da OpenAI (USO NO SERVIDOR)
- `DATABASE_URL` – conexão Postgres/Neon (USO NO SERVIDOR)

Importante: não exponha a chave no cliente. Removemos `REACT_APP_OPENAI_API_KEY` do código/arquivos locais. Gere/roteie a sua chave no painel da OpenAI, já que houve exposição anterior por engano.

Desenvolvimento local
1) Instalar dependências:
   - Raiz: `npm install`
   - App: `cd analisetb && npm install`
2) Criar `OPENAI_API_KEY` e `DATABASE_URL` localmente (apenas se quiser usar `netlify dev` sem puxar do site):
   - Crie `.env.local` na raiz com:
     - `OPENAI_API_KEY=...`
     - `DATABASE_URL=...`
3) Subir com Functions: `npm run dev` (usa Netlify Dev)

Banco de dados (Drizzle + Postgres/Neon)
1) Crie o banco no Neon e copie a `DATABASE_URL`.
2) Aplique o schema:
   - macOS/Linux: `DATABASE_URL="postgres://..." npm run db:push`
   - Windows (PowerShell): `$env:DATABASE_URL="postgres://..."; npm run db:push`
3) Health check: `GET /.netlify/functions/health` deve retornar `database: "configured"`.

Deploy (Netlify)
Opção A – Git baseado (recomendada)
- Conecte o repositório no Netlify.
- O `netlify.toml` já define:
  - `base = "analisetb"`, `command = "npm run build"`, `publish = "build"`, `functions = "../netlify/functions"`.
- Defina no painel do site (Site settings → Environment variables):
  - `OPENAI_API_KEY`
  - `DATABASE_URL`
- A cada push para a branch principal, o Netlify faz o build e publica.

Opção B – CLI
- Login: `npx netlify login`
- Vincular site: `npx netlify init` (ou `npx netlify link` se já existir)
- Definir env vars: `npx netlify env:set OPENAI_API_KEY <sua_key>` e `npx netlify env:set DATABASE_URL <sua_url>`
- Build: `npm run build`
- Deploy: `npm run deploy`

Estrutura principal
- `analisetb/` – App React (CRA + Tailwind)
- `netlify/functions/` – Functions `analisar-sinistro`, `listar-sinistros`, `health`
- `drizzle/schema.js` – Schema (tabelas `sinistros` e `arquivos`)
- `netlify.toml` – Config do build/redirects/Node

Notas
- Se seu arquivo local `c:/Users/Lenga/Desktop/ps/index.html` é um protótipo, não faz parte do build. O index real é `analisetb/public/index.html` e é empacotado pelo CRA.
- Caso o build local esteja OK, mas a API falhe em produção, verifique se as variáveis estão definidas no Netlify e se o IP outbound do Netlify pode acessar seu banco (se houver restrições).
