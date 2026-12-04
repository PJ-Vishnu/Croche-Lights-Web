'use client';

import { Button } from './ui/button';
import { MessageCircle, Loader2 } from 'lucide-react';
import { useSettings } from '@/hooks/use-settings';

type WhatsAppButtonProps = {
  productName: string;
  price: string;
};

export function WhatsAppButton({ productName, price }: WhatsAppButtonProps) {
  const { settings, loading } = useSettings();
  
  if (loading) {
    return (
        <Button size="lg" className="w-full sm:w-auto" disabled>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading...
        </Button>
    )
  }

  const whatsAppNumber = settings?.whatsappNumber || '';
  const message = encodeURIComponent(
    `Hi! I'm interested in the ${productName} for ${price}.`
  );
  const url = `https://wa.me/${whatsAppNumber}?text=${message}`;

  return (
    <Button asChild size="lg" className="w-full sm:w-auto">
      <a href={url} target="_blank" rel="noopener noreferrer">
        <MessageCircle className="mr-2 h-5 w-5" />
        Buy on WhatsApp
      </a>
    </Button>
  );
}
