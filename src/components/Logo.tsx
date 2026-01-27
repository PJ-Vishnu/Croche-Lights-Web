import Image from 'next/image';
import logo from '@/public/images/logo.png';

export function Logo() {
    return (
        <div className="flex items-center gap-3">
            <Image
                src={logo}
                alt="Stitched Warmth Logo"
                width={32}
                height={32}
            />
            <span className="font-headline text-2xl font-bold tracking-tight text-foreground -translate-y-0.5">
                Stitched Warmth
            </span>
        </div>
    );
}
