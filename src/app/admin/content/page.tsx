'use client'

import React, { useState, useEffect } from 'react'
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
import { useToast } from '@/hooks/use-toast'
import { useDoc, useFirestore } from '@/firebase'
import { Loader2 } from 'lucide-react'
import { doc, setDoc } from 'firebase/firestore'
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import type {
  HomePageHero,
  HomePageSustainability,
  HomePageNewsletter,
} from '@/lib/types'
import { Textarea } from '@/components/ui/textarea'
import { Skeleton } from '@/components/ui/skeleton'

// A small form component to avoid repetition
function ContentForm<T>({
  docPath,
  initialData,
  loading,
  children,
  formTitle,
}: {
  docPath: string
  initialData: T | null
  loading: boolean
  children: React.ReactNode
  formTitle: string
}) {
  const { toast } = useToast()
  const db = useFirestore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<T | Partial<T>>(initialData || {})

  useEffect(() => {
    if (initialData) {
      setFormData(initialData)
    }
  }, [initialData])

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prevData => ({ ...prevData, [name]: value }));
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    
    // Use the component's state as the source of truth
    const dataToSave: Partial<T> = { ...formData };
    
    // The `id` field is added by our `useDoc` hook for client-side use.
    // We should not write it back to the Firestore document itself.
    if ('id' in dataToSave) {
        delete (dataToSave as any).id;
    }

    const contentRef = doc(db, docPath)
    
    console.log(`[${formTitle}] Saving data to ${docPath}:`, dataToSave);

    setDoc(contentRef, dataToSave, { merge: true })
      .then(() => {
        toast({
          title: `${formTitle} Content Saved`,
          description: 'Your homepage has been updated.',
        })
      })
      .catch((error) => {
        errorEmitter.emit(
          'permission-error',
          new FirestorePermissionError(
            {
              path: contentRef.path,
              operation: 'update',
              requestResourceData: dataToSave,
            },
            error
          )
        )
      })
      .finally(() => {
        setIsSubmitting(false)
      })
  }
  
  // This recursive function will find all Input and Textarea components and inject props
  const cloneFormElements = (children: React.ReactNode): React.ReactNode => {
    return React.Children.map(children, (child) => {
      if (!React.isValidElement(child)) {
        return child;
      }

      // If child is Input/Textarea, clone with props
      if (child.type === Input || child.type === Textarea) {
        return React.cloneElement(child as React.ReactElement<any>, {
          ...child.props,
          value: (formData as any)[child.props.name] || '',
          onChange: handleInputChange,
          disabled: isSubmitting,
        });
      }

      // If child has children, recurse
      if (child.props.children) {
        return React.cloneElement(child, {
          ...child.props,
          children: cloneFormElements(child.props.children),
        });
      }

      return child;
    });
  };


  if (loading) {
      return (
          <div className="space-y-4">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-10 w-32" />
          </div>
      )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {cloneFormElements(children)}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save Changes
      </Button>
    </form>
  )
}

export default function AdminContentPage() {
  const { data: heroData, loading: heroLoading } =
    useDoc<HomePageHero>('content/homepage_hero')
  const { data: sustainData, loading: sustainLoading } =
    useDoc<HomePageSustainability>('content/homepage_sustainability')
  const { data: newsletterData, loading: newsletterLoading } =
    useDoc<HomePageNewsletter>('content/homepage_newsletter')

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Homepage Content</h1>
        <p className="text-muted-foreground">
          Update the text and content for your homepage sections.
        </p>
      </div>
      <Card>
        <CardContent className="p-0">
          <Accordion type="single" collapsible className="w-full" defaultValue="hero">
            <AccordionItem value="hero">
              <AccordionTrigger className="px-6 py-4 text-lg font-semibold">Hero Section</AccordionTrigger>
              <AccordionContent className="px-6 pb-6 border-t pt-6">
                <ContentForm docPath="content/homepage_hero" initialData={heroData} loading={heroLoading} formTitle="Hero">
                  <div className="space-y-2">
                    <Label htmlFor="badge">Badge Text</Label>
                    <Input id="badge" name="badge" placeholder="Handmade with Love" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="heading">Main Heading</Label>
                    <Input id="heading" name="heading" placeholder="Handcrafted {{Warmth}} for Your Home" />
                    <p className="text-sm text-muted-foreground">Use {'{{text}}'} to highlight a word.</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subheading">Subheading</Label>
                    <Textarea id="subheading" name="subheading" placeholder="Discover our curated collection..."/>
                  </div>
                   <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="primaryCta">Primary Button Text</Label>
                            <Input id="primaryCta" name="primaryCta" placeholder="Shop the Collection" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="secondaryCta">Secondary Button Text</Label>
                            <Input id="secondaryCta" name="secondaryCta" placeholder="View Lookbook" />
                        </div>
                   </div>
                </ContentForm>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="sustainability">
              <AccordionTrigger className="px-6 py-4 text-lg font-semibold">Sustainability Section</AccordionTrigger>
              <AccordionContent className="px-6 pb-6 border-t pt-6">
                 <ContentForm docPath="content/homepage_sustainability" initialData={sustainData} loading={sustainLoading} formTitle="Sustainability">
                  <div className="space-y-2">
                    <Label htmlFor="heading">Section Heading</Label>
                    <Input id="heading" name="heading" placeholder="Every stitch tells a story..." />
                  </div>
                  <div className="grid md:grid-cols-3 gap-6 pt-4">
                      <div className="space-y-4 p-4 border rounded-lg">
                          <h4 className="font-semibold">Feature 1 (Organic Fibers)</h4>
                           <div className="space-y-2">
                                <Label htmlFor="feature1_title">Title</Label>
                                <Input id="feature1_title" name="feature1_title" />
                           </div>
                           <div className="space-y-2">
                                <Label htmlFor="feature1_description">Description</Label>
                                <Textarea id="feature1_description" name="feature1_description" />
                           </div>
                      </div>
                       <div className="space-y-4 p-4 border rounded-lg">
                          <h4 className="font-semibold">Feature 2 (Hand-Stitched)</h4>
                           <div className="space-y-2">
                                <Label htmlFor="feature2_title">Title</Label>
                                <Input id="feature2_title" name="feature2_title" />
                           </div>
                           <div className="space-y-2">
                                <Label htmlFor="feature2_description">Description</Label>
                                <Textarea id="feature2_description" name="feature2_description" />
                           </div>
                      </div>
                       <div className="space-y-4 p-4 border rounded-lg">
                          <h4 className="font-semibold">Feature 3 (Eco Shipping)</h4>
                           <div className="space-y-2">
                                <Label htmlFor="feature3_title">Title</Label>
                                <Input id="feature3_title" name="feature3_title" />
                           </div>
                           <div className="space-y-2">
                                <Label htmlFor="feature3_description">Description</Label>
                                <Textarea id="feature3_description" name="feature3_description" />
                           </div>
                      </div>
                  </div>
                 </ContentForm>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="newsletter" className="border-b-0">
              <AccordionTrigger className="px-6 py-4 text-lg font-semibold">Newsletter Section</AccordionTrigger>
              <AccordionContent className="px-6 pb-6 border-t pt-6">
                 <ContentForm docPath="content/homepage_newsletter" initialData={newsletterData} loading={newsletterLoading} formTitle="Newsletter">
                    <div className="space-y-2">
                        <Label htmlFor="heading">Heading</Label>
                        <Input id="heading" name="heading" placeholder="Join our cozy circle" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="subheading">Subheading</Label>
                        <Textarea id="subheading" name="subheading" placeholder="Get 15% off your first order..." />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="cta">Button Text</Label>
                        <Input id="cta" name="cta" placeholder="Sign Me Up" />
                    </div>
                 </ContentForm>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </div>
  )
}
