import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getProductBySlug } from '@/lib/data';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { Animated } from '@/components/Animated';
import { Badge } from '@/components/ui/badge';

type ProductDetailPageProps = {
  params: {
    slug: string;
  };
};

export async function generateMetadata({ params }: ProductDetailPageProps) {
  const product = getProductBySlug(params.slug);
  if (!product) {
    return {
      title: 'Product not found',
    };
  }
  return {
    title: `${product.name} - StitchedWarmth`,
    description: product.description,
  };
}


export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const product = getProductBySlug(params.slug);

  if (!product) {
    notFound();
  }
  
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(product.price);

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-start">
        <Animated>
          <div className="sticky top-24">
            <Image
              src={product.image}
              alt={product.name}
              width={800}
              height={800}
              className="rounded-lg object-cover w-full h-auto aspect-square shadow-lg border"
            />
          </div>
        </Animated>
        
        <Animated delay={0.1}>
            <div className="flex flex-col gap-4">
                <Badge variant="secondary" className="w-fit capitalize">{product.category}</Badge>
                <h1 className="text-4xl md:text-5xl font-bold leading-tight">{product.name}</h1>
                <p className="text-3xl text-primary font-headline">{formattedPrice}</p>
                
                <div className="prose prose-lg text-muted-foreground max-w-none mt-4">
                    <p>{product.description}</p>
                </div>

                <div className="mt-6">
                    <WhatsAppButton productName={product.name} price={formattedPrice} />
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
