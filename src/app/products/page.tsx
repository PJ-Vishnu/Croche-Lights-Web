'use client';
import { useCollection } from '@/firebase';
import type { Product, Category } from '@/lib/types';
import { ProductsPageContent } from './ProductsPageContent';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductsPage() {
  const { data: products, loading: productsLoading } = useCollection<Product>('products');
  const { data: categoriesData, loading: categoriesLoading } = useCollection<Category>('categories');

  const categories = categoriesData ? [...new Set(categoriesData.map((c) => c.name))] : [];
  
  if (productsLoading || categoriesLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <Skeleton className="h-64 w-full" />
          </aside>
          <main className="lg:col-span-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-96 w-full" />
              ))}
            </div>
          </main>
        </div>
      </div>
    );
  }

  return <ProductsPageContent products={products || []} categories={categories} />;
}
