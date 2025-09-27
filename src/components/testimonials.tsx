
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const testimonialsData = [
  {
    id: "testimonial-1",
    name: "Yash Sharma",
    score: "Band 8.5",
    quote: "The AI feedback was a game-changer! It pinpointed my exact weaknesses in writing and helped me improve my score from 7.0 to 8.5.",
  },
  {
    id: "testimonial-2",
    name: "Raj Patel",
    score: "Band 8.0",
    quote: "I loved the mock tests. They were incredibly realistic and helped me manage my time effectively during the actual exam. Highly recommended!",
  },
  {
    id: "testimonial-3",
    name: "Meera Iyer",
    score: "Band 7.5",
    quote: "As a non-native speaker, the speaking practice sessions were invaluable. I gained so much confidence. Thank you, IELTSPro!",
  },
  {
    id: "testimonial-4",
    name: "Priya Singh",
    score: "Band 7.0",
    quote: "The detailed explanations for each question in the reading section were super helpful. I finally understood how to approach different question types.",
  },
    {
    id: "testimonial-5",
    name: "Ankit Gupta",
    score: "Band 8.0",
    quote: "I was struggling with the listening test, but the targeted exercises on this platform made a huge difference. The variety of accents was a great preparation.",
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="w-full py-12 md:py-24 lg:py-32 fade-in-on-scroll">
      <div className="container px-4 md:px-6">
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Student Success</div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">What Our Students Say</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              We're proud to have helped thousands of students achieve their IELTS goals. Here's what they have to say.
            </p>
          </div>
        </div>
        <div className="mt-12 flex justify-center">
          <Carousel
            opts={{
              align: "center",
              loop: true,
            }}
            className="w-full max-w-sm sm:max-w-xl md:max-w-3xl lg:max-w-5xl"
          >
            <CarouselContent>
              {testimonialsData.map((testimonial) => {
                const image = PlaceHolderImages.find(img => img.id === testimonial.id);
                return (
                  <CarouselItem key={testimonial.id} className="sm:basis-1/2 lg:basis-1/3">
                    <div className="p-1 h-full">
                      <Card className="flex flex-col justify-between h-full p-6">
                        <CardContent className="p-0">
                          <blockquote className="text-lg font-semibold leading-snug">
                            “{testimonial.quote}”
                          </blockquote>
                        </CardContent>
                        <footer className="mt-6 flex items-center gap-4">
                          <Avatar>
                            {image && (
                              <AvatarImage src={image.imageUrl} alt={testimonial.name} data-ai-hint={image.imageHint} />
                            )}
                            <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{testimonial.name}</p>
                            <p className="text-sm text-muted-foreground">{testimonial.score}</p>
                          </div>
                        </footer>
                      </Card>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </div>
    </section>
  );
}
