'use client'
import React, { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type AnimatedProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  y?: number;
  x?: number;
  as?: React.ElementType;
  scrollTrigger?: boolean;
};

export function Animated({ 
    children, 
    className, 
    delay = 0, 
    stagger = 0, 
    y = 20, 
    x = 0, 
    as: Component = 'div', 
    scrollTrigger = false 
}: AnimatedProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (el) {
        const targets = stagger > 0 ? el.children : el;
        gsap.fromTo(
            targets,
            { opacity: 0, y, x },
            {
                opacity: 1,
                y: 0,
                x: 0,
                delay,
                duration: 0.8,
                ease: 'power3.out',
                stagger,
                scrollTrigger: scrollTrigger ? {
                    trigger: el,
                    start: 'top 85%',
                    end: 'bottom top',
                    toggleActions: 'play none none none',
                } : undefined,
            }
        );
    }
  }, [delay, stagger, y, x, scrollTrigger]);

  return <Component ref={ref} className={className}>{children}</Component>;
}
