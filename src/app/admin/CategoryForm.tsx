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
import type { Category } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"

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

    const defaultValues: Partial<CategoryFormValues> = category ? {
        ...category,
    } : {};
    
    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(categoryFormSchema),
        defaultValues,
    })

    function onSubmit(data: CategoryFormValues) {
        // Here you would call an API to save the category data
        console.log("Category data submitted:", data)
        toast({
            title: `Category ${category ? 'updated' : 'created'}`,
            description: `${data.name} has been saved.`,
        })
        router.push('/admin/categories');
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
                    <Button type="submit">
                        {category ? 'Update Category' : 'Create Category'}
                    </Button>
                </form>
            </Form>
            </CardContent>
        </Card>
    )
}
