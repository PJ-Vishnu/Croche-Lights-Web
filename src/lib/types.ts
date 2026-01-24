export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  category: 'bags' | 'toys' | 'decor' | 'apparel';
  description: string;
  featured?: boolean;
};
