
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Mic, StopCircle, User, Volume2, Bot } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { conversationalPractice } from '@/ai/flows/speaking-practice-flow';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export default function SpeakingPracticePage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isResponding, setIsResponding] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<{ speaker: 'user' | 'ai'; text: string; audioUrl?: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [currentTopic, setCurrentTopic] = useState<string>('Talk about your favorite holiday destination.');
  const [timeLeft, setTimeLeft] = useState(60);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRecording) {
      setTimeLeft(60);
      timerRef.current = setInterval(() => {
        setTimeLeft(prevTime => {
          if (prevTime <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            stopRecording();
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording]);

  const startRecording = async () => {
    setError(null);
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];

        mediaRecorderRef.current.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };

        mediaRecorderRef.current.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64Audio = reader.result as string;
            await handleSubmission(base64Audio);
          };
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorderRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Error accessing microphone:', err);
        setError('Could not access the microphone. Please check your browser permissions.');
      }
    } else {
      setError('Audio recording is not supported by your browser.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };
  
  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };


  const handleSubmission = async (audioDataUri: string) => {
    setIsResponding(true);
    setError(null);
    try {
      const result = await conversationalPractice({
        userRecordingDataUri: audioDataUri,
        conversationHistory: conversationHistory.map(h => `${h.speaker}: ${h.text}`).join('\n'),
        topic: currentTopic,
      });

      setConversationHistory(prev => [
        ...prev,
        { speaker: 'user', text: result.userTranscript },
        { speaker: 'ai', text: result.aiResponse, audioUrl: result.aiResponseAudioDataUri },
      ]);
      
      if (result.aiResponseAudioDataUri && audioRef.current) {
        audioRef.current.src = result.aiResponseAudioDataUri;
        audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      }

    } catch (err) {
      console.error('Error with AI response:', err);
      setError('There was an error getting a response from the AI. Please try again.');
    } finally {
      setIsResponding(false);
    }
  };
  
  const playAudio = (audioUrl: string) => {
    if (audioRef.current) {
        if (audioRef.current.src === audioUrl && isAudioPlaying) {
            audioRef.current.pause();
            setIsAudioPlaying(false);
        } else {
            audioRef.current.src = audioUrl;
            audioRef.current.play().catch(e => console.error("Audio play failed:", e));
        }
    }
  };
  
  useEffect(() => {
    const audioElement = audioRef.current;
    const handlePlaying = () => setIsAudioPlaying(true);
    const handlePause = () => setIsAudioPlaying(false);

    if (audioElement) {
        audioElement.addEventListener('playing', handlePlaying);
        audioElement.addEventListener('pause', handlePause);
        audioElement.addEventListener('ended', handlePause);
    }

    return () => {
        if (audioElement) {
            audioElement.removeEventListener('playing', handlePlaying);
            audioElement.removeEventListener('pause', handlePause);
            audioElement.removeEventListener('ended', handlePause);
        }
    };
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl font-headline">
            IELTS Speaking Practice
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground md:text-xl">
            Engage in a real-time conversation with our AI to improve your fluency and confidence.
          </p>
        </div>

        <Card className="max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle className="text-center text-2xl font-semibold">Current Topic</CardTitle>
            <p className="text-center text-muted-foreground">{currentTopic}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4 h-96 overflow-y-auto p-4 border rounded-md bg-secondary">
              {conversationHistory.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                    <Bot size={48} />
                    <p className="mt-2">The conversation will appear here.</p>
                    <p>Click the microphone to start.</p>
                </div>
              ) : (
                conversationHistory.map((entry, index) => (
                  <div key={index} className={`flex items-start gap-3 ${entry.speaker === 'user' ? 'justify-end' : ''}`}>
                    {entry.speaker === 'ai' && <Bot className="h-8 w-8 text-primary" />}
                    <div className={`rounded-lg p-3 max-w-lg ${entry.speaker === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      <p>{entry.text}</p>
                      {entry.audioUrl && (
                        <Button variant="ghost" size="icon" onClick={() => playAudio(entry.audioUrl!)} className="mt-2" disabled={isAudioPlaying && audioRef.current?.src !== entry.audioUrl}>
                          <Volume2 className="h-5 w-5" />
                        </Button>
                      )}
                    </div>
                    {entry.speaker === 'user' && <User className="h-8 w-8 text-primary" />}
                  </div>
                ))
              )}
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="flex flex-col items-center justify-center space-y-4">
               {isRecording && (
                <div className="w-full">
                  <Progress value={(timeLeft / 60) * 100} className="w-full h-2" />
                  <p className="text-sm text-center text-muted-foreground mt-1">{timeLeft} seconds remaining</p>
                </div>
              )}
              <Button
                size="lg"
                className="rounded-full w-20 h-20"
                onClick={handleToggleRecording}
                disabled={isResponding}
              >
                {isRecording ? <StopCircle className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
              </Button>
              <p className="text-sm text-muted-foreground">
                {isResponding ? 'AI is responding...' : isRecording ? 'Recording... Click to stop.' : 'Click to start speaking.'}
                {isResponding && <Loader2 className="inline-block ml-2 h-4 w-4 animate-spin" />}
              </p>
            </div>
          </CardContent>
        </Card>
        <audio ref={audioRef} className="hidden" />
      </main>
      <Footer />
    </div>
  );
}
