'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import { Logo } from '../Logo';
import { Input } from '../ui/input';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'Shop All', href: '/products' },
  { name: 'New Arrivals', href: '#' },
  { name: 'Care Guide', href: '/care-guide' },
  { name: 'About', href: '#footer' },
];

export function Header() {
    const [searchOpen, setSearchOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const router = useRouter();
    const { user } = useUser();
  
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

    const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="relative sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container h-20 flex items-center justify-between mx-auto px-4">
        <div className="lg:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <div className="p-6">
                <Link href="/" className="mb-8 block" onClick={closeMobileMenu}>
                  <Logo />
                </Link>
                <nav className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      className="text-lg font-medium transition-colors hover:text-primary"
                      onClick={closeMobileMenu}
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
            <Button variant="ghost" size="icon" onClick={() => setSearchOpen(!searchOpen)}>
                <Search className="h-5 w-5" />
                <span className="sr-only">Search</span>
            </Button>
            <Button variant="ghost" size="icon">
                <ShoppingCart className="h-5 w-5" />
                <span className="sr-only">Shopping Cart</span>
            </Button>
             <Button variant="ghost" size="icon" asChild>
                <Link href={user ? "/admin" : "/admin/login"}>
                    <User className="h-5 w-5" />
                    <span className="sr-only">Account</span>
                </Link>
            </Button>
        </div>
      </div>
      
      {searchOpen && (
        <div className="absolute top-full left-0 w-full bg-background border-b shadow-lg animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="container mx-auto px-4 py-4">
                <form onSubmit={handleSearch} className="flex gap-2">
                    <Input autoFocus type="search" name="search" placeholder="e.g. Cozy Bear..." />
                    <Button type="submit">Search</Button>
                    <Button variant="ghost" size="icon" onClick={() => setSearchOpen(false)}>
                        <X className="h-5 w-5" />
                        <span className="sr-only">Close search</span>
                    </Button>
                </form>
            </div>
        </div>
      )}
    </header>
  );
}
