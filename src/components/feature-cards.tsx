
import Link from 'next/link';
import { BrainCircuit, FileText, Mic } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: <Mic className="h-8 w-8 text-primary" />,
    title: "Speaking Practice",
    description: "Engage in real-time speaking exercises and get instant feedback to improve your fluency and pronunciation.",
    href: "/speaking-practice",
  },
  {
    icon: <FileText className="h-8 w-8 text-primary" />,
    title: "Mock Tests",
    description: "Simulate the official IELTS test environment with our full-length mock tests for all four modules.",
    href: "/mock-tests",
  },
  {
    icon: <BrainCircuit className="h-8 w-8 text-primary" />,
    title: "AI Band Score",
    description: "Leverage our cutting-edge AI to predict your band score and identify key areas for improvement.",
    href: "/#predict",
  },
];

export function FeatureCards() {
  return (
    <section id="features" className="w-full py-12 md:py-24 lg:py-32 fade-in-on-scroll">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Key Features</div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Everything You Need to Succeed</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              Our platform is packed with features designed to help you achieve your desired IELTS score with confidence.
            </p>
          </div>
        </div>
        <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:max-w-none mt-12">
          {features.map((feature, index) => (
            <Link href={feature.href} key={index} className="block transform transition-transform duration-300 hover:scale-105 hover:shadow-xl rounded-lg">
                <Card className="h-full">
                  <CardHeader className="flex flex-row items-center gap-4">
                    {feature.icon}
                    <CardTitle className="font-headline">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
