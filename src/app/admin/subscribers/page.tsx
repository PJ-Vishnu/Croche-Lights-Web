'use client';
import { SubscribersClientPage } from "./SubscribersClientPage";

export default function AdminSubscribersPage() {
    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Newsletter Subscribers</h1>
            </div>
            <SubscribersClientPage />
        </div>
    )
}
