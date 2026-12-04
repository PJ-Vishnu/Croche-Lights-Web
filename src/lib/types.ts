export type ImageAsset = {
  url: string;
  publicId: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  images: ImageAsset[];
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
  featuredImage?: ImageAsset | null;
};

export type Setting = {
  id?: string;
  whatsappNumber: string;
};

export type HomePageHero = {
  id?: string;
  badge?: string;
  heading?: string;
  subheading?: string;
  primaryCta?: string;
  image?: ImageAsset | null;
};

export type HomePageSustainability = {
  id?: string;
  heading?: string;
  feature1_title?: string;
  feature1_description?: string;
  feature2_title?: string;
  feature2_description?: string;
  feature3_title?: string;
  feature3_description?: string;
};

export type HomePageNewsletter = {
  id?: string;
  heading?: string;
  subheading?: string;
  cta?: string;
  showNewsletter?: boolean;
};

export type CareGuide = {
  id?: string;
  title?: string;
  content?: string;
};

export type NewsletterSubscriber = {
  id: string;
  email: string;
  subscribedAt: string;
};

export type FooterContent = {
  id?: string;
  description?: string;
  address?: string;
  email?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  threadsUrl?: string;
  twitterUrl?: string;
  whatsappUrl?: string;
  pinterestUrl?: string;
};

export type AdminUser = {
  id: string;
  email: string;
};

export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
};
