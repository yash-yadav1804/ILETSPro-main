
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function CtaSection() {
  return (
    <section className="w-full py-12 md:py-24 lg:py-32 bg-background fade-in-on-scroll">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center bg-secondary p-8 rounded-xl shadow-lg">
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl text-secondary-foreground">
            Ready to Ace Your IELTS?
          </h2>
          <p className="max-w-[600px] text-secondary-foreground/80 md:text-xl">
            Take a full mock test now and get a comprehensive analysis of your skills.
          </p>
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link href="/mock-tests">Start a Mock Test</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
