import { z } from 'zod';

export const imageAssetSchema = z.object({
  url: z.string().url(),
  publicId: z.string().min(1),
});

export const productInputSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens'),
  description: z.string().min(10),
  price: z.coerce.number().min(0),
  category: z.string().min(1),
  featured: z.boolean().optional().default(false),
  images: z.array(imageAssetSchema).min(1).max(4),
});

export const categoryInputSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens'),
  featured: z.boolean().optional().default(false),
  featuredImage: imageAssetSchema.nullish(),
});

export const settingsInputSchema = z.object({
  whatsappNumber: z.string().min(5),
});

export const newsletterInputSchema = z.object({
  email: z.string().email(),
});

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const changePasswordInputSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

const heroContentSchema = z.object({
  badge: z.string().optional(),
  heading: z.string().optional(),
  subheading: z.string().optional(),
  primaryCta: z.string().optional(),
  image: imageAssetSchema.nullish(),
});

const sustainabilityContentSchema = z.object({
  heading: z.string().optional(),
  feature1_title: z.string().optional(),
  feature1_description: z.string().optional(),
  feature2_title: z.string().optional(),
  feature2_description: z.string().optional(),
  feature3_title: z.string().optional(),
  feature3_description: z.string().optional(),
});

const newsletterContentSchema = z.object({
  heading: z.string().optional(),
  subheading: z.string().optional(),
  cta: z.string().optional(),
  showNewsletter: z.boolean().optional(),
});

const careGuideContentSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
});

const footerContentSchema = z.object({
  description: z.string().optional(),
  address: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  facebookUrl: z.string().optional(),
  instagramUrl: z.string().optional(),
  threadsUrl: z.string().optional(),
  twitterUrl: z.string().optional(),
  whatsappUrl: z.string().optional(),
  pinterestUrl: z.string().optional(),
});

export const contentKeys = [
  'homepage_hero',
  'homepage_sustainability',
  'homepage_newsletter',
  'care_guide',
  'footer',
] as const;

export type ContentKey = (typeof contentKeys)[number];

export function isContentKey(key: string): key is ContentKey {
  return contentKeys.includes(key as ContentKey);
}

export function validateContent(key: ContentKey, data: unknown) {
  switch (key) {
    case 'homepage_hero':
      return heroContentSchema.parse(data);
    case 'homepage_sustainability':
      return sustainabilityContentSchema.parse(data);
    case 'homepage_newsletter':
      return newsletterContentSchema.parse(data);
    case 'care_guide':
      return careGuideContentSchema.parse(data);
    case 'footer':
      return footerContentSchema.parse(data);
  }
}
