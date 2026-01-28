'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Share2, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePathname } from 'next/navigation';

type ShareButtonProps = {
  productName: string;
};

export function ShareButton({ productName }: ShareButtonProps) {
  const { toast } = useToast();
  const pathname = usePathname();
  const [isCopied, setIsCopied] = useState(false);

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}${pathname}` : '';
  const shareTitle = `Check out ${productName} on croche.lights!`;
  const shareText = `I found this amazing product: ${productName}. Take a look!`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      try {
        await navigator.clipboard.writeText(shareUrl);
        setIsCopied(true);
        toast({ title: 'Link Copied!', description: 'Product link copied to your clipboard.' });
        setTimeout(() => setIsCopied(false), 2000);
      } catch (error) {
        console.error('Failed to copy:', error);
        toast({
          variant: 'destructive',
          title: 'Copy Failed',
          description: 'Could not copy the link.',
        });
      }
    }
  };

  return (
    <Button variant="outline" onClick={handleShare} className="w-full sm:w-auto">
      {isCopied ? (
        <>
          <Copy className="mr-2 h-5 w-5" />
          Copied
        </>
      ) : (
        <>
          <Share2 className="mr-2 h-5 w-5" />
          Share
        </>
      )}
    </Button>
  );
}
