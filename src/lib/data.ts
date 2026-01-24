import type { Product } from './types';
import { PlaceHolderImages } from './placeholder-images';

const products: Product[] = [
  {
    id: '1',
    slug: 'cozy-bear-amigurumi',
    name: 'Cozy Bear Amigurumi',
    price: 25.0,
    image: PlaceHolderImages.find(p => p.id === 'product-1')?.imageUrl || '',
    category: 'toys',
    description: 'A soft, huggable bear friend, handcrafted with the coziest yarn. Perfect for children and the young at heart. Made with safety eyes and hypoallergenic stuffing.',
    featured: true,
  },
  {
    id: '2',
    slug: 'sage-green-tote-bag',
    name: 'Sage Green Tote Bag',
    price: 45.0,
    image: PlaceHolderImages.find(p => p.id === 'product-2')?.imageUrl || '',
    category: 'bags',
    description: 'A stylish and sturdy tote bag in a beautiful sage green. This versatile bag is perfect for market days, beach trips, or everyday use. Features a reinforced bottom and comfortable straps.',
    featured: true,
  },
  {
    id: '3',
    slug: 'boho-wall-hanging',
    name: 'Boho Wall Hanging',
    price: 35.0,
    image: PlaceHolderImages.find(p => p.id === 'product-3')?.imageUrl || '',
    category: 'decor',
    description: 'Add a touch of handmade charm to your space with this intricate boho-style wall hanging. Made with 100% cotton cord on a natural wooden dowel.',
    featured: true,
  },
  {
    id: '4',
    slug: 'sunflower-coasters-set',
    name: 'Sunflower Coasters (Set of 4)',
    price: 20.0,
    image: PlaceHolderImages.find(p => p.id === 'product-4')?.imageUrl || '',
    category: 'decor',
    description: 'Brighten up your coffee table with these cheerful sunflower coasters. This set of four is made from durable cotton yarn, perfect for protecting your surfaces in style.',
  },
  {
    id: '5',
    slug: 'sleepy-fox-plushie',
    name: 'Sleepy Fox Plushie',
    price: 28.0,
    image: PlaceHolderImages.find(p => p.id === 'product-5')?.imageUrl || '',
    category: 'toys',
    description: 'A charming and sleepy little fox, ready for cuddles. Its small size makes it a perfect companion for adventures or nap time.',
  },
  {
    id: '6',
    slug: 'market-string-bag',
    name: 'Market String Bag',
    price: 30.0,
    image: PlaceHolderImages.find(p => p.id === 'product-6')?.imageUrl || '',
    category: 'bags',
    description: 'The classic, eco-friendly string bag for your farmer\'s market runs. Expands to hold a surprising amount of produce and folds up small when not in use.',
  },
  {
    id: '7',
    slug: 'little-jellyfish-friend',
    name: 'Little Jellyfish Friend',
    price: 18.0,
    image: PlaceHolderImages.find(p => p.id === 'product-7')?.imageUrl || '',
    category: 'toys',
    description: 'A whimsical jellyfish with curly tentacles. A fun and unique toy for imaginative play, or a cute decoration for a nursery.',
    featured: true,
  },
  {
    id: '8',
    slug: 'chunky-knit-blanket',
    name: 'Chunky Knit Blanket',
    price: 120.0,
    image: PlaceHolderImages.find(p => p.id === 'product-8')?.imageUrl || '',
    category: 'decor',
    description: 'Wrap yourself in ultimate comfort with this super soft chunky knit blanket. An elegant and cozy addition to your living room or bedroom decor.',
  },
];

export function getProducts(): Product[] {
  return products;
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
