import { getCategoryBySlug } from "@/lib/data";
import { notFound } from "next/navigation";
import { CategoryForm } from "../../../CategoryForm";

type EditCategoryPageProps = {
    params: {
      slug: string;
    };
  };
  
export default function EditCategoryPage({ params }: EditCategoryPageProps) {
    const category = getCategoryBySlug(params.slug);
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
