'use client';

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useState } from "react"
import { collection, doc, updateDoc, setDoc } from "firebase/firestore"
import Image from "next/image"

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
import type { Category } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { useFirestore, useStorage } from "@/firebase"
import { Loader2 } from "lucide-react"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"
import { uploadFile, deleteFileByUrl } from "@/firebase/storage"
import { Checkbox } from "@/components/ui/checkbox"

const categoryFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  slug: z.string().min(2, { message: "Slug must be at least 2 characters." }),
  featured: z.boolean().default(false),
  featuredImage: z.any(),
})

type CategoryFormValues = z.infer<typeof categoryFormSchema>

type CategoryFormProps = {
  category?: Category;
}

export function CategoryForm({ category }: CategoryFormProps) {
    const { toast } = useToast();
    const router = useRouter();
    const db = useFirestore();
    const storage = useStorage();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(category?.featuredImage || null);
    const [imageFile, setImageFile] = useState<File | null>(null);

    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(categoryFormSchema),
        defaultValues: category ? { ...category, featuredImage: undefined } : {
            name: '',
            slug: '',
            featured: false,
            featuredImage: undefined,
        },
    })

    async function onSubmit(data: CategoryFormValues) {
        setIsSubmitting(true);
        const isEditing = !!category;

        try {
            if (isEditing) {
                let imageUrl = category.featuredImage;
                if (imageFile) {
                    if (category.featuredImage) {
                        await deleteFileByUrl(storage, category.featuredImage).catch(e => console.warn("Could not delete old image", e));
                    }
                    const imagePath = `categories/${category.id}/${imageFile.name}`;
                    imageUrl = await uploadFile(storage, imageFile, imagePath);
                }
                const categoryRef = doc(db, 'categories', category.id);
                const dataToUpdate = { ...data, featuredImage: imageUrl || null };
                await updateDoc(categoryRef, dataToUpdate);
                toast({ title: `Category updated`, description: `${data.name} has been saved.` });
                router.push('/admin/categories');
                router.refresh();
            } else {
                const newCategoryRef = doc(collection(db, 'categories'));
                let imageUrl = '';
                if(imageFile) {
                    const imagePath = `categories/${newCategoryRef.id}/${imageFile.name}`;
                    imageUrl = await uploadFile(storage, imageFile, imagePath);
                }
                const dataToCreate = { ...data, featuredImage: imageUrl };
                await setDoc(newCategoryRef, dataToCreate);
                toast({ title: `Category created`, description: `${data.name} has been saved.` });
                router.push('/admin/categories');
                router.refresh();
            }
        } catch (error) {
            const isUpdate = !!category;
            const ref = isUpdate ? doc(db, 'categories', category!.id) : collection(db, 'categories');
            if ((error as any).code?.includes('storage')) {
                 toast({
                    variant: 'destructive',
                    title: 'Image Upload Failed',
                    description: 'Please check your Firebase Storage security rules. You may need to add permissions for the `categories` path.'
                });
            } else {
                 errorEmitter.emit('permission-error', new FirestorePermissionError({
                    path: ref.path,
                    operation: isUpdate ? 'update' : 'create',
                    requestResourceData: data,
                }, error as Error));
            }
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Category Details</CardTitle>
            </CardHeader>
            <CardContent>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                            <Input placeholder="Toys" {...field} />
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
                            <Input placeholder="toys" {...field} />
                            </FormControl>
                            <FormDescription>
                            This is the URL-friendly version of the name.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="featuredImage"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Featured Image</FormLabel>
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
                                                field.onChange(file);
                                            } else {
                                                setImageFile(null);
                                                setImagePreview(category?.featuredImage ?? null);
                                                field.onChange(null);
                                            }
                                        }}
                                    />
                                </FormControl>
                                <FormDescription>This image will be shown on the homepage if the category is featured.</FormDescription>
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
                                Featured Category
                                </FormLabel>
                                <FormDescription>
                                Feature this category on the homepage.
                                </FormDescription>
                            </div>
                            </FormItem>
                        )}
                    />
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {category ? 'Update Category' : 'Create Category'}
                    </Button>
                </form>
            </Form>
            </CardContent>
        </Card>
    )
}
