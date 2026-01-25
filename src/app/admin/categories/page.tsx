'use client';
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { CategoriesClientPage } from "./CategoriesClientPage";
import { useCollection } from "@/firebase";
import type { Category } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminCategoriesPage() {
    const { data: categories, loading } = useCollection<Category>('categories');

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Categories</h1>
                <Button asChild>
                    <Link href="/admin/categories/new">
                        <PlusCircle className="mr-2 h-5 w-5" />
                        Add Category
                    </Link>
                </Button>
            </div>
            {loading ? (
                <Skeleton className="h-64 w-full" />
            ) : (
                <CategoriesClientPage categories={categories || []} />
            )}
        </div>
    )
}
