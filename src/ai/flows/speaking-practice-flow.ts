
'use server';

/**
 * @fileOverview A conversational AI for IELTS speaking practice.
 *
 * - conversationalPractice - A function that engages in a conversation with the user.
 * - ConversationalPracticeInput - The input type for the function.
 * - ConversationalPracticeOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import wav from 'wav';

const ConversationalPracticeInputSchema = z.object({
  userRecordingDataUri: z
    .string()
    .describe(
      "A recording of the user's speech, as a data URI."
    ),
  conversationHistory: z.string().optional().describe("The history of the conversation so far, as a string of alternating 'User:' and 'AI:' lines."),
  topic: z.string().describe("The initial topic of conversation.")
});
export type ConversationalPracticeInput = z.infer<typeof ConversationalPracticeInputSchema>;

const ConversationalPracticeOutputSchema = z.object({
  userTranscript: z.string().describe("The transcript of the user's speech."),
  aiResponse: z.string().describe("The AI's response to the user."),
  aiResponseAudioDataUri: z.string().describe("The AI's spoken response as a data URI."),
  feedback: z.string().optional().describe("Feedback on the user's speech (fluency, pronunciation, etc.)."),
});
export type ConversationalPracticeOutput = z.infer<typeof ConversationalPracticeOutputSchema>;


async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const conversationalPracticeFlow = ai.defineFlow(
  {
    name: 'conversationalPracticeFlow',
    inputSchema: ConversationalPracticeInputSchema,
    outputSchema: ConversationalPracticeOutputSchema,
  },
  async (input) => {
    // 1. Transcribe user's audio
    const { text: userTranscript } = await ai.generate({
        model: 'googleai/gemini-2.5-flash',
        prompt: [
            {media: {url: input.userRecordingDataUri}},
            {text: 'Transcribe this audio recording of a person speaking for an IELTS test. The audio is in English.'}
        ]
    });

    if (!userTranscript) {
        throw new Error("Could not transcribe user audio. The recording might be silent or unclear.");
    }

    const conversationContext = input.conversationHistory 
        ? input.conversationHistory + `\nUser: ${userTranscript}` 
        : `AI: Let's talk about "${input.topic}".\nUser: ${userTranscript}`;

    // 2. Generate AI's text response
    const { text: aiResponse } = await ai.generate({
        model: 'googleai/gemini-2.5-flash',
        prompt: `You are an IELTS speaking examiner conducting a practice test. 
        Your goal is to simulate a real test. Ask relevant follow-up questions to keep the conversation flowing naturally, based on the user's last response.
        Do not repeat yourself. Keep your responses concise, clear, and professional, like a real examiner.
        
        Conversation so far:
        ${conversationContext}
        
        Your next response (as the AI examiner):`,
    });

    if (!aiResponse) {
        throw new Error("The AI failed to generate a text response. Please try again.");
    }

    // 3. Generate AI's audio response (TTS)
    const { media: ttsMedia } = await ai.generate({
        model: 'googleai/gemini-2.5-flash-preview-tts',
        config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Algenib' },
              },
            },
        },
        prompt: aiResponse,
    });

    if (!ttsMedia || !ttsMedia.url) {
        throw new Error("The AI failed to generate an audio response. Please try again.");
    }
    const audioBuffer = Buffer.from(ttsMedia.url.substring(ttsMedia.url.indexOf(',') + 1), 'base64');
    const wavBase64 = await toWav(audioBuffer);
    const aiResponseAudioDataUri = `data:audio/wav;base64,${wavBase64}`;

    // 4. Generate feedback on the user's latest utterance
    const { text: feedback } = await ai.generate({
        model: 'googleai/gemini-2.5-flash',
        prompt: `The user just said: "${userTranscript}". 
        Provide one brief, single-sentence piece of constructive feedback on their English for an IELTS speaking test. Focus on one of these areas: fluency, grammar, vocabulary, or pronunciation.
        For example: "Your use of the phrase 'on the other hand' was excellent for showing contrast." or "Try to vary your sentence structure to sound more natural."`,
    });

    return {
      userTranscript: userTranscript,
      aiResponse: aiResponse,
      aiResponseAudioDataUri: aiResponseAudioDataUri,
      feedback: feedback || "No specific feedback at this time.",
    };
  }
);

export async function conversationalPractice(input: ConversationalPracticeInput): Promise<ConversationalPracticeOutput> {
  return conversationalPracticeFlow(input);
}
