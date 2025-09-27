
"use client";

import React from 'react';
import { cn } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

type AnimatedButtonProps = React.ComponentProps<typeof Link> & {
  children: React.ReactNode;
  variant: 'primary' | 'secondary';
};

export const AnimatedButton = React.forwardRef<HTMLAnchorElement, AnimatedButtonProps>(
  ({ children, variant, href, className, onClick, ...props }, ref) => {
    
    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (onClick) {
            onClick(e);
        }
        if (href.toString().startsWith('#')) {
            e.preventDefault();
            const targetId = href.toString().substring(1);
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }

    return (
      <Link
        href={href}
        ref={ref}
        onClick={handleClick}
        className={cn(
          'group',
          'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
          'h-11 rounded-md px-8', // size="lg"
          variant === 'primary' && 'bg-primary hover:bg-primary/90 text-primary-foreground',
          variant === 'secondary' && 'bg-accent hover:bg-accent/90 text-accent-foreground',
          className
        )}
        {...props}
      >
        {children}
        <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
      </Link>
    );
  }
);

AnimatedButton.displayName = 'AnimatedButton';
