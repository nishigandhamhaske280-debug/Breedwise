'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, BrainCircuit, Lightbulb, Percent, RefreshCw } from 'lucide-react';

import { generateBreedDescription } from '@/ai/flows/generate-breed-description';
import { suggestSimilarBreeds } from '@/ai/flows/suggest-similar-breeds';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type Prediction = {
  breed: string;
  confidence: number;
};

function ResultsDisplay() {
  const router = useRouter();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [similarBreeds, setSimilarBreeds] = useState<string[]>([]);
  const [loadingDescription, setLoadingDescription] = useState(true);
  const [loadingSimilar, setLoadingSimilar] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedImage = sessionStorage.getItem('uploadedImage');
    const storedPrediction = sessionStorage.getItem('prediction');

    if (!storedImage || !storedPrediction) {
      router.replace('/');
      return;
    }

    const parsedPrediction: Prediction = JSON.parse(storedPrediction);
    setImageUri(storedImage);
    setPrediction(parsedPrediction);

    const fetchData = async () => {
      try {
        setLoadingDescription(true);
        const descOutput = await generateBreedDescription({ breed: parsedPrediction.breed });
        setDescription(descOutput.description);
      } catch (e) {
        console.error('Error generating description:', e);
        setError('Could not generate breed description.');
      } finally {
        setLoadingDescription(false);
      }
      
      try {
        setLoadingSimilar(true);
        const similarOutput = await suggestSimilarBreeds({
          photoDataUri: storedImage,
          predictedBreed: parsedPrediction.breed,
          confidenceScore: parsedPrediction.confidence / 100,
        });
        setSimilarBreeds(similarOutput.similarBreeds);
      } catch (e) {
        console.error('Error suggesting similar breeds:', e);
        // Non-critical error, so we don't set a user-facing error message
      } finally {
        setLoadingSimilar(false);
      }
    };

    fetchData();
  }, [router]);

  const getConfidenceColor = (confidence: number) => {
    if (confidence < 40) return 'hsl(var(--destructive))';
    if (confidence < 70) return 'hsl(var(--chart-4))';
    return 'hsl(var(--primary))';
  };
  
  const handleGoBack = () => {
    sessionStorage.removeItem('uploadedImage');
    sessionStorage.removeItem('prediction');
    router.push('/');
  };

  if (!prediction || !imageUri) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Skeleton className="h-96 w-full" /></div>;
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4">
      <Button variant="ghost" onClick={handleGoBack} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Upload
      </Button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="overflow-hidden shadow-lg">
          <CardContent className="p-0">
            <Image
              src={imageUri}
              alt="Uploaded animal"
              width={600}
              height={600}
              className="object-cover w-full h-auto aspect-square"
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                <BrainCircuit className="h-6 w-6 text-accent" />
                Prediction Results
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Predicted Breed</p>
                <p className="text-3xl font-bold text-primary">{prediction.breed}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground flex items-center">
                  <Percent className="h-4 w-4 mr-1" />
                  Confidence Score
                </p>
                <div className="flex items-center gap-4 mt-1">
                  <Progress
                    value={prediction.confidence}
                    className="w-full h-3"
                    indicatorClassName="transition-all duration-500"
                    style={{'--indicator-color': getConfidenceColor(prediction.confidence)} as React.CSSProperties}
                  />
                  <span className="font-bold text-lg text-foreground">
                    {prediction.confidence.toFixed(1)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-headline">Breed Information</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingDescription ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ) : error ? (
                <Alert variant="destructive">
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              ) : (
                <p className="text-muted-foreground">{description}</p>
              )}
            </CardContent>
          </Card>

          {loadingSimilar ? (
             <div className="space-y-2">
              <Skeleton className="h-8 w-1/3" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-24" /><Skeleton className="h-8 w-24" />
              </div>
            </div>
          ) : (
            similarBreeds.length > 0 && (
              <Alert>
                <Lightbulb className="h-4 w-4" />
                <AlertTitle>Not sure about the result?</AlertTitle>
                <AlertDescription>
                  <p>The confidence score is a bit low. It might also be one of these similar breeds:</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {similarBreeds.map(breed => (
                      <Badge key={breed} variant="secondary">{breed}</Badge>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>
            )
          )}
        </div>
      </div>
       <div className="mt-8 text-center">
          <Button size="lg" onClick={handleGoBack}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Identify Another Animal
          </Button>
        </div>
    </div>
  );
}


export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Skeleton className="h-96 w-full" /></div>}>
      <ResultsDisplay />
    </Suspense>
  );
}

// Small patch to Progress component to allow custom indicator color
declare module "react" {
  interface CSSProperties {
    "--indicator-color"?: string;
  }
}
