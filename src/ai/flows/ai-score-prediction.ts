
'use server';

/**
 * @fileOverview AI-powered IELTS band score prediction flow.
 *
 * - aiScorePrediction - A function that accepts spoken English recording and written essays, and returns an AI-powered predicted IELTS band score with targeted feedback for improvement.
 * - AIScorePredictionInput - The input type for the aiScorePrediction function.
 * - AIScorePredictionOutput - The return type for the aiScorePrediction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIScorePredictionInputSchema = z.object({
  spokenEnglishRecordingDataUri: z
    .string()
    .optional()
    .describe(
      "A recording of the student's spoken English, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  writtenEssay: z.string().optional().describe('The student’s written essay, potentially including answers from other sections.'),
  documentToAnalyzeDataUri: z
    .string()
    .optional()
    .describe(
      "A document (e.g., PDF) for analysis, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AIScorePredictionInput = z.infer<typeof AIScorePredictionInputSchema>;

const AIScorePredictionOutputSchema = z.object({
  predictedBandScore: z
    .number()
    .describe('The AI-predicted IELTS band score (0-9).'),
  feedback: z.string().describe('Targeted, structured feedback for improvement, formatted as a string.'),
});
export type AIScorePredictionOutput = z.infer<typeof AIScorePredictionOutputSchema>;

export async function aiScorePrediction(
  input: AIScorePredictionInput
): Promise<AIScorePredictionOutput> {
  return aiScorePredictionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiScorePredictionPrompt',
  input: {schema: AIScorePredictionInputSchema},
  output: {schema: AIScorePredictionOutputSchema},
  prompt: `You are an expert AI IELTS examiner. Your task is to analyze the provided materials and predict an overall IELTS band score (from 0 to 9). You must also provide detailed, constructive feedback.

The user has provided one or more of the following: a written essay (which might include answers from listening/reading sections), a spoken English recording, or a document for analysis.

Analyze all the provided materials holistically.

1.  **Predict the Band Score:** Based on the overall performance across all submitted components, provide a single predicted band score. The score should be a number (e.g., 7.5).
2.  **Provide Feedback:** Give structured and actionable feedback. If multiple sections are provided, address each one.
    *   **For Writing:** Comment on Task Achievement, Coherence and Cohesion, Lexical Resource, and Grammatical Range and Accuracy.
    *   **For Speaking:** Comment on Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, and Pronunciation.
    *   **For Reading/Listening:** If answers are provided, comment on the likely accuracy and areas of misunderstanding.
    *   **Overall:** Provide a concluding paragraph with the top 2-3 most important recommendations for improvement.

Your entire response must be enclosed within the JSON format defined by the output schema.

**User's Submissions:**

{{#if writtenEssay}}
**Writing/Other Sections:**
{{{writtenEssay}}}
{{/if}}

{{#if spokenEnglishRecordingDataUri}}
**Spoken English Recording:**
{{media url=spokenEnglishRecordingDataUri}}
{{/if}}

{{#if documentToAnalyzeDataUri}}
**Document for Analysis:**
{{media url=documentToAnalyzeDataUri}}
{{/if}}
`,
});

const aiScorePredictionFlow = ai.defineFlow(
  {
    name: 'aiScorePredictionFlow',
    inputSchema: AIScorePredictionInputSchema,
    outputSchema: AIScorePredictionOutputSchema,
  },
  async input => {
    if (!input.writtenEssay && !input.spokenEnglishRecordingDataUri && !input.documentToAnalyzeDataUri) {
        throw new Error("At least one input (essay, recording, or document) must be provided.");
    }
    
    try {
        const {output} = await prompt(input);
        if (!output) {
          throw new Error("The AI model failed to return a valid score and feedback. Please try again.");
        }
        return output;
    } catch (error: any) {
        console.error("AI Prediction Flow Error:", error);
        if (error.message && error.message.includes('503 Service Unavailable')) {
            throw new Error("503 Service Unavailable: The prediction service is temporarily down. Please try again later.");
        }
        // Re-throw other errors
        throw new Error("An unexpected error occurred during AI prediction.");
    }
  }
);
    
