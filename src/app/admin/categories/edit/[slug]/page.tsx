'use client';
import { useDocBySlug } from "@/firebase";
import { notFound } from "next/navigation";
import { CategoryForm } from "../../../CategoryForm";
import type { Category } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

type EditCategoryPageProps = {
    params: {
      slug: string;
    };
};
  
export default function EditCategoryPage({ params }: EditCategoryPageProps) {
    const { data: category, loading } = useDocBySlug<Category>('categories', params.slug);
    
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
