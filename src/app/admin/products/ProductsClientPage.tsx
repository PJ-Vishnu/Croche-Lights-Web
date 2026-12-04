'use client';
import { useState, useEffect } from 'react';
import type { PaginatedResponse, Product } from "@/lib/types";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
  } from "@/components/ui/table"
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch } from '@/lib/api';

const ITEMS_PER_PAGE = 10;

export function ProductsClientPage() {
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
    const { toast } = useToast();
    
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasNextPage, setHasNextPage] = useState(false);

    const fetchProducts = async (pageToLoad: number) => {
        setLoading(true);
        try {
            const result = await apiFetch<PaginatedResponse<Product>>(
                `/api/public/products?page=${pageToLoad}&limit=${ITEMS_PER_PAGE}&sort=name-asc`
            );
            setProducts(result.items);
            setHasNextPage(result.hasMore);
            setPage(pageToLoad);
        } catch (error) {
            console.error("Error fetching products: ", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch products.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const nextPage = () => {
        if (hasNextPage) fetchProducts(page + 1);
    };

    const prevPage = () => {
        if (page > 1) fetchProducts(page - 1);
    };

    const formatPrice = (price: number) => new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
      }).format(price);

    const handleDelete = async () => {
        if (!productToDelete) return;

        setIsDeleting(true);
        try {
            await apiFetch(`/api/admin/products/${productToDelete.slug}`, { method: 'DELETE' });
            toast({
                title: 'Product Deleted',
                description: `The product "${productToDelete.name}" has been deleted.`,
            });
            fetchProducts(1);
        } catch(error) {
            toast({
                variant: 'destructive',
                title: 'Delete failed',
                description: error instanceof Error ? error.message : 'The product could not be deleted.',
            });
        } finally {
            setIsDeleting(false);
            setShowDeleteDialog(false);
            setProductToDelete(null);
        }
    }

    return (
        <>
            <div className="bg-card p-6 rounded-lg border shadow-sm">
                {loading ? (
                     <div className="space-y-2">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                ) : products.length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Featured</TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell><Badge variant="secondary" className="capitalize">{product.category}</Badge></TableCell>
                                    <TableCell>{formatPrice(product.price)}</TableCell>
                                    <TableCell>
                                        {product.featured ? (
                                            <Badge variant="secondary">Yes</Badge>
                                        ) : (
                                            <Badge variant="outline">No</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem asChild>
                                                <Link href={`/admin/products/edit/${product.slug}`}>Edit</Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onSelect={() => {
                                                    setProductToDelete(product);
                                                    setShowDeleteDialog(true);
                                                }}
                                                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                                            >
                                                Delete
                                            </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                     <div className="text-center py-16">
                        <h3 className="text-xl font-semibold">No products yet</h3>
                        <p className="text-muted-foreground mt-2">Add your first product to get started.</p>
                    </div>
                )}
            </div>
            <div className="flex items-center justify-end space-x-2 py-4">
                <Button variant="outline" size="sm" onClick={prevPage} disabled={page <= 1}>Previous</Button>
                <Button variant="outline" size="sm" onClick={nextPage} disabled={!hasNextPage}>Next</Button>
            </div>
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the product named <span className="font-semibold">{productToDelete?.name}</span>.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="bg-destructive hover:bg-destructive/90"
                    >
                        {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Delete
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
