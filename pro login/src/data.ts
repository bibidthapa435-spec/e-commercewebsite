import { Product } from './types';

export const PRODUCTS: Product[] = [
  // Laptops
  {
    id: 'macbook-air-m3',
    name: 'MacBook Air M3',
    category: 'laptops',
    description: 'Supercharged by the M3 chip. Built for Apple Intelligence.',
    price: 1199.00,
    image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=600&q=80',
    isNew: true
  },
  {
    id: 'asus-rog-zephyrus',
    name: 'ASUS ROG Zephyrus G14',
    category: 'laptops',
    description: 'Powerful performance in a compact design.',
    price: 1499.00,
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80',
    isNew: true
  },
  {
    id: 'dell-xps-13',
    name: 'Dell XPS 13 Plus',
    category: 'laptops',
    description: 'InfinityEdge display with premium build.',
    price: 1299.00,
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80',
    isNew: true
  },
  // Mobile
  {
    id: 'galaxy-s24-ultra',
    name: 'Samsung Galaxy S24 Ultra',
    category: 'mobile',
    description: 'AI-powered. Epic shots. All day battery.',
    price: 1249.00,
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=600&q=80',
    isNew: true
  },
  {
    id: 'iphone-15-pro',
    name: 'iPhone 15 Pro',
    category: 'mobile',
    description: 'Titanium design. Pro camera. A17 Pro chip.',
    price: 1099.00,
    image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=600&q=80',
    isNew: true
  },
  {
    id: 'oneplus-12',
    name: 'OnePlus 12',
    category: 'mobile',
    description: 'Snapdragon 8 Gen 3. Smooth beyond belief.',
    price: 799.00,
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&q=80',
    isNew: true
  },
  // Cameras
  {
    id: 'sony-alpha-a7',
    name: 'Sony Alpha A7 IV',
    category: 'cameras',
    description: '33MP Full-frame sensor. 4K 60p video. 4K 60p video.',
    price: 2099.00,
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80',
    isNew: true
  },
  {
    id: 'canon-eos-r8',
    name: 'Canon EOS R8',
    category: 'cameras',
    description: 'Full-frame power. Lightweight design.',
    price: 1499.00,
    image: 'https://images.unsplash.com/photo-1502920917128-1da50d5d7c43?auto=format&fit=crop&w=600&q=80',
    isNew: true
  },
  {
    id: 'nikon-z6-ii',
    name: 'Nikon Z6 II',
    category: 'cameras',
    description: 'Dual EXPEED 6. 4K video. Pro performance.',
    price: 1399.00,
    image: 'https://images.unsplash.com/photo-1626266016145-77989d97a6bb?auto=format&fit=crop&w=600&q=80',
    isNew: true
  }
];
