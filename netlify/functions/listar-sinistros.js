import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { sinistros } from '../../drizzle/schema.js';
import { desc } from 'drizzle-orm';

export async function handler(event) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  try {
    if (!process.env.DATABASE_URL) {
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'DATABASE_URL não configurada' }) };
    }
    const sql = neon(process.env.DATABASE_URL);
    const db = drizzle(sql);

    const lista = await db
      .select()
      .from(sinistros)
      .orderBy(desc(sinistros.criadoEm))
      .limit(50);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ total: lista.length, sinistros: lista })
    };
  } catch (error) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
  }
}
