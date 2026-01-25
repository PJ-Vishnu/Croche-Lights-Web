'use client';

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useState } from "react"
import Image from "next/image"
import { addDoc, collection, doc, updateDoc, setDoc } from "firebase/firestore"
import { useCollection, useFirestore, useStorage } from "@/firebase"
import { uploadFile, deleteFileByUrl } from "@/firebase/storage"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"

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
import type { Product, Category } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const productFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  slug: z.string().min(2, { message: "Slug must be at least 2 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }),
  price: z.coerce.number().min(0, { message: "Price must be a positive number." }),
  category: z.string().min(1, { message: "Category is required." }),
  image: z.any(),
  featured: z.boolean().default(false),
})

type ProductFormValues = z.infer<typeof productFormSchema>

type ProductFormProps = {
  product?: Product;
}

export function ProductForm({ product }: ProductFormProps) {
    const { toast } = useToast();
    const router = useRouter();
    const db = useFirestore();
    const storage = useStorage();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(product?.image || null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const { data: categories, loading: categoriesLoading } = useCollection<Category>('categories');

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productFormSchema),
        defaultValues: product ? { ...product, image: undefined } : { 
            name: '',
            slug: '',
            description: '',
            price: 0,
            category: '',
            image: undefined,
            featured: false 
        },
    })

    async function onSubmit(data: ProductFormValues) {
        setIsSubmitting(true);
        try {
            let imageUrl = product?.image || '';

            if (product) { // Editing existing product
                if (imageFile) {
                    if (product.image) {
                       await deleteFileByUrl(storage, product.image).catch(e => console.warn("Could not delete old image", e));
                    }
                    const imagePath = `products/${product.id}/${imageFile.name}`;
                    imageUrl = await uploadFile(storage, imageFile, imagePath);
                }
                const productRef = doc(db, 'products', product.id);
                const dataToUpdate = { ...data, image: imageUrl };
                updateDoc(productRef, dataToUpdate)
                    .then(() => {
                        toast({ title: `Product updated`, description: `${data.name} has been saved.` });
                        router.push('/admin/products');
                        router.refresh();
                    })
                    .catch(error => {
                        errorEmitter.emit('permission-error', new FirestorePermissionError({
                            path: productRef.path,
                            operation: 'update',
                            requestResourceData: dataToUpdate,
                        }, error));
                    })
                    .finally(() => setIsSubmitting(false));

            } else { // Creating new product
                if (!imageFile) {
                    toast({
                        variant: 'destructive',
                        title: 'Image Required',
                        description: 'Please upload an image for the new product.',
                    });
                    setIsSubmitting(false);
                    return;
                }
                const newProductRef = doc(collection(db, 'products'));
                const documentId = newProductRef.id;
                
                const imagePath = `products/${documentId}/${imageFile.name}`;
                imageUrl = await uploadFile(storage, imageFile, imagePath);
                
                const dataToCreate = { ...data, image: imageUrl, views: 0 };
                setDoc(newProductRef, dataToCreate)
                    .then(() => {
                         toast({ title: `Product created`, description: `${data.name} has been saved.` });
                         router.push('/admin/products');
                         router.refresh();
                    })
                    .catch(error => {
                        errorEmitter.emit('permission-error', new FirestorePermissionError({
                            path: newProductRef.path,
                            operation: 'create',
                            requestResourceData: dataToCreate,
                        }, error));
                    })
                    .finally(() => setIsSubmitting(false));
            }

        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'There was a problem saving the product.',
            });
            setIsSubmitting(false);
        }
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
                        <Input placeholder="Cozy Bear Amigurumi" {...field} disabled={isSubmitting}/>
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
                        <Input placeholder="cozy-bear-amigurumi" {...field} disabled={isSubmitting}/>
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
                        <Textarea placeholder="A soft, huggable bear friend..." {...field} disabled={isSubmitting}/>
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
                            <Input type="number" placeholder="25.00" {...field} disabled={isSubmitting}/>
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
                             <Select onValueChange={field.onChange} defaultValue={field.value} disabled={categoriesLoading || isSubmitting}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {categories?.map((cat) => (
                                        <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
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
                            <FormLabel>Product Image</FormLabel>
                            <FormControl>
                               <Input 
                                    type="file" 
                                    accept="image/*"
                                    disabled={isSubmitting}
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            setImageFile(file);
                                            setImagePreview(URL.createObjectURL(file));
                                            field.onChange(file); // Inform react-hook-form
                                        } else {
                                            setImageFile(null);
                                            setImagePreview(product?.image ?? null);
                                            field.onChange(null);
                                        }
                                    }}
                                />
                            </FormControl>
                            <FormDescription>Upload an image for the product.</FormDescription>
                            <FormMessage />
                            {imagePreview && (
                                <div className="mt-4 relative w-48 h-48">
                                    <Image
                                        src={imagePreview}
                                        alt="Image preview"
                                        fill
                                        className="rounded-lg object-cover"
                                    />
                                </div>
                            )}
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
                                disabled={isSubmitting}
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

                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {product ? 'Update Product' : 'Create Product'}
                </Button>
                </form>
            </Form>
            </CardContent>
        </Card>
    )
}
