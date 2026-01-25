'use client';

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useState } from "react"
import { addDoc, collection, doc, updateDoc } from "firebase/firestore"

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
import { useFirestore } from "@/firebase"
import { Loader2 } from "lucide-react"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"

const categoryFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  slug: z.string().min(2, { message: "Slug must be at least 2 characters." }),
})

type CategoryFormValues = z.infer<typeof categoryFormSchema>

type CategoryFormProps = {
  category?: Category;
}

export function CategoryForm({ category }: CategoryFormProps) {
    const { toast } = useToast();
    const router = useRouter();
    const db = useFirestore();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(categoryFormSchema),
        defaultValues: category ?? {
            name: '',
            slug: '',
        },
    })

    function onSubmit(data: CategoryFormValues) {
        setIsSubmitting(true);
        
        if (category) {
            const categoryRef = doc(db, 'categories', category.id);
            updateDoc(categoryRef, data)
                .then(() => {
                    toast({
                        title: `Category updated`,
                        description: `${data.name} has been saved.`,
                    });
                    router.push('/admin/categories');
                    router.refresh();
                })
                .catch((error) => {
                    errorEmitter.emit('permission-error', new FirestorePermissionError({
                        path: categoryRef.path,
                        operation: 'update',
                        requestResourceData: data,
                    }, error));
                })
                .finally(() => {
                    setIsSubmitting(false);
                });

        } else {
            const categoriesCol = collection(db, 'categories');
            addDoc(categoriesCol, data)
                .then(() => {
                    toast({
                        title: `Category created`,
                        description: `${data.name} has been saved.`,
                    });
                    router.push('/admin/categories');
                    router.refresh(); // revalidate cache
                })
                .catch((error) => {
                    errorEmitter.emit('permission-error', new FirestorePermissionError({
                        path: categoriesCol.path,
                        operation: 'create',
                        requestResourceData: data,
                    }, error));
                })
                .finally(() => {
                    setIsSubmitting(false);
                });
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
