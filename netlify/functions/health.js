export async function handler() {
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      status: 'OK',
      message: 'TOPBUS API - Netlify Functions',
      timestamp: new Date().toISOString(),
      database: process.env.DATABASE_URL ? 'configured' : 'not configured'
    })
  };
}

