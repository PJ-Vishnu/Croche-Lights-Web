'use client';
import { useState, useEffect } from 'react';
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
import { collection, query, orderBy, limit, startAfter, endBefore, getDocs, doc, deleteDoc, limitToLast, type DocumentData, type DocumentSnapshot, type Query } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

const ITEMS_PER_PAGE = 10;

export function SubscribersClientPage() {
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [subscriberToDelete, setSubscriberToDelete] = useState<NewsletterSubscriber | null>(null);
    const db = useFirestore();
    const { toast } = useToast();

    const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [lastVisible, setLastVisible] = useState<DocumentSnapshot<DocumentData> | null>(null);
    const [firstVisible, setFirstVisible] = useState<DocumentSnapshot<DocumentData> | null>(null);
    const [hasNextPage, setHasNextPage] = useState(false);

    const fetchSubscribers = async (q: Query<DocumentData>) => {
        setLoading(true);
        try {
            const documentSnapshots = await getDocs(q);
            const newSubscribers = documentSnapshots.docs.map((doc) => ({ id: doc.id, ...doc.data() } as NewsletterSubscriber));
            
            if (newSubscribers.length > 0) {
                setSubscribers(newSubscribers);
                setFirstVisible(documentSnapshots.docs[0]);
                const newLastVisible = documentSnapshots.docs[documentSnapshots.docs.length - 1];
                setLastVisible(newLastVisible);

                const nextQuery = query(collection(db, 'newsletter_subscribers'), orderBy('subscribedAt', 'desc'), startAfter(newLastVisible), limit(1));
                const nextSnapshot = await getDocs(nextQuery);
                setHasNextPage(!nextSnapshot.empty);
            } else {
                 if (page > 1) {
                    setHasNextPage(false);
                 } else {
                    setSubscribers([]);
                 }
            }
        } catch (error) {
            console.error("Error fetching subscribers: ", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch subscribers.' });
        } finally {
            setLoading(false);
        }
    };

     useEffect(() => {
        const q = query(collection(db, 'newsletter_subscribers'), orderBy('subscribedAt', 'desc'), limit(ITEMS_PER_PAGE));
        fetchSubscribers(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const nextPage = () => {
        if (!lastVisible) return;
        const q = query(collection(db, 'newsletter_subscribers'), orderBy('subscribedAt', 'desc'), startAfter(lastVisible), limit(ITEMS_PER_PAGE));
        fetchSubscribers(q);
        setPage(prev => prev + 1);
    };

    const prevPage = () => {
        if (!firstVisible) return;
        const q = query(collection(db, 'newsletter_subscribers'), orderBy('subscribedAt', 'desc'), endBefore(firstVisible), limitToLast(ITEMS_PER_PAGE));
        fetchSubscribers(q);
        setPage(prev => prev - 1);
    };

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
            const q = query(collection(db, 'newsletter_subscribers'), orderBy('subscribedAt', 'desc'), limit(ITEMS_PER_PAGE));
            fetchSubscribers(q);
            setPage(1);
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
                {loading ? (
                    <div className="space-y-2">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </div>
                ) : subscribers.length > 0 ? (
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
             <div className="flex items-center justify-end space-x-2 py-4">
                <Button variant="outline" size="sm" onClick={prevPage} disabled={page <= 1}>Previous</Button>
                <Button variant="outline" size="sm" onClick={nextPage} disabled={!hasNextPage}>Next</Button>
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
