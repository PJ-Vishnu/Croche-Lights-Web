import { getCategories } from "@/lib/data";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { CategoriesClientPage } from "./CategoriesClientPage";

export default function AdminCategoriesPage() {
    const categories = getCategories();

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
            <CategoriesClientPage categories={categories} />
        </div>
    )
}
