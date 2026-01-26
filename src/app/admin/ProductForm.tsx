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
import { Loader2, X } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const productFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  slug: z.string().min(2, { message: "Slug must be at least 2 characters." }),
  description: z.string().min(10, { message: "Description must be at least 10 characters." }),
  price: z.coerce.number().min(0, { message: "Price must be a positive number." }),
  category: z.string().min(1, { message: "Category is required." }),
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
    const [imageAssets, setImageAssets] = useState<(File | string)[]>(product?.images || []);
    const { data: categories, loading: categoriesLoading } = useCollection<Category>('categories');

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productFormSchema),
        defaultValues: product ? { ...product } : { 
            name: '',
            slug: '',
            description: '',
            price: 0,
            category: '',
            featured: false 
        },
    })

    async function onSubmit(data: ProductFormValues) {
        setIsSubmitting(true);
        
        if (imageAssets.length === 0) {
            toast({ variant: 'destructive', title: 'Image Required', description: 'Please upload at least one image for the product.' });
            setIsSubmitting(false);
            return;
        }
        if (imageAssets.length > 4) {
            toast({ variant: 'destructive', title: 'Too many images', description: 'You can upload a maximum of 4 images.' });
            setIsSubmitting(false);
            return;
        }

        const isEditing = !!product;

        try {
            let finalImageUrls: string[] = [];

            if (isEditing) {
                const documentId = product.id;
                const newFiles = imageAssets.filter(asset => asset instanceof File) as File[];
                const keptUrls = imageAssets.filter(asset => typeof asset === 'string') as string[];

                const newUrls = await Promise.all(newFiles.map(file => {
                    const imagePath = `products/${documentId}/${Date.now()}_${file.name}`;
                    return uploadFile(storage, file, imagePath);
                }));

                const originalUrls = product.images || [];
                const urlsToDelete = originalUrls.filter(url => !keptUrls.includes(url));
                await Promise.all(urlsToDelete.map(url => deleteFileByUrl(storage, url).catch(e => console.warn("Could not delete old image", e))));
                
                finalImageUrls = [...keptUrls, ...newUrls];

                const productRef = doc(db, 'products', documentId);
                await updateDoc(productRef, { ...data, images: finalImageUrls });
                toast({ title: `Product updated`, description: `${data.name} has been saved.` });

            } else {
                const newProductRef = doc(collection(db, 'products'));
                const documentId = newProductRef.id;
                const filesToUpload = imageAssets.filter(asset => asset instanceof File) as File[];

                finalImageUrls = await Promise.all(filesToUpload.map(file => {
                    const imagePath = `products/${documentId}/${Date.now()}_${file.name}`;
                    return uploadFile(storage, file, imagePath);
                }));
                
                await setDoc(newProductRef, { ...data, images: finalImageUrls, views: 0 });
                toast({ title: `Product created`, description: `${data.name} has been saved.` });
            }

            router.push('/admin/products');
            router.refresh();
        } catch (error) {
            console.error("Product submission error:", error);
            const firebaseError = error as any;
            if (firebaseError.code?.includes('storage')) {
                toast({
                    variant: 'destructive',
                    title: 'Image Upload Failed',
                    description: 'Please ensure Firebase Storage is enabled and its security rules are correctly configured for `products/` path.'
                });
            } else {
                 const path = isEditing ? `products/${product.id}` : 'products';
                 const operation = isEditing ? 'update' : 'create';
                 errorEmitter.emit('permission-error', new FirestorePermissionError({
                    path,
                    operation: operation as 'update' | 'create',
                    requestResourceData: data
                }, error as Error));
            }
        } finally {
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
                
                <FormItem>
                    <FormLabel>Product Images</FormLabel>
                    <FormControl>
                        <Input 
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={isSubmitting || imageAssets.length >= 4}
                            onChange={(e) => {
                                const files = Array.from(e.target.files || []);
                                if (files.length === 0) return;
                                
                                const totalImages = imageAssets.length + files.length;
                                if (totalImages > 4) {
                                    toast({ variant: 'destructive', title: 'Too many images', description: `You can only select ${4 - imageAssets.length} more image(s).` });
                                    // Reset file input
                                    e.target.value = "";
                                    return;
                                }
                                setImageAssets(prev => [...prev, ...files]);
                                e.target.value = ""; // Allow re-selecting the same file
                            }}
                        />
                    </FormControl>
                    <FormDescription>Upload up to 4 images for the product. The first image will be the main display image.</FormDescription>
                    
                    {imageAssets.length > 0 && (
                        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                            {imageAssets.map((asset, index) => (
                                <div key={index} className="relative group">
                                    <Image
                                        src={typeof asset === 'string' ? asset : URL.createObjectURL(asset)}
                                        alt={`Image preview ${index + 1}`}
                                        width={150}
                                        height={150}
                                        className="rounded-lg object-cover w-full aspect-square"
                                    />
                                    <div className="absolute top-1 right-1">
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="icon"
                                            className="h-6 w-6 opacity-70 group-hover:opacity-100"
                                            onClick={() => {
                                                setImageAssets(prev => prev.filter((_, i) => i !== index));
                                            }}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </FormItem>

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
