import { getProducts } from "@/lib/data";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { ProductsClientPage } from "./ProductsClientPage";

export default function AdminProductsPage() {
    const products = getProducts();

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
            <ProductsClientPage products={products} />
        </div>
    )
}
