
"use client";

import React from 'react';
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { AnimatedButton } from './animated-button';

export function HeroSection() {
  const heroImage = PlaceHolderImages.find(img => img.id === "hero-image");

  return (
    <section className="container relative mx-auto px-4 py-12 md:py-24 overflow-hidden fade-in-on-scroll">
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl font-headline">
            Ace Your IELTS with AI Precision
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground md:text-xl">
            Unlock your potential with personalized feedback, mock tests, and our revolutionary AI band score predictor.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <AnimatedButton 
              href="/#features"
              variant="primary"
            >
              Explore Features
            </AnimatedButton>
            <AnimatedButton 
              href="/#predict"
              variant="secondary"
            >
              Try AI Predictor
            </AnimatedButton>
          </div>
        </div>
        <div className="flex items-center justify-center">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              width={600}
              height={400}
              className="rounded-xl shadow-2xl object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
        </div>
      </div>
    </section>
  );
}
