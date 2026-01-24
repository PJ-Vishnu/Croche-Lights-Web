import { getProductBySlug } from "@/lib/data";
import { notFound } from "next/navigation";
import { ProductForm } from "../../../ProductForm";

type EditProductPageProps = {
    params: {
      slug: string;
    };
  };
  
export default function EditProductPage({ params }: EditProductPageProps) {
    const product = getProductBySlug(params.slug);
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
