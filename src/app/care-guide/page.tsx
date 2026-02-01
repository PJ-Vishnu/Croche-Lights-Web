'use client';

export const dynamic = 'force-dynamic';

import { useDoc } from '@/firebase';
import type { CareGuide } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Animated } from '@/components/Animated';

const SkeletonLoader = () => (
    <div className="space-y-6">
        <Skeleton className="h-12 w-2/3" />
        <div className="space-y-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-5/6" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-3/4" />
        </div>
    </div>
);

export default function CareGuidePage() {
    const { data: careGuide, loading } = useDoc<CareGuide>('content/care_guide');
    
    return (
        <div className="container mx-auto px-4 py-12 md:py-20">
            <div className="max-w-3xl mx-auto">
                <Animated>
                    {loading ? (
                       <SkeletonLoader />
                    ) : (
                        <>
                            <h1 className="text-4xl md:text-5xl font-bold mb-8">{careGuide?.title || 'Care Guide'}</h1>
                            <div className="prose prose-lg max-w-none text-muted-foreground whitespace-pre-line">
                                {careGuide?.content || 'Care instructions will be available here soon. Please check back later!'}
                            </div>
                        </>
                    )}
                </Animated>
            </div>
        </div>
    );
}
