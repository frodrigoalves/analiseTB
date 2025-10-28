Apps Script backend (Sheets + Drive)

IDs usados neste projeto de exemplo:
- Google Sheet: 1ZtatcnU7jwHXrso5mSIMRFQIFFUhsihUyGvRK36klSo
- Pasta do Drive: 1q7MUkSJ2vHeU7JyIZ9OQv14Ifogl3cSq

Passos
1) Crie um Apps Script (standalone) e cole o conteúdo de `docs/appscript/Code.gs`.
2) Em Project Settings → Scopes, o Apps Script solicitará permissões para Sheets e Drive.
3) Em Script Properties, crie `APP_SECRET` com um valor aleatório.
4) Faça Deploy → New deployment → Web app → acesso "Anyone with the link" e copie a URL (termina em /exec).

Config no Netlify
1) Site settings → Environment variables:
   - `APPS_SCRIPT_URL` = URL do Web App (…/exec)
   - `APPS_SCRIPT_KEY` = mesmo valor do `APP_SECRET`
2) Deploy: `npm run deploy`

Como chamar do front
- Use `analisetb/src/services/appscript.js` → função `salvarSinistroEmSheets(payload, files)`.
- Essa função chama a Netlify Function `/.netlify/functions/sheets-proxy`, que injeta o segredo no servidor e encaminha ao Apps Script.

Observações
- Limites do Apps Script: tamanho de payload e tempo de execução. Reduza quantidade/tamanho de imagens quando necessário.
- A planilha deve conter a aba `Sinistros` (o script cria se não existir). Cabeçalhos: Timestamp, ID, DataHora, Local, Onibus, Motorista, Terceiro, Testemunhas, Descricao, Imagens, PastaLink.

