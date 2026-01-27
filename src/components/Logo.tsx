import Image from 'next/image';
import logo from '@/public/images/logo.png';

export function Logo() {
    return (
        <div className="flex items-center gap-3">
            <Image
                src={logo}
                alt="Stitched Warmth Logo"
                width={150}
                height={32}
            />
        </div>
    );
}
