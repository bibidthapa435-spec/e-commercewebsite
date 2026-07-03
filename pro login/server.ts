import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import pg from 'pg';

const { Client } = pg;

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON parsing middleware
  app.use(express.json());

  // Supabase Table Migration API Endpoint
  app.post('/api/supabase/migrate', async (req, res) => {
    const { connectionUri, sqlSchema } = req.body;

    if (!connectionUri) {
      res.status(400).json({ error: 'Database connection URI is required.' });
      return;
    }

    const client = new Client({
      connectionString: connectionUri,
      ssl: {
        rejectUnauthorized: false
      }
    });

    try {
      await client.connect();

      // If a schema isn't provided in the request, we can use a default schema
      const schemaToRun = sqlSchema || `
-- WALKIN. Supabase Database Schema
CREATE TABLE IF NOT EXISTS walkin_products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  image TEXT,
  is_new BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS walkin_users (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS walkin_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  transaction_id TEXT NOT NULL UNIQUE,
  user_email TEXT NOT NULL,
  items JSONB NOT NULL,
  total_amount NUMERIC NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS walkin_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL
);

INSERT INTO walkin_products (id, name, category, description, price, image, is_new)
VALUES
  ('macbook-air-m3', 'MacBook Air M3', 'laptops', 'Supercharged by the M3 chip. Built for Apple Intelligence.', 1199.00, 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=600&q=80', true),
  ('asus-rog-zephyrus', 'ASUS ROG Zephyrus G14', 'laptops', 'Powerful performance in a compact design.', 1499.00, 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80', true),
  ('dell-xps-13', 'Dell XPS 13 Plus', 'laptops', 'InfinityEdge display with premium build.', 1299.00, 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80', true),
  ('galaxy-s24-ultra', 'Samsung Galaxy S24 Ultra', 'mobile', 'AI-powered. Epic shots. All day battery.', 1249.00, 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=600&q=80', true),
  ('iphone-15-pro', 'iPhone 15 Pro', 'mobile', 'Titanium design. Pro camera. A17 Pro chip.', 1099.00, 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=600&q=80', true),
  ('oneplus-12', 'OnePlus 12', 'mobile', 'Snapdragon 8 Gen 3. Smooth beyond belief.', 799.00, 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&q=80', true),
  ('sony-alpha-a7', 'Sony Alpha A7 IV', 'cameras', '33MP Full-frame sensor. 4K 60p video.', 2099.00, 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80', true),
  ('canon-eos-r8', 'Canon EOS R8', 'cameras', 'Full-frame power. Lightweight design.', 1499.00, 'https://images.unsplash.com/photo-1502920917128-1da50d5d7c43?auto=format&fit=crop&w=600&q=80', true),
  ('nikon-z6-ii', 'Nikon Z6 II', 'cameras', 'Dual EXPEED 6. 4K video. Pro performance.', 1399.00, 'https://images.unsplash.com/photo-1626266016145-77989d97a6bb?auto=format&fit=crop&w=600&q=80', true)
ON CONFLICT (id) DO NOTHING;
      `;

      // Execute queries
      await client.query(schemaToRun);
      res.json({ success: true, message: 'Supabase PostgreSQL tables created and seeded successfully!' });
    } catch (err: any) {
      console.error('Migration error:', err);
      res.status(500).json({ error: err.message || 'Database connection error' });
    } finally {
      await client.end().catch(() => {});
    }
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
