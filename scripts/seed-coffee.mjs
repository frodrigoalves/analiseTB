import { neon } from '@neondatabase/serverless';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL não configurada. Ex.: DATABASE_URL="postgres://..." node scripts/seed-coffee.mjs');
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

const up = async () => {
  await sql`
    CREATE TABLE IF NOT EXISTS favorite_coffee_blends (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      origin TEXT,
      notes TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `;

  await sql`
    INSERT INTO favorite_coffee_blends (name, origin, notes)
    VALUES
      ('Morning Joy', 'Ethiopia', 'Citrus, Honey, Floral'),
      ('Dark Roast Delight', 'Colombia', 'Rich, Chocolate, Nutty'),
      ('Arabica Aroma', 'Brazil', 'Smooth, Caramel, Fruity'),
      ('Robusta Revolution', 'Vietnam', 'Strong, Bold, Bitter')
    ON CONFLICT (name) DO NOTHING;
  `;
};

up()
  .then(() => {
    console.log('Seed de coffee blends aplicado com sucesso.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Erro no seed:', err);
    process.exit(1);
  });

