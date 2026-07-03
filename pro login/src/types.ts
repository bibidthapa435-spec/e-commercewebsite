export interface Product {
  id: string;
  name: string;
  category: 'laptops' | 'mobile' | 'cameras';
  description: string;
  price: number;
  image: string;
  isNew: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
}
