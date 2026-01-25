'use client';
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { ProductsClientPage } from "./ProductsClientPage";
import { useCollection } from "@/firebase";
import { Product } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminProductsPage() {
    const { data: products, loading } = useCollection<Product>('products');

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Products</h1>
                <Button asChild>
                    <Link href="/admin/products/new">
                        <PlusCircle className="mr-2 h-5 w-5" />
                        Add Product
                    </Link>
                </Button>
            </div>
            {loading ? (
                <Skeleton className="h-96 w-full" />
            ) : (
                <ProductsClientPage products={products || []} />
            )}
        </div>
    )
}
