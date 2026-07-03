import { createClient } from '@supabase/supabase-js';
import { Product, CartItem } from '../types';
import { PRODUCTS } from '../data';

// Default connection parameters provided by the user
const DEFAULT_SUPABASE_URL = 'https://ovoufoucevlamkgzbskc.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_pnhDpUVbKD7IGWTlkJgPdg_p8G-PYIx';

// Read from environment variables if defined, otherwise fall back to user's defaults
export const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
export const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * SQL Schema definition that the user can run in the Supabase SQL Editor to provision their tables.
 */
export const SUPABASE_SQL_SCHEMA = `-- WALKIN. Supabase Database Schema
-- Paste this script in your Supabase SQL Editor to set up all tables and enable security.

-- 1. Create PRODUCTS table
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

-- 2. Create USERS table
CREATE TABLE IF NOT EXISTS walkin_users (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create ORDERS table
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

-- 4. Create SETTINGS / SOCIAL LINKS table
CREATE TABLE IF NOT EXISTS walkin_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL
);

-- Seed initial products so the shop works out of the box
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

// Helper interfaces
export interface SupabaseOrder {
  id?: string;
  transaction_id: string;
  user_email: string;
  items: CartItem[];
  total_amount: number;
  payment_method: string;
  status: string;
  created_at?: string;
}

/**
 * Check if a table exists or is accessible.
 */
export async function checkTableConnection(tableName: string): Promise<boolean> {
  try {
    const { error } = await supabase.from(tableName).select('count', { count: 'exact', head: true });
    if (error) {
      console.warn(`Supabase: Table ${tableName} check failed:`, error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`Supabase connection check error for ${tableName}:`, err);
    return false;
  }
}

/**
 * Fetch products from Supabase walkin_products table.
 * Fallback to local products list if fetch fails or table does not exist.
 */
export async function fetchProducts(): Promise<Product[] | null> {
  try {
    const { data, error } = await supabase
      .from('walkin_products')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('Supabase fetch products failed, using fallback:', error.message);
      return null;
    }
    
    if (data && data.length > 0) {
      const dbProducts = data.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category as 'laptops' | 'mobile' | 'cameras',
        description: item.description || '',
        price: Number(item.price),
        image: item.image || '',
        isNew: !!item.is_new,
      }));

      // Check if any default products are missing
      const dbProductIds = new Set(dbProducts.map(p => p.id));
      const missingProducts = PRODUCTS.filter(p => !dbProductIds.has(p.id));

      if (missingProducts.length > 0) {
        console.log(`Auto-syncing ${missingProducts.length} missing products to Supabase...`);
        try {
          const insertPayload = missingProducts.map(p => ({
            id: p.id,
            name: p.name,
            category: p.category,
            description: p.description,
            price: p.price,
            image: p.image,
            is_new: p.isNew
          }));

          const { error: insertError } = await supabase
            .from('walkin_products')
            .insert(insertPayload);

          if (insertError) {
            console.warn('Failed to auto-seed missing products in fetchProducts:', insertError.message);
          } else {
            console.log('Successfully auto-seeded missing products in Supabase!');
          }
        } catch (insertErr) {
          console.warn('Exception during auto-seeding missing products:', insertErr);
        }

        // Return the combined list so that they immediately show up
        return [...dbProducts, ...missingProducts];
      }

      return dbProducts;
    }
    return null;
  } catch (err) {
    console.error('Supabase fetch products exception:', err);
    return null;
  }
}

/**
 * Create a new order/transaction in Supabase walkin_orders table.
 */
export async function createOrder(order: SupabaseOrder): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('walkin_orders')
      .insert({
        transaction_id: order.transaction_id,
        user_email: order.user_email,
        items: order.items,
        total_amount: order.total_amount,
        payment_method: order.payment_method,
        status: order.status,
      });

    if (error) {
      console.error('Supabase save order failed:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Supabase save order exception:', err);
    return false;
  }
}

/**
 * Fetch order history for a specific user from Supabase walkin_orders table.
 */
export async function fetchUserOrders(email: string): Promise<SupabaseOrder[] | null> {
  try {
    const { data, error } = await supabase
      .from('walkin_orders')
      .select('*')
      .eq('user_email', email)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetch user orders failed:', error.message);
      return null;
    }
    return data as SupabaseOrder[];
  } catch (err) {
    console.error('Supabase fetch user orders exception:', err);
    return null;
  }
}

/**
 * Fetch general settings (like social links).
 */
export async function fetchSetting<T>(key: string): Promise<T | null> {
  try {
    const { data, error } = await supabase
      .from('walkin_settings')
      .select('value')
      .eq('key', key)
      .single();

    if (error) {
      return null;
    }
    return data?.value as T;
  } catch {
    return null;
  }
}

/**
 * Save general settings (like social links) to Supabase.
 */
export async function saveSetting<T>(key: string, value: T): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('walkin_settings')
      .upsert({ key, value });

    return !error;
  } catch {
    return false;
  }
}
