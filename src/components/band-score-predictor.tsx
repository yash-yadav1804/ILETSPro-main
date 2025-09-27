
"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { aiScorePrediction, AIScorePredictionOutput } from "@/ai/flows/ai-score-prediction";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, Wand2 } from "lucide-react";

const formSchema = z.object({
  writtenEssay: z.string().optional(),
  spokenEnglishRecording: z
    .any()
    .optional()
    .refine((files) => !files || files.length === 0 || files?.[0]?.size <= 5000000, `Max file size is 5MB.`)
    .refine(
      (files) => !files || files.length === 0 || ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4", "audio/webm"].includes(files?.[0]?.type),
      ".mp3, .wav, .ogg, .mp4, and .webm files are accepted."
    ),
  documentToAnalyze: z
    .any()
    .optional()
    .refine((files) => !files || files.length === 0 || files?.[0]?.size <= 5000000, `Max file size is 5MB.`)
    .refine(
      (files) => !files || files.length === 0 || ["application/pdf"].includes(files?.[0]?.type),
      "Only .pdf files are accepted."
    ),
}).refine((data) => (data.writtenEssay && data.writtenEssay.length > 0) || (data.spokenEnglishRecording && data.spokenEnglishRecording.length > 0) || (data.documentToAnalyze && data.documentToAnalyze.length > 0), {
  message: "Either an essay, a spoken recording, or a document must be provided.",
  path: ["writtenEssay"],
});


const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

export function BandScorePredictor() {
  const [prediction, setPrediction] = React.useState<AIScorePredictionOutput | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      writtenEssay: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setPrediction(null);
    try {
      const audioFile = values.spokenEnglishRecording?.[0];
      const spokenEnglishRecordingDataUri = audioFile ? await fileToDataUri(audioFile) : undefined;

      const docFile = values.documentToAnalyze?.[0];
      const documentToAnalyzeDataUri = docFile ? await fileToDataUri(docFile) : undefined;
      
      const result = await aiScorePrediction({
        writtenEssay: values.writtenEssay,
        spokenEnglishRecordingDataUri,
        documentToAnalyzeDataUri,
      });
      setPrediction(result);
    } catch (error: any) {
      console.error("Prediction error:", error);
      const errorMessage = error.message || "An unexpected error occurred.";
      if (errorMessage.includes("503 Service Unavailable")) {
        toast({
          variant: "destructive",
          title: "Service Temporarily Unavailable",
          description: "The AI prediction service is currently down. Please try again later.",
        });
      } else {
         toast({
          variant: "destructive",
          title: "Prediction Failed",
          description: errorMessage,
        });
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section id="predict" className="w-full py-12 md:py-24 lg:py-32 bg-secondary fade-in-on-scroll">
      <div className="container px-4 md:px-6">
        <div className="mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col justify-center space-y-4">
            <div className="space-y-2 text-center">
              <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">AI-Powered Analysis</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Predict Your IELTS Band Score</h2>
              <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed mx-auto">
                Upload your written essay and a spoken English recording to get an instant AI-powered band score prediction and personalized feedback.
              </p>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Submit Your Work</CardTitle>
                <CardDescription>Fill out the form below to get your prediction. Provide either a recording or a document.</CardDescription>
              </CardHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="writtenEssay"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Written Essay</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Paste your IELTS essay here..."
                              className="resize-y min-h-[150px]"
                              {...field}
                              disabled={isLoading}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="spokenEnglishRecording"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Spoken English Recording (Optional)</FormLabel>
                          <FormControl>
                            <Input 
                              type="file" 
                              accept="audio/*" 
                              disabled={isLoading}
                              onChange={(e) => field.onChange(e.target.files)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="documentToAnalyze"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Document to Analyze (Optional)</FormLabel>
                          <FormControl>
                            <Input 
                              type="file" 
                              accept="application/pdf" 
                              disabled={isLoading}
                              onChange={(e) => field.onChange(e.target.files)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" disabled={isLoading} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Wand2 className="mr-2 h-4 w-4" />
                          Get My Score
                        </>
                      )}
                    </Button>
                  </CardFooter>
                </form>
              </Form>
            </Card>
          </div>

          <div className="flex items-center justify-center">
            {isLoading ? (
              <Card className="w-full max-w-md p-8 text-center">
                 <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
                 <p className="mt-4 text-lg font-semibold">Our AI is working its magic...</p>
                 <p className="text-muted-foreground">This may take a moment.</p>
              </Card>
            ) : prediction ? (
              <Card className="w-full max-w-md animate-in fade-in-50 duration-500">
                <CardHeader className="items-center text-center">
                   <Sparkles className="h-8 w-8 text-accent" />
                  <CardTitle className="text-2xl">Your Predicted Score</CardTitle>
                  <CardDescription>Based on our AI analysis.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="text-center">
                        <p className="text-7xl font-bold text-primary">{prediction.predictedBandScore.toFixed(1)}</p>
                        <p className="font-medium text-muted-foreground">Overall Band Score</p>
                    </div>
                    <div className="space-y-2">
                        <h4 className="font-semibold">Personalized Feedback:</h4>
                        <p className="text-sm text-muted-foreground bg-secondary p-4 rounded-md border">{prediction.feedback}</p>
                    </div>
                </CardContent>
                 <CardFooter>
                    <p className="text-xs text-muted-foreground text-center w-full">This is an estimate. Scores may vary in the official test.</p>
                </CardFooter>
              </Card>
            ) : (
                <Card className="w-full max-w-md p-8 text-center bg-secondary border-dashed">
                    <Wand2 className="mx-auto h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-lg font-semibold text-muted-foreground">Your results will appear here</p>
                    <p className="text-sm text-muted-foreground">Submit your essay and recording to see your predicted score.</p>
                </Card>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
