export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  featured?: boolean;
  views?: number;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  featured?: boolean;
  featuredImage?: string;
};

export type Setting = {
    id?: string;
    whatsappNumber: string;
};
