export async function handler(event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    const APPS_SCRIPT_URL = process.env.APPS_SCRIPT_URL; // ex: https://script.google.com/macros/s/DEPLOY_ID/exec
    const APPS_SCRIPT_KEY = process.env.APPS_SCRIPT_KEY; // Script property "APP_SECRET"
    if (!APPS_SCRIPT_URL || !APPS_SCRIPT_KEY) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'APPS_SCRIPT_URL/APPS_SCRIPT_KEY não configurados' }) };
    }

    const payload = JSON.parse(event.body || '{}');
    // Anexa o segredo no servidor (não expõe ao cliente)
    const body = JSON.stringify({ ...payload, apiKey: APPS_SCRIPT_KEY });

    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' }, // evita preflight no Apps Script
      body
    });

    const text = await res.text();
    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? JSON.parse(text) : { raw: text };

    return { statusCode: res.status, headers, body: JSON.stringify(data) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'proxy_error', message: String(err) }) };
  }
}
