import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight, Leaf, HandHeart, Package } from 'lucide-react';
import { Input } from '@/components/ui/input';

const heroImage = PlaceHolderImages.find(p => p.id === 'hero-image');
const decorImage = PlaceHolderImages.find(p => p.id === 'collection-decor');
const apparelImage = PlaceHolderImages.find(p => p.id === 'product-2');
const toysImage = PlaceHolderImages.find(p => p.id === 'product-1');

const collections = [
  { name: 'Home Decor', href: '/products?category=decor', image: decorImage },
  { name: 'Apparel', href: '/products?category=apparel', image: apparelImage },
  { name: 'Toys', href: '/products?category=toys', image: toysImage },
];

export default function Home() {
  return (
    <div className="container mx-auto px-4">
      <section className="py-20 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="max-w-lg">
            <div className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-4">
              Handmade with Love
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter mb-4">
              Handcrafted <span className="text-primary">Warmth</span> for Your Home
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground mb-8">
              Discover our curated collection of artisanal crochet blankets, apparel, and toys made from the finest organic fibers.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link href="/products">Shop the Collection <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="#">View Lookbook</Link>
              </Button>
            </div>
          </div>
          <div className="hidden md:block">
            {heroImage && (
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                width={800}
                height={800}
                className="rounded-2xl object-cover w-full h-full shadow-lg"
                data-ai-hint={heroImage.imageHint}
                priority
              />
            )}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-4xl font-bold tracking-tighter">Featured Collections</h2>
          <Button asChild variant="link" className="text-primary">
            <Link href="/products">View All <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((collection) => (
            <Link href={collection.href} key={collection.name} className="group relative block">
              <div className="aspect-square w-full relative overflow-hidden rounded-2xl">
                {collection.image && (
                  <Image
                    src={collection.image.imageUrl}
                    alt={collection.image.description}
                    fill
                    className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                    data-ai-hint={collection.image.imageHint}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
              <div className="absolute bottom-6 left-6">
                <p className="text-sm uppercase tracking-wider text-white/80">Cozy Spaces</p>
                <h3 className="text-2xl font-bold text-white mt-1">{collection.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="py-20 md:py-32">
        <div className="bg-card p-12 rounded-2xl">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold tracking-tighter">Every stitch tells a story of sustainability and care.</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-12 mt-16 max-w-5xl mx-auto">
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-4">
                <Leaf className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Organic Fibers</h3>
              <p className="text-muted-foreground">We source only natural, GOTS-certified yarns and sustainable bamboo blends for ultimate softness.</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-4">
                <HandHeart className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Hand-Stitched Care</h3>
              <p className="text-muted-foreground">Each piece is meticulously crafted by hand, ensuring no two items are exactly alike. True one-of-a-kind art.</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mb-4">
                <Package className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Eco-Conscious Shipping</h3>
              <p className="text-muted-foreground">Beautifully packaged in plastic-free, compostable mailers and shipped globally with carbon offsets.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="bg-accent p-12 md:p-20 rounded-2xl text-center">
          <h2 className="text-4xl font-bold tracking-tighter text-accent-foreground">Join our cozy circle</h2>
          <p className="max-w-xl mx-auto text-accent-foreground/80 mt-4 mb-8">
            Get 15% off your first order and stay updated on our latest lookbook, shop collections, and drops.
          </p>
          <form className="max-w-sm mx-auto flex gap-2">
            <Input type="email" placeholder="Your email address" className="bg-white" />
            <Button type="submit">Sign Me Up</Button>
          </form>
        </div>
      </section>

    </div>
  );
}
