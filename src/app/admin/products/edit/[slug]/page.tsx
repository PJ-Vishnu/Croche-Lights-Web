'use client';
import { useApi } from "@/hooks/use-api";
import { notFound, useParams } from "next/navigation";
import { ProductForm } from "../../../ProductForm";
import type { Product } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
  
export default function EditProductPage() {
    const params = useParams();
    const slug = typeof params.slug === 'string' ? params.slug : '';
    const { data: product, loading } = useApi<Product>(slug ? `/api/public/products/${slug}` : null);

    if (loading) {
        return (
            <div>
                <Skeleton className="h-10 w-1/3 mb-8" />
                <Skeleton className="h-[800px] w-full" />
            </div>
        )
    }
    
    if (!product) {
        notFound();
    }
    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Edit: {product.name}</h1>
            <ProductForm product={product} />
        </div>
    )
}
