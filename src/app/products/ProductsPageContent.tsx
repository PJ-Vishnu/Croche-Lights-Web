'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Product, Category } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';
import { Animated } from '@/components/Animated';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { collection, query, orderBy, limit, startAfter, getDocs, where, type DocumentSnapshot } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

type ProductsPageContentProps = {
  categories: Category[];
};

const PRODUCTS_PER_PAGE = 9;

export function ProductsPageContent({ categories }: ProductsPageContentProps) {
  const searchParams = useSearchParams();
  const [sortBy, setSortBy] = useState('name-asc');
  const [filterCategory, setFilterCategory] = useState(searchParams.get('category') || 'all');

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastVisible, setLastVisible] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const loaderRef = useRef(null);

  const db = useFirestore();

  const fetchProducts = useCallback(async (lastDoc: DocumentSnapshot | null, forCategory: string, forSortBy: string) => {
    if (!db) return;

    const isInitialLoad = lastDoc === null;

    if (isInitialLoad) {
        setLoading(true);
        setProducts([]);
        setLastVisible(null);
        setHasMore(true);
    } else {
        setLoadingMore(true);
    }
    
    try {
        let q = query(collection(db, 'products'));

        if (forCategory !== 'all') {
            q = query(q, where('category', '==', forCategory));
        }

        const [sortField, sortDirection] = forSortBy.split('-');
        q = query(q, orderBy(sortField, sortDirection as 'asc' | 'desc'));
        
        q = query(q, limit(PRODUCTS_PER_PAGE));

        if (lastDoc) {
            q = query(q, startAfter(lastDoc));
        }

        const documentSnapshots = await getDocs(q);
        const newProducts = documentSnapshots.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        const newLastVisible = documentSnapshots.docs[documentSnapshots.docs.length - 1];
        
        setHasMore(newProducts.length === PRODUCTS_PER_PAGE);
        setLastVisible(newLastVisible || null);
        setProducts(prev => isInitialLoad ? newProducts : [...prev, ...newProducts]);

    } catch (err) {
        console.error("Error fetching products:", err);
    } finally {
        setLoading(false);
        setLoadingMore(false);
    }
  }, [db]);

  // Effect to reset and fetch when filters change
  useEffect(() => {
    fetchProducts(null, filterCategory, sortBy);
  }, [filterCategory, sortBy, fetchProducts]);

  // Intersection Observer for loading more
  useEffect(() => {
      const observer = new IntersectionObserver(
          (entries) => {
              if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
                  fetchProducts(lastVisible, filterCategory, sortBy);
              }
          },
          { rootMargin: '200px' }
      );

      const currentLoader = loaderRef.current;
      if (currentLoader) {
          observer.observe(currentLoader);
      }

      return () => {
          if (currentLoader) {
              observer.unobserve(currentLoader);
          }
      };
  }, [hasMore, loadingMore, loading, lastVisible, filterCategory, sortBy, fetchProducts]);
  
  // Set initial category from URL params
  useEffect(() => {
    setFilterCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  return (
    <div className="container mx-auto px-4 py-12">
      <Animated>
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold">Our Collection</h1>
          <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
            Browse our lovingly handcrafted items. Each piece is unique and made with the highest quality materials.
          </p>
        </div>
      </Animated>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <Animated>
            <div className="sticky top-24 p-6 rounded-lg bg-card border shadow-sm">
              <h2 className="text-2xl font-bold mb-6">Filter & Sort</h2>
              <div className="space-y-6">
                <div>
                   <Label className="text-lg font-semibold mb-3 block">Category</Label>
                   <RadioGroup value={filterCategory} onValueChange={setFilterCategory} className="space-y-2">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="all" id="cat-all" />
                        <Label htmlFor="cat-all" className="capitalize">All</Label>
                    </div>
                    {categories.map((category) => (
                        <div key={category.id} className="flex items-center space-x-2">
                            <RadioGroupItem value={category.slug} id={`cat-${category.slug}`} />
                            <Label htmlFor={`cat-${category.slug}`} className="capitalize">{category.name}</Label>
                        </div>
                    ))}
                   </RadioGroup>
                </div>

                <div>
                    <Label htmlFor="sort" className="text-lg font-semibold mb-2 block">Sort by</Label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger id="sort">
                        <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                        <SelectItem value="name-asc">Name: A-Z</SelectItem>
                        <SelectItem value="name-desc">Name: Z-A</SelectItem>
                        <SelectItem value="price-asc">Price: Low to High</SelectItem>
                        <SelectItem value="price-desc">Price: High to Low</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
              </div>
            </div>
          </Animated>
        </aside>

        <main className="lg:col-span-3">
          {loading ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-96 w-full" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                {products.map((product, index) => (
                  <Animated key={`${product.id}-${index}`} delay={index * 0.05}>
                    <ProductCard product={product} />
                  </Animated>
                ))}
              </div>

              <div ref={loaderRef} className="flex justify-center items-center py-12">
                  {hasMore && loadingMore && <Loader2 className="h-8 w-8 animate-spin text-primary" />}
                  {!loading && !hasMore && products.length > 0 && <p className="text-muted-foreground">You've reached the end!</p>}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center h-full min-h-[40vh] bg-card p-8 rounded-lg border shadow-sm">
                <h3 className="text-2xl font-bold">No Products Found</h3>
                <p className="text-muted-foreground mt-2">Try adjusting your filters.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
