'use client';
import { SubscribersClientPage } from "./SubscribersClientPage";
import { useCollection } from "@/firebase";
import type { NewsletterSubscriber } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminSubscribersPage() {
    const { data: subscribers, loading } = useCollection<NewsletterSubscriber>('newsletter_subscribers');

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Newsletter Subscribers</h1>
            </div>
            {loading ? (
                <Skeleton className="h-96 w-full" />
            ) : (
                <SubscribersClientPage subscribers={subscribers || []} />
            )}
        </div>
    )
}
