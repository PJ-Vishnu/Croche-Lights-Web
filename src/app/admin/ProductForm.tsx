'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Loader2, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import type { Category, ImageAsset, PaginatedResponse, Product } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiFetch } from '@/lib/api';
import { uploadImageToCloudinary } from '@/lib/cloudinary-upload';
import { useApi } from '@/hooks/use-api';

const productFormSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  slug: z.string().min(2, { message: 'Slug must be at least 2 characters.' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters.' }),
  price: z.coerce.number().min(0, { message: 'Price must be a positive number.' }),
  category: z.string().min(1, { message: 'Category is required.' }),
  featured: z.boolean().default(false),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

type ProductFormProps = {
  product?: Product;
};

export function ProductForm({ product }: ProductFormProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageAssets, setImageAssets] = useState<(File | ImageAsset)[]>(product?.images || []);
  const { data: categoriesResponse, loading: categoriesLoading } =
    useApi<PaginatedResponse<Category>>('/api/public/categories?limit=200');
  const categories = categoriesResponse?.items || [];

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: product
      ? {
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: product.price,
          category: product.category,
          featured: product.featured || false,
        }
      : {
          name: '',
          slug: '',
          description: '',
          price: 0,
          category: '',
          featured: false,
        },
  });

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

    try {
      const images = await Promise.all(
        imageAssets.map((asset) =>
          asset instanceof File ? uploadImageToCloudinary(asset, 'products') : Promise.resolve(asset)
        )
      );
      const payload = { ...data, images };

      if (product) {
        await apiFetch(`/api/admin/products/${product.slug}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        toast({ title: 'Product updated', description: `${data.name} has been saved.` });
      } else {
        await apiFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        toast({ title: 'Product created', description: `${data.name} has been saved.` });
      }

      router.push('/admin/products');
      router.refresh();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Product save failed',
        description: error instanceof Error ? error.message : 'The product could not be saved.',
      });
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
                      <Input placeholder="Cozy Bear Amigurumi" {...field} disabled={isSubmitting} />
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
                      <Input placeholder="cozy-bear-amigurumi" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormDescription>This is the URL-friendly version of the name.</FormDescription>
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
                    <Textarea placeholder="A soft, huggable bear friend..." {...field} disabled={isSubmitting} />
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
                      <Input type="number" placeholder="25.00" {...field} disabled={isSubmitting} />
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
                        {categories.map((cat) => (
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
                    if (imageAssets.length + files.length > 4) {
                      toast({
                        variant: 'destructive',
                        title: 'Too many images',
                        description: `You can only select ${4 - imageAssets.length} more image(s).`,
                      });
                      e.target.value = '';
                      return;
                    }
                    setImageAssets((prev) => [...prev, ...files]);
                    e.target.value = '';
                  }}
                />
              </FormControl>
              <FormDescription>Upload up to 4 images for the product. The first image will be the main display image.</FormDescription>

              {imageAssets.length > 0 && (
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  {imageAssets.map((asset, index) => (
                    <div key={asset instanceof File ? `${asset.name}-${index}` : asset.publicId} className="relative group">
                      <Image
                        src={asset instanceof File ? URL.createObjectURL(asset) : asset.url}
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
                          onClick={() => setImageAssets((prev) => prev.filter((_, i) => i !== index))}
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
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} disabled={isSubmitting} />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Featured Product</FormLabel>
                    <FormDescription>Feature this product on the homepage.</FormDescription>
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
  );
}
