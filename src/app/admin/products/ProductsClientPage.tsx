'use client';
import { useState } from 'react';
import { Product } from "@/lib/types";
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
import { doc, deleteDoc } from 'firebase/firestore';
import { deleteFileByUrl } from '@/firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


type ProductsClientPageProps = {
    products: Product[];
}

export function ProductsClientPage({ products }: ProductsClientPageProps) {
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [productToDelete, setProductToDelete] = useState<Product | null>(null);
    const db = useFirestore();
    const storage = useStorage();
    const { toast } = useToast();
    const router = useRouter();
    
    const formatPrice = (price: number) => new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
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
            router.refresh();
        } catch(error) {
            // This could be a Firestore error or a Storage error.
            // We'll report it as a Firestore error for now to aid debugging rules.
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
