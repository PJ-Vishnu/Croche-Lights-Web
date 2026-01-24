'use client';

import { Button } from './ui/button';
import { MessageCircle } from 'lucide-react';

type WhatsAppButtonProps = {
  productName: string;
  price: string;
};

export function WhatsAppButton({ productName, price }: WhatsAppButtonProps) {
  const whatsAppNumber = '11234567890'; // Replace with your WhatsApp Business number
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
