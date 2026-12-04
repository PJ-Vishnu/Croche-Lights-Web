'use client';
import { useState, useEffect } from 'react';
import type { Product } from "@/lib/types";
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
import { useFirestore, useStorage } from '@/firebase';
import { collection, query, orderBy, limit, startAfter, endBefore, getDocs, doc, deleteDoc, limitToLast, type DocumentData, type DocumentSnapshot, type Query } from 'firebase/firestore';
import { deleteFileByUrl } from '@/firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { Skeleton } from '@/components/ui/skeleton';

const ITEMS_PER_PAGE = 10;

export function ProductsClientPage() {
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
    const db = useFirestore();
    const storage = useStorage();
    const { toast } = useToast();
    
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [lastVisible, setLastVisible] = useState<DocumentSnapshot<DocumentData> | null>(null);
    const [firstVisible, setFirstVisible] = useState<DocumentSnapshot<DocumentData> | null>(null);
    const [hasNextPage, setHasNextPage] = useState(false);

    const fetchProducts = async (q: Query<DocumentData>) => {
        setLoading(true);
        try {
            const documentSnapshots = await getDocs(q);
            const newProducts = documentSnapshots.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Product));
            
            if (newProducts.length > 0) {
                setProducts(newProducts);
                setFirstVisible(documentSnapshots.docs[0]);
                const newLastVisible = documentSnapshots.docs[documentSnapshots.docs.length - 1];
                setLastVisible(newLastVisible);

                const nextQuery = query(collection(db, 'products'), orderBy('name'), startAfter(newLastVisible), limit(1));
                const nextSnapshot = await getDocs(nextQuery);
                setHasNextPage(!nextSnapshot.empty);
            } else {
                 if (page > 1) {
                    setHasNextPage(false);
                 } else {
                    setProducts([]);
                 }
            }
        } catch (error) {
            console.error("Error fetching products: ", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch products.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const q = query(collection(db, 'products'), orderBy('name'), limit(ITEMS_PER_PAGE));
        fetchProducts(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const nextPage = () => {
        if (!lastVisible) return;
        const q = query(collection(db, 'products'), orderBy('name'), startAfter(lastVisible), limit(ITEMS_PER_PAGE));
        fetchProducts(q);
        setPage(prev => prev + 1);
    };

    const prevPage = () => {
        if (!firstVisible) return;
        const q = query(collection(db, 'products'), orderBy('name'), endBefore(firstVisible), limitToLast(ITEMS_PER_PAGE));
        fetchProducts(q);
        setPage(prev => prev - 1);
    };
    
    const formatPrice = (price: number) => new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
      }).format(price);

    const handleDelete = async () => {
        if (!productToDelete) return;
        
        setIsDeleting(true);
        const productRef = doc(db, 'products', productToDelete.id);

        try {
            await deleteDoc(productRef);
            if (productToDelete.images && productToDelete.images.length > 0) {
                const deletePromises = productToDelete.images.map(image => deleteFileByUrl(storage, image));
                await Promise.all(deletePromises).catch(e => console.warn("Some images could not be deleted", e));
            }
            toast({
                title: 'Product Deleted',
                description: `The product "${productToDelete.name}" has been deleted.`,
            });
            const q = query(collection(db, 'products'), orderBy('name'), limit(ITEMS_PER_PAGE));
            fetchProducts(q);
            setPage(1);
        } catch(error) {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: productRef.path,
                operation: 'delete',
            }, error as Error));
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
