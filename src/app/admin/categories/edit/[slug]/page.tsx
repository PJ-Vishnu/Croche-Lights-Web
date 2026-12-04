'use client';
import { useApi } from "@/hooks/use-api";
import { notFound, useParams } from "next/navigation";
import { CategoryForm } from "../../../CategoryForm";
import type { Category } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
  
export default function EditCategoryPage() {
    const params = useParams();
    const slug = typeof params.slug === 'string' ? params.slug : '';
    const { data: category, loading } = useApi<Category>(slug ? `/api/public/categories/${slug}` : null);
    
    if (loading) {
        return (
            <div>
                <Skeleton className="h-10 w-1/3 mb-8" />
                <Skeleton className="h-96 w-full" />
            </div>
        )
    }

    if (!category) {
        notFound();
    }
    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Edit: {category.name}</h1>
            <CategoryForm category={category} />
        </div>
    )
}
