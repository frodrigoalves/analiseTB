const CONFIG = {
  SHEET_ID: '1ZtatcnU7jwHXrso5mSIMRFQIFFUhsihUyGvRK36klSo',
  SHEET_NAME: 'Sinistros',
  PARENT_FOLDER_ID: '1q7MUkSJ2vHeU7JyIZ9OQv14Ifogl3cSq',
  REQUIRE_SECRET: true,
};

function doPost(e) {
  const ok = (body) => ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
  try {
    if (CONFIG.REQUIRE_SECRET) {
      const secret = PropertiesService.getScriptProperties().getProperty('APP_SECRET') || '';
      const headerSecret = (e?.parameter?.apiKey || e?.postData?.type === 'application/json' ? JSON.parse(e.postData.contents).apiKey : '') ||
        (e?.headers && (e.headers['x-api-key'] || e.headers['X-API-Key'])) || '';
      if (!secret || headerSecret !== secret) {
        return ok({ error: 'unauthorized', message: 'Invalid API key' });
      }
    }

    let data = {};
    if (e?.postData?.contents) {
      try { data = JSON.parse(e.postData.contents); } catch (_) { data = {}; }
    }

    const { dataHora, local, onibus, motorista, terceiro, testemunhas, descricao, images } = data;
    if (!dataHora || !local || !onibus || !motorista || !descricao) {
      return ok({ error: 'missing_fields', fields: ['dataHora','local','onibus','motorista','descricao'] });
    }

    const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    const sheet = ss.getSheetByName(CONFIG.SHEET_NAME) || ss.insertSheet(CONFIG.SHEET_NAME);
    const headers = ['Timestamp','ID','DataHora','Local','Onibus','Motorista','Terceiro','Testemunhas','Descricao','Imagens','PastaLink'];
    if (sheet.getLastRow() === 0) sheet.appendRow(headers);

    const nextRow = sheet.getLastRow() + 1;
    const id = 'SIN-' + nextRow;

    const parent = DriveApp.getFolderById(CONFIG.PARENT_FOLDER_ID);
    const subfolder = parent.createFolder(id);
    const folderUrl = subfolder.getUrl();

    const fileLinks = [];
    if (Array.isArray(images)) {
      images.forEach(img => {
        if (!img?.base64) return;
        const bytes = Utilities.base64Decode(img.base64);
        const blob = Utilities.newBlob(bytes, img.mimeType || 'application/octet-stream', img.filename || ('foto-' + Date.now()));
        const file = subfolder.createFile(blob);
        fileLinks.push(file.getUrl());
      });
    }

    const row = [
      new Date(),
      id,
      dataHora,
      local,
      onibus,
      motorista,
      terceiro || '',
      testemunhas || '',
      descricao,
      fileLinks.join(' | '),
      folderUrl
    ];
    sheet.appendRow(row);

    return ok({ ok: true, id, sheetUrl: ss.getUrl(), folderUrl, fileLinks });
  } catch (err) {
    return ok({ error: 'server_error', message: String(err) });
  }
}

function doGet() {
  const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
  const sheet = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ total: 0, sinistros: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const values = sheet.getDataRange().getValues();
  const [header, ...rows] = values;
  const sinistros = rows.map(r => ({
    timestamp: r[0], id: r[1], dataHora: r[2], local: r[3], onibus: r[4], motorista: r[5], terceiro: r[6], testemunhas: r[7], descricao: r[8], imagens: String(r[9]||'').split(' | ').filter(Boolean), pastaLink: r[10]
  }));
  return ContentService.createTextOutput(JSON.stringify({ total: sinistros.length, sinistros }))
    .setMimeType(ContentService.MimeType.JSON);
}

