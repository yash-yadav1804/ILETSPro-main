
'use client';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Loader2, FileText, Mic, Headphones, BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { aiScorePrediction } from '@/ai/flows/ai-score-prediction';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';


const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

const ReadingSection = ({ setReadingAnswers, isLoading }: { setReadingAnswers: (answers: string) => void, isLoading: boolean }) => {
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const form = e.target.form;
        if (form) {
            const answer1 = (form.elements.namedItem('reading-q1') as HTMLInputElement)?.value || '';
            const answer2 = (form.elements.namedItem('reading-q2') as HTMLInputElement)?.value || '';
            setReadingAnswers(`Question 1: ${answer1}, Question 2: ${answer2}`);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Reading Test</CardTitle>
                <CardDescription>Read the passage and answer the questions.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <h3 className="font-semibold">The History of Coffee</h3>
                <div className="max-h-60 overflow-y-auto border p-4 rounded-md">
                    <p>
                        The history of coffee dates back to the 15th century, and possibly earlier with a number of reports and legends surrounding its first use. The native (undomesticated) origin of coffee is thought to have been Ethiopia. The earliest substantiated evidence of either coffee drinking or knowledge of the coffee tree is from the early 15th century, in the Sufi monasteries of Yemen, spreading soon to Mecca and Cairo. By the 16th century, it had reached the rest of the Middle East, South India (Karnataka), Persia, Turkey, the Horn of Africa, and northern Africa. Coffee then spread to the Balkans, Italy, and to the rest of Europe, as well as Southeast Asia and then to America.
                    </p>
                    <p className="mt-2">
                        The word "coffee" entered the English language in 1582 via the Dutch koffie, borrowed from the Ottoman Turkish kahve, in turn borrowed from the Arabic qahwah. The origin of the Arabic term is debated. One possible origin is the Kaffa Kingdom in Ethiopia, where the coffee plant may have originated.
                    </p>
                </div>
                <div className="space-y-2">
                    <label htmlFor="reading-q1">1. Where is the origin of coffee thought to be?</label>
                    <Input id="reading-q1" name="reading-q1" placeholder="Your answer" onChange={handleInputChange} disabled={isLoading} />
                </div>
                <div className="space-y-2">
                    <label htmlFor="reading-q2">2. In which century did coffee reach the rest of the Middle East?</label>
                    <Input id="reading-q2" name="reading-q2" placeholder="Your answer" onChange={handleInputChange} disabled={isLoading} />
                </div>
            </CardContent>
        </Card>
    );
};

const ListeningSection = ({ setListeningAnswers, isLoading }: { setListeningAnswers: (answers: string) => void, isLoading: boolean }) => {
     const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const form = e.target.form;
         if (form) {
            const answer1 = (form.elements.namedItem('listening-q1') as HTMLInputElement)?.value || '';
            const answer2 = (form.elements.namedItem('listening-q2') as HTMLInputElement)?.value || '';
            setListeningAnswers(`Question 1: ${answer1}, Question 2: ${answer2}`);
        }
    };
    
    return (
     <Card>
        <CardHeader>
            <CardTitle>Listening Test</CardTitle>
            <CardDescription>Listen to the audio and answer the questions.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
             <div className="flex items-center gap-4">
                 <audio controls src="/placeholder-audio.mp3" className="w-full">
                    Your browser does not support the audio element.
                </audio>
            </div>
            <div className="space-y-2">
                <label htmlFor="listening-q1">1. What is the main topic of the conversation?</label>
                <Input id="listening-q1" name="listening-q1" placeholder="Your answer" onChange={handleInputChange} disabled={isLoading} />
            </div>
            <div className="space-y-2">
                <label htmlFor="listening-q2">2. How many people are speaking?</label>
                <Input id="listening-q2" name="listening-q2" placeholder="Your answer" onChange={handleInputChange} disabled={isLoading} />
            </div>
        </CardContent>
    </Card>
    );
};

export default function MockTestPage() {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState<{ predictedBandScore: number, feedback: string } | null>(null);

    const [writingTask1, setWritingTask1] = useState('');
    const [writingTask2, setWritingTask2] = useState('');
    const [speakingRecording, setSpeakingRecording] = useState<File | null>(null);
    const [readingAnswers, setReadingAnswers] = useState('');
    const [listeningAnswers, setListeningAnswers] = useState('');


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setResults(null);
        
        const hasWriting = writingTask1 || writingTask2;
        const hasReading = readingAnswers.trim();
        const hasListening = listeningAnswers.trim();

        if (!hasWriting && !speakingRecording && !hasReading && !hasListening) {
            toast({
                variant: 'destructive',
                title: 'No Input Provided',
                description: 'Please complete at least one section before submitting.',
            });
            setIsLoading(false);
            return;
        }

        try {
            let combinedEssay = '';
            if (hasWriting) {
                combinedEssay += `--- Writing Section ---\n`;
                if(writingTask1) combinedEssay += `Task 1:\n${writingTask1}\n\n`;
                if(writingTask2) combinedEssay += `Task 2:\n${writingTask2}\n\n`;
            }
            if (hasReading) {
                 combinedEssay += `--- Reading Answers ---\n${readingAnswers}\n\n`;
            }
            if (hasListening) {
                 combinedEssay += `--- Listening Answers ---\n${listeningAnswers}\n\n`;
            }


            const spokenEnglishRecordingDataUri = speakingRecording ? await fileToDataUri(speakingRecording) : undefined;

            const result = await aiScorePrediction({
                writtenEssay: combinedEssay.length > 0 ? combinedEssay : undefined,
                spokenEnglishRecordingDataUri,
            });

            if (!result) {
              throw new Error("The AI model failed to return a valid score and feedback.");
            }

            setResults(result);
             toast({
                title: 'Analysis Complete',
                description: `Your estimated band score is ${result.predictedBandScore.toFixed(1)}.`,
            });
        } catch (error: any) {
            console.error('Mock test submission error:', error);
            const errorMessage = error.message || "An unexpected error occurred.";
            if (errorMessage.includes("503 Service Unavailable")) {
                 toast({
                    variant: "destructive",
                    title: "Service Temporarily Unavailable",
                    description: "The AI prediction service is currently down. Please try again later.",
                });
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Analysis Failed',
                    description: errorMessage,
                });
            }
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <div className="flex min-h-dvh flex-col bg-background">
            <Navbar />
            <main className="flex-1 container mx-auto px-4 py-8">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl font-headline">
                        Full IELTS Mock Test
                    </h1>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground md:text-xl">
                        Simulate the real test environment. Complete all sections for a comprehensive score.
                    </p>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <Tabs defaultValue="writing" className="max-w-4xl mx-auto">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="writing"><FileText className="mr-2 h-4 w-4" /> Writing</TabsTrigger>
                            <TabsTrigger value="speaking"><Mic className="mr-2 h-4 w-4" /> Speaking</TabsTrigger>
                            <TabsTrigger value="listening"><Headphones className="mr-2 h-4 w-4" /> Listening</TabsTrigger>
                            <TabsTrigger value="reading"><BookOpen className="mr-2 h-4 w-4" /> Reading</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="writing" className="mt-6 space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Writing Task 1</CardTitle>
                                    <CardDescription>You should spend about 20 minutes on this task. Summarize the information by selecting and reporting the main features, and make comparisons where relevant.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Textarea
                                        placeholder="Write your Task 1 response here..."
                                        className="min-h-[200px]"
                                        value={writingTask1}
                                        onChange={(e) => setWritingTask1(e.target.value)}
                                        disabled={isLoading}
                                    />
                                </CardContent>
                            </Card>
                             <Card>
                                <CardHeader>
                                    <CardTitle>Writing Task 2</CardTitle>
                                    <CardDescription>You should spend about 40 minutes on this task. Write about the given topic.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <p className="mb-2 font-semibold">Topic: Some people believe that technology has made our lives too complex, and the solution is to live a simpler life without technology. To what extent do you agree or disagree?</p>
                                    <Textarea
                                        placeholder="Write your Task 2 response here..."
                                        className="min-h-[300px]"
                                        value={writingTask2}
                                        onChange={(e) => setWritingTask2(e.target.value)}
                                        disabled={isLoading}
                                    />
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="speaking" className="mt-6">
                             <Card>
                                <CardHeader>
                                    <CardTitle>Speaking Test</CardTitle>
                                    <CardDescription>Record your response to the questions. You will be asked about a topic.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                     <p className="font-semibold">Topic: Describe a memorable journey you have taken.</p>
                                    <Input 
                                        type="file" 
                                        accept="audio/*" 
                                        onChange={(e) => setSpeakingRecording(e.target.files ? e.target.files[0] : null)}
                                        disabled={isLoading}
                                    />
                                    <p className="text-sm text-muted-foreground">Upload your spoken response here.</p>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        
                        <TabsContent value="listening" className="mt-6">
                           <ListeningSection setListeningAnswers={setListeningAnswers} isLoading={isLoading} />
                        </TabsContent>
                        
                        <TabsContent value="reading" className="mt-6">
                            <ReadingSection setReadingAnswers={setReadingAnswers} isLoading={isLoading} />
                        </TabsContent>
                    </Tabs>

                    <div className="max-w-4xl mx-auto mt-8 flex justify-end">
                        <Button type="submit" disabled={isLoading} size="lg">
                            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...</> : 'Submit & Get Score'}
                        </Button>
                    </div>
                </form>

                 {results && (
                    <Card className="max-w-4xl mx-auto mt-8 animate-in fade-in-50">
                        <CardHeader>
                            <CardTitle className="text-2xl">Your Mock Test Results</CardTitle>
                            <CardDescription>Based on the sections you completed.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <p className="text-5xl font-bold text-primary text-center">{results.predictedBandScore.toFixed(1)}</p>
                                <p className="text-center text-muted-foreground">Estimated Overall Band Score</p>
                            </div>
                            <div>
                                <h4 className="font-semibold">Feedback:</h4>
                                <div className="text-sm text-muted-foreground border bg-secondary p-4 rounded-md whitespace-pre-wrap">{results.feedback}</div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </main>
            <Footer />
        </div>
    );
}

    
