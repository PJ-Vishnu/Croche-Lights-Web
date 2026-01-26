'use client';
import { useState } from 'react';
import type { NewsletterSubscriber } from "@/lib/types";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableHead,
    TableCell,
  } from "@/components/ui/table"
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Loader2 } from "lucide-react";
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
import { useFirestore } from '@/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { format } from 'date-fns';


type SubscribersClientPageProps = {
    subscribers: NewsletterSubscriber[];
}

export function SubscribersClientPage({ subscribers }: SubscribersClientPageProps) {
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [subscriberToDelete, setSubscriberToDelete] = useState<NewsletterSubscriber | null>(null);
    const db = useFirestore();
    const { toast } = useToast();
    const router = useRouter();

    const handleDelete = async () => {
        if (!subscriberToDelete) return;

        setIsDeleting(true);
        const subscriberRef = doc(db, 'newsletter_subscribers', subscriberToDelete.id);
        
        try {
            await deleteDoc(subscriberRef)
            toast({
                title: 'Subscriber Deleted',
                description: `The email "${subscriberToDelete.email}" has been removed.`,
            });
            router.refresh(); // Re-fetch data
        } catch (error) {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: subscriberRef.path,
                operation: 'delete',
            }, error as Error));
        } finally {
            setIsDeleting(false);
            setShowDeleteDialog(false);
            setSubscriberToDelete(null);
        }
    }

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'N/A';
        try {
            return format(timestamp.toDate(), 'PPP');
        } catch (error) {
            return 'Invalid Date';
        }
    }

    return (
        <>
            <div className="bg-card p-6 rounded-lg border shadow-sm">
                {subscribers.length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Email</TableHead>
                                <TableHead>Subscribed On</TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {subscribers.map((subscriber) => (
                                <TableRow key={subscriber.id}>
                                    <TableCell className="font-medium">{subscriber.email}</TableCell>
                                    <TableCell>{formatDate(subscriber.subscribedAt)}</TableCell>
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
                                            <DropdownMenuItem
                                                onSelect={() => {
                                                    setSubscriberToDelete(subscriber);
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
                        <h3 className="text-xl font-semibold">No subscribers yet</h3>
                        <p className="text-muted-foreground mt-2">Emails from your newsletter form will appear here.</p>
                    </div>
                )}
            </div>
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the subscriber with email <span className="font-semibold">{subscriberToDelete?.email}</span>.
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
