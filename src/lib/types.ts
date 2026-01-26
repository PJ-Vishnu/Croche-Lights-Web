import type { Timestamp } from 'firebase/firestore';

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  images: string[];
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

export type HomePageHero = {
    id?: string;
    badge?: string;
    heading?: string;
    subheading?: string;
    primaryCta?: string;
    image?: string;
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
    subscribedAt: Timestamp;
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
    privacyPolicyUrl?: string;
    termsOfServiceUrl?: string;
};
