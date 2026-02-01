'use client';

export const dynamic = 'force-dynamic';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight, Leaf, HandHeart, Package, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Animated } from '@/components/Animated';
import { useCollection, useDoc } from '@/firebase';
import { collection, query, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { Product, Category, HomePageHero, HomePageSustainability, HomePageNewsletter } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { ProductCard } from '@/components/ProductCard';
import { useMemo, useState } from 'react';
import { useToast } from '@/hooks/use-toast';


const parseHighlightedText = (text: string | undefined) => {
  if (!text) return '';
  const parts = text.split(/{{|}}/);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="text-primary">{part}</span>
    ) : (
      part
    )
  );
};


export default function Home() {
  const db = useFirestore();
  const featuredProductsQuery = useMemo(
    () => db ? query(collection(db, 'products'), where('featured', '==', true)) : null,
    [db]
  );
  const { data: featuredProducts, loading: productsLoading } = useCollection<Product>(featuredProductsQuery);
  
  const featuredCategoriesQuery = useMemo(
    () => db ? query(collection(db, 'categories'), where('featured', '==', true)) : null,
    [db]
  );
  const { data: featuredCategories, loading: categoriesLoading } = useCollection<Category>(featuredCategoriesQuery);

  const { data: heroContent, loading: heroLoading } = useDoc<HomePageHero>('content/homepage_hero');
  const { data: sustainContent, loading: sustainLoading } = useDoc<HomePageSustainability>('content/homepage_sustainability');
  const { data: newsletterContent, loading: newsletterLoading } = useDoc<HomePageNewsletter>('content/homepage_newsletter');

  const loading = productsLoading || categoriesLoading || heroLoading || sustainLoading || newsletterLoading;

  const heroImage = heroContent?.image || 'https://picsum.photos/seed/1/800/600';
  
  const { toast } = useToast();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) {
      toast({ variant: 'destructive', title: 'Email required', description: 'Please enter your email address.' });
      return;
    }
    setIsSubscribing(true);
    try {
      if (!db) throw new Error("Firestore not initialized");
      await addDoc(collection(db, 'newsletter_subscribers'), {
        email: newsletterEmail,
        subscribedAt: serverTimestamp(),
      });
      toast({ title: 'Subscribed!', description: "Thanks for joining our cozy circle." });
      setNewsletterEmail('');
    } catch (error) {
      toast({ variant: 'destructive', title: 'Something went wrong', description: 'Could not subscribe. Please try again.' });
      console.error("Newsletter subscription error:", error);
    } finally {
      setIsSubscribing(false);
    }
  }


  return (
    <div className="container mx-auto px-4">
      <section className="py-12 md:py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <Animated as="div" className="max-w-lg">
            {heroLoading ? <Skeleton className="h-6 w-48 mb-4" /> : heroContent?.badge && (
              <div className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-4">
                {heroContent.badge}
              </div>
            )}
            {heroLoading ? <Skeleton className="h-24 w-full mb-4" /> : (
              <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter mb-4">
                {parseHighlightedText(heroContent?.heading || 'Handcrafted {{Warmth}} for Your Home')}
              </h1>
            )}
            {heroLoading ? <Skeleton className="h-12 w-full mb-8" /> : (
              <p className="max-w-xl text-lg text-muted-foreground mb-8">
                {heroContent?.subheading}
              </p>
            )}
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link href="/products">{heroContent?.primaryCta || "Shop the Collection"} <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
            </div>
          </Animated>
          <Animated delay={0.2} className="hidden md:block">
            {(heroLoading) && <Skeleton className="rounded-2xl w-full h-[500px]" />}
            {!heroLoading && (
              <Image
                src={heroImage}
                alt={heroContent?.heading || 'Hero image'}
                width={800}
                height={600}
                className="rounded-2xl object-cover w-full h-[500px] shadow-lg"
                priority
              />
            )}
          </Animated>
        </div>
      </section>

      {featuredCategories && featuredCategories.length > 0 && (
        <section className="py-20">
          <Animated scrollTrigger>
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-4xl font-bold tracking-tighter">Featured Collections</h2>
              <Button asChild variant="link" className="text-primary">
                <Link href="/products">View All <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          </Animated>
          <Animated scrollTrigger>
            <Carousel opts={{ loop: true, align: 'start' }} className="w-full">
              <CarouselContent className="-ml-4">
                {featuredCategories.map((category) => (
                  <CarouselItem key={category.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                    <Link href={`/products?category=${category.slug}`} className="group relative block p-1">
                      <div className="aspect-square w-full relative overflow-hidden rounded-2xl">
                        {category.featuredImage && (
                          <Image
                            src={category.featuredImage}
                            alt={category.name}
                            fill
                            className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      </div>
                      <div className="absolute bottom-6 left-6">
                        <p className="text-sm uppercase tracking-wider text-white/80">Cozy Spaces</p>
                        <h3 className="text-2xl font-bold text-white mt-1">{category.name}</h3>
                      </div>
                    </Link>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="hidden lg:flex" />
              <CarouselNext className="hidden lg:flex" />
            </Carousel>
          </Animated>
        </section>
      )}

      {featuredProducts && featuredProducts.length > 0 && (
        <section className="py-20">
          <Animated scrollTrigger>
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-4xl font-bold tracking-tighter">Featured Products</h2>
              <Button asChild variant="link" className="text-primary">
                <Link href="/products">View All <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          </Animated>
          <Animated scrollTrigger>
            <Carousel opts={{ loop: true, align: 'start' }} className="w-full">
              <CarouselContent className="-ml-4">
                {featuredProducts.map((product) => (
                  <CarouselItem key={product.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                    <div className="p-1">
                      <ProductCard product={product} />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="hidden lg:flex" />
              <CarouselNext className="hidden lg:flex" />
            </Carousel>
          </Animated>
        </section>
      )}

      <section className="py-20 md:py-32">
        <Animated as="div" className="bg-card p-12 rounded-2xl" scrollTrigger>
          <div className="max-w-3xl mx-auto text-center">
            {sustainLoading ? <Skeleton className="h-10 w-full" /> : (
              <h2 className="text-4xl font-bold tracking-tighter">{sustainContent?.heading || 'Every stitch tells a story of sustainability and care.'}</h2>
            )}
          </div>
          {sustainLoading ? <Skeleton className="h-48 w-full mt-16" /> : (
            <Animated as="div" className="grid md:grid-cols-3 gap-12 mt-16 max-w-5xl mx-auto" stagger={0.1}>
              <div className="text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-4">
                  <Leaf className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">{sustainContent?.feature1_title || 'Organic Fibers'}</h3>
                <p className="text-muted-foreground">{sustainContent?.feature1_description || 'We source only natural, GOTS-certified yarns and sustainable bamboo blends for ultimate softness.'}</p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-4">
                  <HandHeart className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">{sustainContent?.feature2_title || 'Hand-Stitched Care'}</h3>
                <p className="text-muted-foreground">{sustainContent?.feature2_description || 'Each piece is meticulously crafted by hand, ensuring no two items are exactly alike. True one-of-a-kind art.'}</p>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-4">
                  <Package className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">{sustainContent?.feature3_title || 'Eco-Conscious Shipping'}</h3>
                <p className="text-muted-foreground">{sustainContent?.feature3_description || 'Beautifully packaged in plastic-free, compostable mailers and shipped globally with carbon offsets.'}</p>
              </div>
            </Animated>
          )}
        </Animated>
      </section>
      
      {(newsletterContent?.showNewsletter ?? true) && (
        <section className="py-20">
            <Animated as="div" className="bg-accent p-12 md:p-20 rounded-2xl text-center" scrollTrigger>
            {newsletterLoading ? <Skeleton className="h-10 w-full" /> : <h2 className="text-4xl font-bold tracking-tighter text-accent-foreground">{newsletterContent?.heading || 'Join our cozy circle'}</h2>}
            {newsletterLoading ? <Skeleton className="h-8 w-3/4 mx-auto mt-4 mb-8" /> : (
                <p className="max-w-xl mx-auto text-accent-foreground/80 mt-4 mb-8">
                {newsletterContent?.subheading || 'Get 15% off your first order and stay updated on our latest lookbook, shop collections, and drops.'}
                </p>
            )}
            <form onSubmit={handleNewsletterSubmit} className="max-w-sm mx-auto flex gap-2">
                <Input 
                type="email" 
                placeholder="Your email address" 
                className="bg-white" 
                value={newsletterEmail}
                onChange={e => setNewsletterEmail(e.target.value)}
                disabled={isSubscribing}
                />
                <Button type="submit" disabled={isSubscribing}>
                {isSubscribing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {newsletterContent?.cta || 'Sign Me Up'}
                </Button>
            </form>
            </Animated>
        </section>
      )}

    </div>
  );
}
