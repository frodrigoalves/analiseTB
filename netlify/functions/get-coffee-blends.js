import { neon } from '@neondatabase/serverless';

export async function handler(event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  try {
    if (!process.env.DATABASE_URL) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'DATABASE_URL não configurada' }) };
    }

    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`
      SELECT id, name, origin, notes, created_at
      FROM favorite_coffee_blends
      ORDER BY id
    `;

    return { statusCode: 200, headers, body: JSON.stringify({ total: rows.length, blends: rows }) };
  } catch (err) {
    // Mensagem amigável quando a tabela não existe
    if (String(err?.message || '').includes('relation "favorite_coffee_blends"')) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({
          error: 'Tabela favorite_coffee_blends não encontrada',
          hint: 'Crie a tabela no Neon ou rode o script de seed.'
        })
      };
    }
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
}

