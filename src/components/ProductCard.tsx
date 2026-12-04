import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(product.price);

  const primaryImage = product.images && product.images.length > 0
    ? product.images[0].url
    : 'https://placehold.co/600x400?text=No+Image';

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <Card className="h-full flex flex-col transition-all duration-300 ease-in-out group-hover:shadow-xl group-hover:-translate-y-1">
        <CardHeader className="p-0">
          <div className="aspect-square w-full relative overflow-hidden rounded-t-lg">
            <Image
              src={primaryImage}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
            />
          </div>
        </CardHeader>
        <CardContent className="flex-grow p-4">
          <CardTitle className="text-lg font-headline font-semibold tracking-normal mb-1">{product.name}</CardTitle>
          <Badge variant="outline" className="capitalize text-xs font-normal">{product.category}</Badge>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <p className="text-lg font-medium text-primary">{formattedPrice}</p>
        </CardFooter>
      </Card>
    </Link>
  );
}
