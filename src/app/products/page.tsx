'use client';

import { useApi } from '@/hooks/use-api';
import type { Category, PaginatedResponse } from '@/lib/types';
import { ProductsPageContent } from './ProductsPageContent';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductsPage() {
  const { data: categoriesResponse, loading: categoriesLoading } =
    useApi<PaginatedResponse<Category>>('/api/public/categories?limit=200');
  const categories = categoriesResponse?.items || [];

  
  if (categoriesLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Skeleton className="h-12 w-1/2 mx-auto" />
          <Skeleton className="h-6 w-3/4 mx-auto mt-4" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <Skeleton className="h-[400px] w-full" />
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

  return <ProductsPageContent categories={categories || []} />;
}
