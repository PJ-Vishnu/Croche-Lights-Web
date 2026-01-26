'use client';
import Link from 'next/link';
import { Logo } from '../Logo';
import { useDoc } from '@/firebase';
import type { FooterContent } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const socialIconMap = {
  Facebook: <FacebookIcon />,
  Instagram: <InstagramIcon />,
  Threads: <ThreadsIcon />,
  Twitter: <TwitterIcon />,
  WhatsApp: <WhatsAppIcon />,
  Pinterest: <PinterestIcon />,
};

export function Footer() {
  const { data: footerContent, loading } = useDoc<FooterContent>('content/footer');

  const socialLinks = [
    { name: 'Facebook', href: footerContent?.facebookUrl || '#' },
    { name: 'Instagram', href: footerContent?.instagramUrl || '#' },
    { name: 'Threads', href: footerContent?.threadsUrl || '#' },
    { name: 'Twitter', href: footerContent?.twitterUrl || '#' },
    { name: 'WhatsApp', href: footerContent?.whatsappUrl || '#' },
    { name: 'Pinterest', href: footerContent?.pinterestUrl || '#' },
  ];

  return (
    <footer id="footer" className="bg-card border-t mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link href="/" className="mb-4 inline-block">
              <Logo />
            </Link>
             {loading ? (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                </div>
            ) : (
                <p className="text-muted-foreground text-sm max-w-xs">
                  {footerContent?.description || 'Bringing warmth and comfort to your home with handcrafted, sustainable crochet goods. Each stitch is made with love.'}
                </p>
            )}
            <div className="flex space-x-4 mt-6">
              {socialLinks.filter(social => social.href && social.href !== '#').map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {socialIconMap[social.name as keyof typeof socialIconMap]}
                  <span className="sr-only">{social.name}</span>
                </a>
              ))}
            </div>
          </div>
          <div className="md:col-span-3 flex justify-start md:justify-end">
            <div>
              <h3 className="font-semibold text-foreground mb-4">Visit our Studio</h3>
              {loading ? (
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
              ) : (
                <div className="text-sm text-muted-foreground space-y-3">
                    <p dangerouslySetInnerHTML={{ __html: footerContent?.address?.replace(/<br\s*\/?>/gi, '<br/>') || '123 Fiber Avenue<br/>Chatham, Ontario N7L2V3' }} />
                    <p>{footerContent?.email || 'hello@stitchedwarmth.com'}</p>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="mt-12 border-t pt-6 flex flex-col sm:flex-row justify-between items-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Stitched Warmth. All Rights Reserved.</p>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <Link href={footerContent?.privacyPolicyUrl || '#'} className="hover:text-primary">Privacy Policy</Link>
            <Link href={footerContent?.termsOfServiceUrl || '#'} className="hover:text-primary">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}


function InstagramIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>
  )
}
function PinterestIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.31,23.13c-3.23.19-5.76-1.33-7.4-4.24A8.49,8.49,0,0,1,6.5,9.45C6.67,8,7.34,6.5,8.5,5.25a5.1,5.1,0,0,1,4.42-2.19,5,5,0,0,1,5.08,4.62c.07,1.25-.42,2.44-1.2,3.58a12.65,12.65,0,0,0,-1,1.52c-.32.49-.6,1-.83,1.57s-.33.95-.33,1.38a1.26,1.26,0,0,0,1.29,1.29,4.2,4.2,0,0,0,4-4.52c.23-2.31-1-4.83-3.23-6S12,1.25,9.59,3.31A7.6,7.6,0,0,0,5,9.75c0,1.31.25,2.62,1,3.82a1,1,0,0,0,1.34.25c.37-.25,1-1.12.3-2-.52-.64-.81-1.46-.77-2.35.12-2.25,1.72-4.27,3.9-4.59s4.51.81,4.83,3-.5,4.38-2.61,4.83a2.33,2.33,0,0,1-2.5-2.28c0-.75.19-1.5.5-2.25s1-1.62,1.38-2.25c.12-.2.25-.41.38-.62.88-1.33,1.5-2.81,1.34-4.38S13.43,2,11.5,2,7.38,4,7.38,7.59c0,1.42.5,2.81,1.38,4a2,2,0,0,1,.12.87c0,.88-.5,1.75-1.25,2.13a11.13,11.13,0,0,0-2,7,12,12,0,0,0,4.25,4.5C12.31,23.13,12.31,23.13,12.31,23.13Z"></path></svg>
  )
}
function FacebookIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
  )
}
function ThreadsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94"></path></svg>
  )
}
function TwitterIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
  )
}
function WhatsAppIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
  )
}
