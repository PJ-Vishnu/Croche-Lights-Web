'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Search, ShoppingCart, User } from 'lucide-react';
import { Logo } from '../Logo';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog";
import { Input } from '../ui/input';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const navLinks = [
  { name: 'Shop All', href: '/products' },
  { name: 'New Arrivals', href: '#' },
  { name: 'Care Guide', href: '#' },
  { name: 'About', href: '#' },
];

export function Header() {
    const [searchOpen, setSearchOpen] = useState(false);
    const router = useRouter();
  
    const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const query = formData.get('search') as string;
      if (query) {
        router.push(`/products?search=${encodeURIComponent(query)}`);
      } else {
        router.push('/products');
      }
      setSearchOpen(false);
    }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container h-20 flex items-center justify-between mx-auto px-4">
        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <div className="p-6">
                <Link href="/" className="mb-8 block">
                  <Logo />
                </Link>
                <nav className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      className="text-lg font-medium transition-colors hover:text-primary"
                    >
                      {link.name}
                    </Link>
                  ))}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="hidden lg:flex">
           <Link href="/">
              <Logo />
            </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="transition-colors hover:text-primary"
            >
              {link.name}
            </Link>
          ))}
        </nav>
        
        <div className="flex items-center gap-2">
            <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
                <DialogTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Search className="h-5 w-5" />
                        <span className="sr-only">Search</span>
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                    <DialogTitle>Search Products</DialogTitle>
                    <DialogDescription>
                        Find the perfect handcrafted item.
                    </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSearch} className="flex gap-2">
                        <Input type="search" name="search" placeholder="e.g. Cozy Bear..." />
                        <Button type="submit" size="icon">
                            <Search className="h-5 w-5" />
                            <span className="sr-only">Search</span>
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
            <Button variant="ghost" size="icon">
                <ShoppingCart className="h-5 w-5" />
                <span className="sr-only">Shopping Cart</span>
            </Button>
             <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
                <span className="sr-only">Account</span>
            </Button>
        </div>
      </div>
    </header>
  );
}
