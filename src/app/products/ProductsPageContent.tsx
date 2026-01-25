'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Product, Category } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';
import { Animated } from '@/components/Animated';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

type ProductsPageContentProps = {
  products: Product[];
  categories: Category[];
};

export function ProductsPageContent({ products, categories }: ProductsPageContentProps) {
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState('name-asc');
  const [filterCategory, setFilterCategory] = useState(searchParams.get('category') || 'all');

  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
    setFilterCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  const filteredAndSortedProducts = useMemo(() => {
    let result = products;

    if (searchQuery) {
      result = result.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterCategory !== 'all') {
      result = result.filter((p) => p.category === filterCategory);
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
    }

    return result;
  }, [products, searchQuery, sortBy, filterCategory]);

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
                  <Label htmlFor="search" className="text-lg font-semibold mb-2 block">Search</Label>
                  <Input 
                      id="search" 
                      placeholder="e.g. Cozy Bear" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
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
          {filteredAndSortedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredAndSortedProducts.map((product, index) => (
                <Animated key={product.id} delay={index * 0.05}>
                  <ProductCard product={product} />
                </Animated>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center h-full min-h-[40vh] bg-card p-8 rounded-lg border shadow-sm">
                <h3 className="text-2xl font-bold">No Products Found</h3>
                <p className="text-muted-foreground mt-2">Try adjusting your search or filters.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
