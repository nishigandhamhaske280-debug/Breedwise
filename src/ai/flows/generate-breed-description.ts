'use server';

/**
 * @fileOverview This file defines a Genkit flow to generate a short description of a cow or buffalo breed.
 *
 * It exports:
 * - `generateBreedDescription`: An async function that takes a breed name as input and returns a description of the breed.
 * - `GenerateBreedDescriptionInput`: The input type for the `generateBreedDescription` function, which is a Zod schema.
 * - `GenerateBreedDescriptionOutput`: The output type for the `generateBreedDescription` function, which is a Zod schema.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBreedDescriptionInputSchema = z.object({
  breed: z.string().describe('The name of the breed to generate a description for.'),
});
export type GenerateBreedDescriptionInput = z.infer<typeof GenerateBreedDescriptionInputSchema>;

const GenerateBreedDescriptionOutputSchema = z.object({
  description: z.string().describe('A short description of the breed.'),
});
export type GenerateBreedDescriptionOutput = z.infer<typeof GenerateBreedDescriptionOutputSchema>;

export async function generateBreedDescription(input: GenerateBreedDescriptionInput): Promise<GenerateBreedDescriptionOutput> {
  return generateBreedDescriptionFlow(input);
}

const breedDescriptionPrompt = ai.definePrompt({
  name: 'breedDescriptionPrompt',
  input: {schema: GenerateBreedDescriptionInputSchema},
  output: {schema: GenerateBreedDescriptionOutputSchema},
  prompt: `You are an expert in cow and buffalo breeds. Generate a short description of the following breed: {{{breed}}}.`,
});

const generateBreedDescriptionFlow = ai.defineFlow(
  {
    name: 'generateBreedDescriptionFlow',
    inputSchema: GenerateBreedDescriptionInputSchema,
    outputSchema: GenerateBreedDescriptionOutputSchema,
  },
  async input => {
    const {output} = await breedDescriptionPrompt(input);
    return output!;
  }
);
