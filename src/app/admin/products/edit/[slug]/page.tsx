'use client';
import { useDocBySlug } from "@/firebase";
import { notFound } from "next/navigation";
import { ProductForm } from "../../../ProductForm";
import type { Product } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

type EditProductPageProps = {
    params: {
      slug: string;
    };
  };
  
export default function EditProductPage({ params }: EditProductPageProps) {
    const { data: product, loading } = useDocBySlug<Product>('products', params.slug);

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
