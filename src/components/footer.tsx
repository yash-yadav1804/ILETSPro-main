
import Link from 'next/link';
import { Youtube, Linkedin, Twitter, Instagram, Facebook } from 'lucide-react';
import { IeltsProLogo } from './logo';
import { Input } from './ui/input';
import { Button } from './ui/button';

export function Footer() {
  const quickLinks = [
    { href: '/#features', label: 'Features' },
    { href: '/speaking-practice', label: 'Speaking Practice' },
    { href: '/mock-tests', label: 'Mock Tests' },
    { href: '/#predict', label: 'AI Predictor' },
    { href: '/#testimonials', label: 'Testimonials' },
  ];

  const resources = [
    { href: '#', label: 'Blog' },
    { href: '#', label: 'FAQ' },
    { href: '/#contact', label: 'Contact Us' },
  ];
  
  const legal = [
      { href: '#', label: 'Terms of Service' },
      { href: '#', label: 'Privacy Policy' },
  ];

  return (
    <footer id="contact" className="bg-secondary text-secondary-foreground py-16">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Newsletter Section */}
            <div className="lg:col-span-5">
                <p className="text-sm text-muted-foreground">To always be informed</p>
                <h2 className="text-4xl font-bold mt-2 mb-6 font-headline">Sign up for our newsletter.</h2>
                <div className="flex flex-col sm:flex-row gap-2">
                    <Input 
                        type="email" 
                        placeholder="Enter your email" 
                        className="bg-background border-border text-foreground placeholder:text-muted-foreground max-w-sm"
                    />
                    <Button className="bg-accent hover:bg-accent/90 text-accent-foreground">
                        Subscribe
                    </Button>
                </div>
            </div>

            {/* Links Section */}
            <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-8">
                <div>
                    <h3 className="font-bold text-lg mb-4">Quick Links</h3>
                    <ul className="space-y-3">
                        {quickLinks.map(link => (
                            <li key={`${link.href}-${link.label}`}>
                                <Link href={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
                 <div>
                    <h3 className="font-bold text-lg mb-4">Resources</h3>
                    <ul className="space-y-3">
                        {resources.map(link => (
                            <li key={`${link.href}-${link.label}`}>
                                <Link href={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
                 <div>
                    <h3 className="font-bold text-lg mb-4">Legal</h3>
                    <ul className="space-y-3">
                        {legal.map(link => (
                            <li key={`${link.href}-${link.label}`}>
                                <Link href={link.href} className="text-muted-foreground hover:text-primary transition-colors">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>

        <div className="mt-16 border-t border-border pt-8 flex flex-col sm:flex-row justify-between items-center text-center sm:text-left">
            <div className="mb-4 sm:mb-0">
                <IeltsProLogo />
            </div>
            <div className="flex gap-4 mb-4 sm:mb-0">
                <a href="#" aria-label="Facebook" className="text-muted-foreground hover:text-primary transition-colors">
                    <Facebook className="h-5 w-5" />
                </a>
                <a href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary transition-colors">
                    <Instagram className="h-5 w-5" />
                </a>
                <a href="#" aria-label="Twitter" className="text-muted-foreground hover:text-primary transition-colors">
                    <Twitter className="h-5 w-5" />
                </a>
                <a href="#" aria-label="LinkedIn" className="text-muted-foreground hover:text-primary transition-colors">
                    <Linkedin className="h-5 w-5" />
                </a>
            </div>
            <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} IELTSPro. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
