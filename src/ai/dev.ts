import { config } from 'dotenv';
config();

import '@/ai/flows/generate-breed-description.ts';
import '@/ai/flows/suggest-similar-breeds.ts';
import '@/ai/flows/predict-breed.ts';
