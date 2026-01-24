import { getProducts } from '@/lib/data';
import { ProductsPageContent } from './ProductsPageContent';

export const metadata = {
  title: 'Our Products - StitchedWarmth',
  description: 'Browse our collection of handcrafted crochet items.',
};

export default function ProductsPage() {
  const products = getProducts();
  const categories = [...new Set(products.map((p) => p.category))];

  return <ProductsPageContent products={products} categories={categories} />;
}
