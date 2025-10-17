'use server';

/**
 * @fileOverview A flow to suggest similar breeds if the confidence score of the initial prediction is low.
 *
 * - suggestSimilarBreeds - A function that suggests similar breeds based on an image and initial prediction.
 * - SuggestSimilarBreedsInput - The input type for the suggestSimilarBreeds function.
 * - SuggestSimilarBreedsOutput - The return type for the suggestSimilarBreeds function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSimilarBreedsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the animal, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  predictedBreed: z.string().describe('The initially predicted breed of the animal.'),
  confidenceScore: z.number().describe('The confidence score of the initial prediction (0-1).'),
});
export type SuggestSimilarBreedsInput = z.infer<typeof SuggestSimilarBreedsInputSchema>;

const SuggestSimilarBreedsOutputSchema = z.object({
  similarBreeds: z.array(z.string()).describe('An array of similar breeds.'),
});
export type SuggestSimilarBreedsOutput = z.infer<typeof SuggestSimilarBreedsOutputSchema>;

export async function suggestSimilarBreeds(
  input: SuggestSimilarBreedsInput
): Promise<SuggestSimilarBreedsOutput> {
  return suggestSimilarBreedsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSimilarBreedsPrompt',
  input: {schema: SuggestSimilarBreedsInputSchema},
  output: {schema: SuggestSimilarBreedsOutputSchema},
  prompt: `You are an expert in animal breeds, particularly cows and buffalos.

  Based on the following information, suggest up to 3 breeds that are similar to the predicted breed. Only include the names of the breeds in your response, separated by commas.

  Photo: {{media url=photoDataUri}}
  Predicted Breed: {{{predictedBreed}}}
  Confidence Score: {{{confidenceScore}}}

  If the confidence score is above 0.7, return an empty array.
  `,
});

const suggestSimilarBreedsFlow = ai.defineFlow(
  {
    name: 'suggestSimilarBreedsFlow',
    inputSchema: SuggestSimilarBreedsInputSchema,
    outputSchema: SuggestSimilarBreedsOutputSchema,
  },
  async input => {
    if (input.confidenceScore > 0.7) {
      return {similarBreeds: []};
    }
    const {output} = await prompt(input);
    // splitting by commas, trimming white space, and filtering empty strings
    const similarBreeds = output?.similarBreeds
      .toString()
      .split(',')
      .map(breed => breed.trim())
      .filter(breed => breed !== '') || [];

    return {similarBreeds};
  }
);
