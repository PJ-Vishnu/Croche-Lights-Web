'use client';

export const dynamic = 'force-dynamic';

import { notFound, useParams } from 'next/navigation';
import Image from 'next/image';
import { useDocBySlug } from '@/firebase';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { Animated } from '@/components/Animated';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import type { Product } from '@/lib/types';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { ShareButton } from '@/components/ShareButton';

export default function ProductDetailPage() {
  const params = useParams();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const { data: product, loading } = useDocBySlug<Product>('products', slug);

  if (loading) {
    return (
        <div className="container mx-auto px-4 py-12 md:py-20">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-start">
                <Skeleton className="w-full h-auto aspect-square rounded-lg" />
                <div className="flex flex-col gap-4">
                    <Skeleton className="w-24 h-6" />
                    <Skeleton className="w-3/4 h-12" />
                    <Skeleton className="w-1/4 h-10" />
                    <div className="space-y-2 mt-4">
                        <Skeleton className="w-full h-5" />
                        <Skeleton className="w-full h-5" />
                        <Skeleton className="w-2/3 h-5" />
                    </div>
                    <Skeleton className="w-48 h-12 mt-6" />
                </div>
            </div>
        </div>
    );
  }

  if (!product) {
    notFound();
  }
  
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(product.price);

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-start">
        <Animated>
          <div className="sticky top-24">
            <Carousel className="w-full rounded-lg overflow-hidden border shadow-lg">
                <CarouselContent>
                    {product.images.map((image, index) => (
                    <CarouselItem key={index}>
                        <div className="relative aspect-square">
                            <Image
                                src={image}
                                alt={`${product.name} - Image ${index + 1}`}
                                fill
                                className="object-cover"
                                priority={index === 0}
                            />
                        </div>
                    </CarouselItem>
                    ))}
                </CarouselContent>
                {product.images.length > 1 && (
                    <>
                        <CarouselPrevious className="absolute left-4" />
                        <CarouselNext className="absolute right-4" />
                    </>
                )}
            </Carousel>
          </div>
        </Animated>
        
        <Animated delay={0.1}>
            <div className="flex flex-col gap-4">
                <Badge variant="secondary" className="w-fit capitalize">{product.category}</Badge>
                <h1 className="text-4xl md:text-5xl font-bold leading-tight">{product.name}</h1>
                <p className="text-3xl text-primary font-headline">₹{product.price}</p>
                
                <div className="prose prose-lg text-muted-foreground max-w-none mt-4">
                    <p>{product.description}</p>
                </div>

                <div className="mt-6 flex flex-wrap gap-4">
                    <WhatsAppButton productName={product.name} price={formattedPrice} />
                    <ShareButton productName={product.name} />
                </div>

                <div className="mt-8 text-sm text-muted-foreground p-4 bg-secondary/50 rounded-lg">
                    <h3 className="font-semibold text-foreground mb-2">Handmade Quality</h3>
                    <p>
                        Please note that each item is handmade and may have slight variations, which adds to its unique charm.
                        Colors may also appear slightly different on various screens.
                    </p>
                </div>
            </div>
        </Animated>
      </div>
    </div>
  );
}
