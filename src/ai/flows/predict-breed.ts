'use server';

/**
 * @fileOverview This file defines a Genkit flow for predicting the breed of a cow or buffalo from an image.
 *
 * It exports:
 * - `predictBreed`: An async function that takes an image data URI and returns the predicted breed and confidence score.
 * - `PredictBreedInput`: The input type for the `predictBreed` function.
 * - `PredictBreedOutput`: The output type for the `predictBreed` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { COW_AND_BUFFALO_BREEDS } from '@/lib/breeds';

const PredictBreedInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a cow or buffalo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type PredictBreedInput = z.infer<typeof PredictBreedInputSchema>;

const PredictBreedOutputSchema = z.object({
  breed: z.string().describe('The predicted breed of the animal.'),
  confidence: z.number().describe('The confidence score of the prediction (0-100).'),
});
export type PredictBreedOutput = z.infer<typeof PredictBreedOutputSchema>;

export async function predictBreed(input: PredictBreedInput): Promise<PredictBreedOutput> {
  return predictBreedFlow(input);
}

const predictBreedPrompt = ai.definePrompt({
  name: 'predictBreedPrompt',
  input: {schema: PredictBreedInputSchema},
  output: {schema: PredictBreedOutputSchema},
  prompt: `You are an expert in identifying cow and buffalo breeds. Analyze the provided image and determine the breed of the animal.

The breed must be one of the following: ${COW_AND_BUFFALO_BREEDS.join(', ')}.

Provide your prediction as a JSON object with the breed name and a confidence score from 0 to 100.

Photo: {{media url=photoDataUri}}`,
});

const predictBreedFlow = ai.defineFlow(
  {
    name: 'predictBreedFlow',
    inputSchema: PredictBreedInputSchema,
    outputSchema: PredictBreedOutputSchema,
  },
  async input => {
    const {output} = await predictBreedPrompt(input);
    return output!;
  }
);
