import Link from 'next/link';
import Image from 'next/image';
import { getFeaturedProducts } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { ProductCard } from '@/components/ProductCard';
import { Animated } from '@/components/Animated';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const aboutImage = PlaceHolderImages.find(p => p.id === "about-image-1");

export default function Home() {
  const featuredProducts = getFeaturedProducts();

  return (
    <div className="container mx-auto px-4">
      <section className="min-h-[60vh] flex flex-col items-center justify-center text-center py-20">
        <Animated>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-4">
            Stitched with Warmth
          </h1>
        </Animated>
        <Animated delay={0.2}>
          <p className="max-w-2xl text-lg md:text-xl text-muted-foreground">
            Discover unique, handcrafted crochet items that bring a touch of cozy elegance to your life. Each piece is made with love, patience, and the finest yarn.
          </p>
        </Animated>
        <Animated delay={0.4}>
          <Button asChild size="lg" className="mt-8">
            <Link href="/products">Explore Products</Link>
          </Button>
        </Animated>
      </section>

      <section className="py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <Animated scrollTrigger>
            {aboutImage && (
              <Image
                src={aboutImage.imageUrl}
                alt={aboutImage.description}
                width={600}
                height={750}
                className="rounded-lg object-cover w-full h-full shadow-lg"
                data-ai-hint={aboutImage.imageHint}
              />
            )}
          </Animated>
          <Animated scrollTrigger>
            <div>
              <h2 className="text-4xl font-bold mb-4">From Our Hands to Your Heart</h2>
              <p className="text-muted-foreground text-lg mb-4">
                StitchedWarmth began with a single hook and a ball of yarn, born from a passion for creating beautiful, timeless pieces. We believe in the magic of handmade goods — the personal touch, the slow craft, and the stories woven into every stitch.
              </p>
              <p className="text-muted-foreground text-lg">
                Our little studio is a haven of creativity where we pour our hearts into making items that are not just products, but companions for your cozy moments.
              </p>
            </div>
          </Animated>
        </div>
      </section>

      <section className="py-20 text-center">
        <Animated scrollTrigger>
          <h2 className="text-4xl font-bold mb-2">Featured Creations</h2>
          <p className="text-lg text-muted-foreground mb-12 max-w-2xl mx-auto">
            A curated selection of our favorite and most popular handcrafted items.
          </p>
        </Animated>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredProducts.map((product, index) => (
             <Animated key={product.id} scrollTrigger delay={index * 0.1}>
              <ProductCard product={product} />
            </Animated>
          ))}
        </div>
      </section>
    </div>
  );
}
