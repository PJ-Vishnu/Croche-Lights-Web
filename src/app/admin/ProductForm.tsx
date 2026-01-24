'use client';

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import type { Product } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

const productFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  slug: z.string().min(2, { message: "Slug must be at least 2 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }),
  price: z.coerce.number().min(0, { message: "Price must be a positive number." }),
  category: z.string().min(2, { message: "Category is required." }),
  image: z.string().url({ message: "Please enter a valid URL." }),
  featured: z.boolean().default(false),
})

type ProductFormValues = z.infer<typeof productFormSchema>

type ProductFormProps = {
  product?: Product;
}

export function ProductForm({ product }: ProductFormProps) {
    const { toast } = useToast();
    const router = useRouter();

    const defaultValues: Partial<ProductFormValues> = product ? {
        ...product,
    } : {
        featured: false,
    };
    
    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productFormSchema),
        defaultValues,
    })

    function onSubmit(data: ProductFormValues) {
        // Here you would call an API to save the product data
        console.log("Product data submitted:", data)
        toast({
            title: `Product ${product ? 'updated' : 'created'}`,
            description: `${data.name} has been saved.`,
        })
        // redirect to products page
        router.push('/admin/products');
        // You might want to revalidate the path to see changes immediately
        // revalidatePath('/admin/products');
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Product Details</CardTitle>
            </CardHeader>
            <CardContent>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                        <Input placeholder="Cozy Bear Amigurumi" {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="slug"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Slug</FormLabel>
                        <FormControl>
                        <Input placeholder="cozy-bear-amigurumi" {...field} />
                        </FormControl>
                        <FormDescription>
                        This is the URL-friendly version of the name.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                </div>

                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                        <Textarea placeholder="A soft, huggable bear friend..." {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />

                <div className="grid md:grid-cols-2 gap-8">
                    <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Price</FormLabel>
                            <FormControl>
                            <Input type="number" placeholder="25.00" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Category</FormLabel>
                            <FormControl>
                            <Input placeholder="toys" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </div>
                <FormField
                    control={form.control}
                    name="image"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Image URL</FormLabel>
                        <FormControl>
                        <Input placeholder="https://..." {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="featured"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                            <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                            <FormLabel>
                            Featured Product
                            </FormLabel>
                            <FormDescription>
                            Feature this product on the homepage.
                            </FormDescription>
                        </div>
                        </FormItem>
                    )}
                />

                <Button type="submit">
                    {product ? 'Update Product' : 'Create Product'}
                </Button>
                </form>
            </Form>
            </CardContent>
        </Card>
    )
}
