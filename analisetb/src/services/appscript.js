// Serviço para enviar dados ao Apps Script via Function proxy
// Evita expor o APP_SECRET no cliente.

export async function salvarSinistroEmSheets(payload, files = []) {
  // Converte FileList para base64, quando existir
  const images = await Promise.all(
    (files || []).map(
      f => new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = String(reader.result).split(',')[1];
          resolve({ filename: f.name, mimeType: f.type, base64 });
        };
        reader.readAsDataURL(f);
      })
    )
  );

  const res = await fetch('/.netlify/functions/sheets-proxy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, images })
  });

  if (!res.ok) {
    let msg = 'Falha ao salvar em Sheets';
    try { const j = await res.json(); msg = j.message || j.error || msg; } catch {}
    throw new Error(msg);
  }
  return res.json();
}

