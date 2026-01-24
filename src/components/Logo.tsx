export function Logo() {
    return (
        <div className="flex items-center gap-3">
            <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-primary"
            >
                <path
                    d="M16 28C22.6274 28 28 22.6274 28 16C28 9.37258 22.6274 4 16 4C9.37258 4 4 9.37258 4 16C4 22.6274 9.37258 28 16 28Z"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <path
                    d="M19.1721 12.828C17.6083 11.2641 15.429 10.4375 13.1654 10.6125C10.9019 10.7875 8.84027 11.9472 7.50293 13.7845M12.8279 19.172C14.3917 20.7359 16.571 21.5625 18.8346 21.3875C21.0981 21.2125 23.1597 20.0528 24.4971 18.2155"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
            <span className="font-headline text-2xl font-bold tracking-tight text-foreground -translate-y-0.5">
                Stitched Warmth
            </span>
        </div>
    );
}
