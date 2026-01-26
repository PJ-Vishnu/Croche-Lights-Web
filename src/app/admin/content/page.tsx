'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image';
import {
  Card,
  CardContent,
} from '@/components/ui/card'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast'
import { useDoc, useFirestore, useStorage } from '@/firebase'
import { Loader2 } from 'lucide-react'
import { doc, setDoc } from 'firebase/firestore'
import { uploadFile, deleteFileByUrl } from '@/firebase/storage'
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import type {
  HomePageHero,
  HomePageSustainability,
  HomePageNewsletter,
  CareGuide,
  FooterContent,
} from '@/lib/types'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'


const SkeletonLoader = () => (
    <div className="space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-10 w-32" />
    </div>
);


export default function AdminContentPage() {
    const { toast } = useToast();
    const db = useFirestore();
    const storage = useStorage();

    // Hero Section State
    const { data: heroData, loading: heroLoading } = useDoc<HomePageHero>('content/homepage_hero');
    const [heroFormData, setHeroFormData] = useState<Partial<HomePageHero>>({});
    const [heroImageFile, setHeroImageFile] = useState<File | null>(null);
    const [heroImagePreview, setHeroImagePreview] = useState<string | null>(null);
    const [isHeroSubmitting, setIsHeroSubmitting] = useState(false);

    // Sustainability Section State
    const { data: sustainData, loading: sustainLoading } = useDoc<HomePageSustainability>('content/homepage_sustainability');
    const [sustainFormData, setSustainFormData] = useState<Partial<HomePageSustainability>>({});
    const [isSustainSubmitting, setIsSustainSubmitting] = useState(false);

    // Newsletter Section State
    const { data: newsletterData, loading: newsletterLoading } = useDoc<HomePageNewsletter>('content/homepage_newsletter');
    const [newsletterFormData, setNewsletterFormData] = useState<Partial<HomePageNewsletter>>({});
    const [isNewsletterSubmitting, setIsNewsletterSubmitting] = useState(false);

    // Care Guide Section State
    const { data: careGuideData, loading: careGuideLoading } = useDoc<CareGuide>('content/care_guide');
    const [careGuideFormData, setCareGuideFormData] = useState<Partial<CareGuide>>({});
    const [isCareGuideSubmitting, setIsCareGuideSubmitting] = useState(false);

    // Footer Section State
    const { data: footerData, loading: footerLoading } = useDoc<FooterContent>('content/footer');
    const [footerFormData, setFooterFormData] = useState<Partial<FooterContent>>({});
    const [isFooterSubmitting, setIsFooterSubmitting] = useState(false);

    useEffect(() => {
        if (heroData) {
            setHeroFormData(heroData);
            setHeroImagePreview(heroData.image || null);
        }
    }, [heroData]);

    useEffect(() => {
        if (sustainData) setSustainFormData(sustainData);
    }, [sustainData]);
    
    useEffect(() => {
        if (newsletterData) {
            setNewsletterFormData(newsletterData);
        } else if (!newsletterLoading) {
            // Set default value if no data exists in Firestore
            setNewsletterFormData({ showNewsletter: true });
        }
    }, [newsletterData, newsletterLoading]);

    useEffect(() => {
        if (careGuideData) setCareGuideFormData(careGuideData);
    }, [careGuideData]);

    useEffect(() => {
        if (footerData) setFooterFormData(footerData);
    }, [footerData]);

    const handleHeroSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsHeroSubmitting(true);
        const contentRef = doc(db, 'content/homepage_hero');
        let dataToSave = { ...heroFormData };

        try {
            let imageUrl = heroData?.image;
            if (heroImageFile) {
                if (imageUrl) {
                    await deleteFileByUrl(storage, imageUrl).catch(e => console.warn("Could not delete old image", e));
                }
                const imagePath = `content/hero_image/${heroImageFile.name}`;
                imageUrl = await uploadFile(storage, heroImageFile, imagePath);
                dataToSave.image = imageUrl;
            }

            await setDoc(contentRef, dataToSave, { merge: true });
            toast({ title: "Hero Content Saved", description: "Your homepage has been updated." });
        } catch (error) {
            const firebaseError = error as any;
             if (firebaseError.code?.includes('storage')) {
                toast({
                    variant: 'destructive',
                    title: 'Image Upload Failed',
                    description: 'Please ensure Firebase Storage is enabled and its security rules are correctly configured for the `content/` path.'
                });
            } else {
                errorEmitter.emit('permission-error', new FirestorePermissionError({
                    path: contentRef.path,
                    operation: 'update',
                    requestResourceData: dataToSave
                }, error as Error));
            }
        } finally {
            setIsHeroSubmitting(false);
            setHeroImageFile(null);
        }
    }

    const handleSustainSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSustainSubmitting(true);
        const contentRef = doc(db, 'content/homepage_sustainability');
        try {
            await setDoc(contentRef, sustainFormData, { merge: true });
            toast({ title: "Sustainability Content Saved", description: "Your homepage has been updated." });
        } catch (error) {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: contentRef.path,
                operation: 'update',
                requestResourceData: sustainFormData
            }, error as Error));
        } finally {
            setIsSustainSubmitting(false);
        }
    }

    const handleNewsletterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsNewsletterSubmitting(true);
        const contentRef = doc(db, 'content/homepage_newsletter');
        try {
            const dataToSave = {
                ...newsletterFormData,
                showNewsletter: newsletterFormData.showNewsletter ?? false,
            }
            await setDoc(contentRef, dataToSave, { merge: true });
            toast({ title: "Newsletter Content Saved", description: "Your homepage has been updated." });
        } catch (error) {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: contentRef.path,
                operation: 'update',
                requestResourceData: newsletterFormData
            }, error as Error));
        } finally {
            setIsNewsletterSubmitting(false);
        }
    }

    const handleCareGuideSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCareGuideSubmitting(true);
        const contentRef = doc(db, 'content/care_guide');
        try {
            await setDoc(contentRef, careGuideFormData, { merge: true });
            toast({ title: "Care Guide Saved", description: "Your care guide page has been updated." });
        } catch (error) {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: contentRef.path,
                operation: 'update',
                requestResourceData: careGuideFormData
            }, error as Error));
        } finally {
            setIsCareGuideSubmitting(false);
        }
    }

    const handleFooterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsFooterSubmitting(true);
        const contentRef = doc(db, 'content/footer');
        try {
            await setDoc(contentRef, footerFormData, { merge: true });
            toast({ title: "Footer Content Saved", description: "Your site footer has been updated." });
        } catch (error) {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: contentRef.path,
                operation: 'update',
                requestResourceData: footerFormData
            }, error as Error));
        } finally {
            setIsFooterSubmitting(false);
        }
    }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Site Content</h1>
        <p className="text-muted-foreground">
          Update the text and content for your site's pages.
        </p>
      </div>
      <Card>
        <CardContent className="p-0">
          <Accordion type="single" collapsible className="w-full" defaultValue="hero">
            <AccordionItem value="hero">
              <AccordionTrigger className="px-6 py-4 text-lg font-semibold">Homepage: Hero Section</AccordionTrigger>
              <AccordionContent className="px-6 pb-6 border-t pt-6">
                {heroLoading ? <SkeletonLoader /> : (
                    <form onSubmit={handleHeroSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="badge">Badge Text</Label>
                            <Input id="badge" name="badge" placeholder="Handmade with Love" value={heroFormData.badge || ''} onChange={e => setHeroFormData({...heroFormData, badge: e.target.value})} disabled={isHeroSubmitting} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="heading">Main Heading</Label>
                            <Input id="heading" name="heading" placeholder="Handcrafted {{Warmth}} for Your Home" value={heroFormData.heading || ''} onChange={e => setHeroFormData({...heroFormData, heading: e.target.value})} disabled={isHeroSubmitting} />
                            <p className="text-sm text-muted-foreground">Use {'{{text}}'} to highlight a word.</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="subheading">Subheading</Label>
                            <Textarea id="subheading" name="subheading" placeholder="Discover our curated collection..." value={heroFormData.subheading || ''} onChange={e => setHeroFormData({...heroFormData, subheading: e.target.value})} disabled={isHeroSubmitting}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="primaryCta">Primary Button Text</Label>
                            <Input id="primaryCta" name="primaryCta" placeholder="Shop the Collection" value={heroFormData.primaryCta || ''} onChange={e => setHeroFormData({...heroFormData, primaryCta: e.target.value})} disabled={isHeroSubmitting} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="heroImage">Hero Image</Label>
                            <Input 
                                id="heroImage"
                                type="file" 
                                accept="image/*"
                                disabled={isHeroSubmitting}
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                        setHeroImageFile(file);
                                        setHeroImagePreview(URL.createObjectURL(file));
                                    }
                                }}
                            />
                            {heroImagePreview && (
                                <div className="mt-4 relative w-48 h-48">
                                    <Image
                                        src={heroImagePreview}
                                        alt="Image preview"
                                        fill
                                        className="rounded-lg object-cover"
                                    />
                                </div>
                            )}
                        </div>
                        <Button type="submit" disabled={isHeroSubmitting}>
                            {isHeroSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </form>
                )}
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="sustainability">
              <AccordionTrigger className="px-6 py-4 text-lg font-semibold">Homepage: Sustainability Section</AccordionTrigger>
              <AccordionContent className="px-6 pb-6 border-t pt-6">
                 {sustainLoading ? <SkeletonLoader /> : (
                     <form onSubmit={handleSustainSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="sustain_heading">Section Heading</Label>
                            <Input id="sustain_heading" name="heading" placeholder="Every stitch tells a story..." value={sustainFormData.heading || ''} onChange={e => setSustainFormData({...sustainFormData, heading: e.target.value})} disabled={isSustainSubmitting}/>
                        </div>
                        <div className="grid md:grid-cols-3 gap-6 pt-4">
                            <div className="space-y-4 p-4 border rounded-lg">
                                <h4 className="font-semibold">Feature 1 (Organic Fibers)</h4>
                                <div className="space-y-2">
                                    <Label htmlFor="feature1_title">Title</Label>
                                    <Input id="feature1_title" name="feature1_title" value={sustainFormData.feature1_title || ''} onChange={e => setSustainFormData({...sustainFormData, feature1_title: e.target.value})} disabled={isSustainSubmitting} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="feature1_description">Description</Label>
                                    <Textarea id="feature1_description" name="feature1_description" value={sustainFormData.feature1_description || ''} onChange={e => setSustainFormData({...sustainFormData, feature1_description: e.target.value})} disabled={isSustainSubmitting} />
                                </div>
                            </div>
                            <div className="space-y-4 p-4 border rounded-lg">
                                <h4 className="font-semibold">Feature 2 (Hand-Stitched)</h4>
                                <div className="space-y-2">
                                    <Label htmlFor="feature2_title">Title</Label>
                                    <Input id="feature2_title" name="feature2_title" value={sustainFormData.feature2_title || ''} onChange={e => setSustainFormData({...sustainFormData, feature2_title: e.target.value})} disabled={isSustainSubmitting} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="feature2_description">Description</Label>
                                    <Textarea id="feature2_description" name="feature2_description" value={sustainFormData.feature2_description || ''} onChange={e => setSustainFormData({...sustainFormData, feature2_description: e.target.value})} disabled={isSustainSubmitting} />
                                </div>
                            </div>
                            <div className="space-y-4 p-4 border rounded-lg">
                                <h4 className="font-semibold">Feature 3 (Eco Shipping)</h4>
                                <div className="space-y-2">
                                    <Label htmlFor="feature3_title">Title</Label>
                                    <Input id="feature3_title" name="feature3_title" value={sustainFormData.feature3_title || ''} onChange={e => setSustainFormData({...sustainFormData, feature3_title: e.target.value})} disabled={isSustainSubmitting} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="feature3_description">Description</Label>
                                    <Textarea id="feature3_description" name="feature3_description" value={sustainFormData.feature3_description || ''} onChange={e => setSustainFormData({...sustainFormData, feature3_description: e.target.value})} disabled={isSustainSubmitting} />
                                </div>
                            </div>
                        </div>
                         <Button type="submit" disabled={isSustainSubmitting}>
                            {isSustainSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </form>
                 )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="newsletter">
              <AccordionTrigger className="px-6 py-4 text-lg font-semibold">Homepage: Newsletter Section</AccordionTrigger>
              <AccordionContent className="px-6 pb-6 border-t pt-6">
                 {newsletterLoading ? <SkeletonLoader /> : (
                     <form onSubmit={handleNewsletterSubmit} className="space-y-6">
                        <div className="flex items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <Label htmlFor="show-newsletter" className="text-base">Show Newsletter Section</Label>
                                <p className="text-sm text-muted-foreground">
                                    Control the visibility of the newsletter signup form on your homepage.
                                </p>
                            </div>
                            <Switch
                                id="show-newsletter"
                                checked={newsletterFormData.showNewsletter}
                                onCheckedChange={(checked) => setNewsletterFormData({ ...newsletterFormData, showNewsletter: checked })}
                                disabled={isNewsletterSubmitting}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="newsletter_heading">Heading</Label>
                            <Input id="newsletter_heading" name="heading" placeholder="Join our cozy circle" value={newsletterFormData.heading || ''} onChange={e => setNewsletterFormData({...newsletterFormData, heading: e.target.value})} disabled={isNewsletterSubmitting} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="newsletter_subheading">Subheading</Label>
                            <Textarea id="newsletter_subheading" name="subheading" placeholder="Get 15% off your first order..." value={newsletterFormData.subheading || ''} onChange={e => setNewsletterFormData({...newsletterFormData, subheading: e.target.value})} disabled={isNewsletterSubmitting}/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="cta">Button Text</Label>
                            <Input id="cta" name="cta" placeholder="Sign Me Up" value={newsletterFormData.cta || ''} onChange={e => setNewsletterFormData({...newsletterFormData, cta: e.target.value})} disabled={isNewsletterSubmitting}/>
                        </div>
                         <Button type="submit" disabled={isNewsletterSubmitting}>
                            {isNewsletterSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </form>
                 )}
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="care-guide">
                <AccordionTrigger className="px-6 py-4 text-lg font-semibold">Care Guide Page</AccordionTrigger>
                <AccordionContent className="px-6 pb-6 border-t pt-6">
                    {careGuideLoading ? <SkeletonLoader /> : (
                        <form onSubmit={handleCareGuideSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="care_guide_title">Page Title</Label>
                                <Input id="care_guide_title" name="title" placeholder="How to Care for Your Items" value={careGuideFormData.title || ''} onChange={e => setCareGuideFormData({ ...careGuideFormData, title: e.target.value })} disabled={isCareGuideSubmitting} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="care_guide_content">Content</Label>
                                <Textarea id="care_guide_content" name="content" placeholder="Start by explaining the best way to wash handmade items..." value={careGuideFormData.content || ''} onChange={e => setCareGuideFormData({ ...careGuideFormData, content: e.target.value })} disabled={isCareGuideSubmitting} rows={10}/>
                            </div>
                            <Button type="submit" disabled={isCareGuideSubmitting}>
                                {isCareGuideSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Changes
                            </Button>
                        </form>
                    )}
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="footer" className="border-b-0">
                <AccordionTrigger className="px-6 py-4 text-lg font-semibold">Footer Content</AccordionTrigger>
                <AccordionContent className="px-6 pb-6 border-t pt-6">
                    {footerLoading ? <SkeletonLoader /> : (
                        <form onSubmit={handleFooterSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="footer_description">Short Description</Label>
                                <Textarea id="footer_description" name="description" placeholder="Bringing warmth and comfort..." value={footerFormData.description || ''} onChange={e => setFooterFormData({ ...footerFormData, description: e.target.value })} disabled={isFooterSubmitting} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="footer_address">Address</Label>
                                <Textarea id="footer_address" name="address" placeholder="123 Fiber Avenue..." value={footerFormData.address || ''} onChange={e => setFooterFormData({ ...footerFormData, address: e.target.value })} disabled={isFooterSubmitting} />
                                <p className="text-sm text-muted-foreground">Use {'<br/>'} for line breaks.</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="footer_email">Email</Label>
                                <Input id="footer_email" name="email" type="email" placeholder="hello@stitchedwarmth.com" value={footerFormData.email || ''} onChange={e => setFooterFormData({ ...footerFormData, email: e.target.value })} disabled={isFooterSubmitting} />
                            </div>
                            <h4 className="font-semibold pt-4">Social & Legal Links</h4>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="footer_facebook">Facebook URL</Label>
                                    <Input id="footer_facebook" name="facebookUrl" placeholder="https://facebook.com/..." value={footerFormData.facebookUrl || ''} onChange={e => setFooterFormData({ ...footerFormData, facebookUrl: e.target.value })} disabled={isFooterSubmitting} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="footer_instagram">Instagram URL</Label>
                                    <Input id="footer_instagram" name="instagramUrl" placeholder="https://instagram.com/..." value={footerFormData.instagramUrl || ''} onChange={e => setFooterFormData({ ...footerFormData, instagramUrl: e.target.value })} disabled={isFooterSubmitting} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="footer_threads">Threads URL</Label>
                                    <Input id="footer_threads" name="threadsUrl" placeholder="https://threads.net/..." value={footerFormData.threadsUrl || ''} onChange={e => setFooterFormData({ ...footerFormData, threadsUrl: e.target.value })} disabled={isFooterSubmitting} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="footer_twitter">Twitter (X) URL</Label>
                                    <Input id="footer_twitter" name="twitterUrl" placeholder="https://x.com/..." value={footerFormData.twitterUrl || ''} onChange={e => setFooterFormData({ ...footerFormData, twitterUrl: e.target.value })} disabled={isFooterSubmitting} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="footer_whatsapp">WhatsApp URL</Label>
                                    <Input id="footer_whatsapp" name="whatsappUrl" placeholder="https://wa.me/..." value={footerFormData.whatsappUrl || ''} onChange={e => setFooterFormData({ ...footerFormData, whatsappUrl: e.target.value })} disabled={isFooterSubmitting} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="footer_pinterest">Pinterest URL</Label>
                                    <Input id="footer_pinterest" name="pinterestUrl" placeholder="https://pinterest.com/..." value={footerFormData.pinterestUrl || ''} onChange={e => setFooterFormData({ ...footerFormData, pinterestUrl: e.target.value })} disabled={isFooterSubmitting} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="footer_privacy">Privacy Policy URL</Label>
                                    <Input id="footer_privacy" name="privacyPolicyUrl" placeholder="/privacy" value={footerFormData.privacyPolicyUrl || ''} onChange={e => setFooterFormData({ ...footerFormData, privacyPolicyUrl: e.target.value })} disabled={isFooterSubmitting} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="footer_terms">Terms of Service URL</Label>
                                    <Input id="footer_terms" name="termsOfServiceUrl" placeholder="/terms" value={footerFormData.termsOfServiceUrl || ''} onChange={e => setFooterFormData({ ...footerFormData, termsOfServiceUrl: e.target.value })} disabled={isFooterSubmitting} />
                                </div>
                            </div>
                            <Button type="submit" disabled={isFooterSubmitting}>
                                {isFooterSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Changes
                            </Button>
                        </form>
                    )}
                </AccordionContent>
            </AccordionItem>

          </Accordion>
        </CardContent>
      </Card>
    </div>
  )
}
