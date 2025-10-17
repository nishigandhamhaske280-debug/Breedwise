'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Loader2, UploadCloud, X } from 'lucide-react';

import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { predictBreed } from '@/ai/flows/predict-breed';

export default function UploadForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (selectedFile: File | null) => {
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          variant: 'destructive',
          title: 'File too large',
          description: 'Please upload an image smaller than 10MB.',
        });
        return;
      }
      if (!selectedFile.type.startsWith('image/')) {
        toast({
          variant: 'destructive',
          title: 'Invalid file type',
          description: 'Please upload an image file (e.g., JPEG, PNG).',
        });
        return;
      }
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };
  
  const handleDragEvents = (e: React.DragEvent<HTMLDivElement>, over: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(over);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvents(e, false);
    const droppedFile = e.dataTransfer.files && e.dataTransfer.files[0];
    handleFileChange(droppedFile);
  };

  const clearSelection = () => {
    setFile(null);
    setPreviewUrl(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    if (!file) return;

    setIsLoading(true);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const dataUri = reader.result as string;

        try {
          const prediction = await predictBreed({ photoDataUri: dataUri });

          // Store in session storage for the results page
          sessionStorage.setItem('uploadedImage', dataUri);
          sessionStorage.setItem('prediction', JSON.stringify(prediction));

          router.push('/results');
        } catch (e) {
          console.error('Prediction error:', e);
          toast({
            variant: 'destructive',
            title: 'Prediction Failed',
            description: 'Could not identify the breed. Please try another image.',
          });
          setIsLoading(false);
        }
      };
      reader.onerror = (error) => {
        console.error('Error reading file:', error);
        toast({
          variant: 'destructive',
          title: 'Upload Error',
          description: 'There was a problem reading your image file.',
        });
        setIsLoading(false);
      };
    } catch (error) {
      console.error('Submission error:', error);
      toast({
        variant: 'destructive',
        title: 'Upload Failed',
        description: 'An unexpected error occurred. Please try again.',
      });
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-xl">
      <CardContent className="p-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg font-semibold text-foreground">Analyzing Image...</p>
            <p className="text-sm text-muted-foreground">Please wait while we identify the breed.</p>
          </div>
        ) : previewUrl ? (
          <div className="relative h-64 w-full">
            <Image
              src={previewUrl}
              alt="Image preview"
              layout="fill"
              objectFit="contain"
              className="rounded-md"
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-8 w-8 rounded-full z-10"
              onClick={clearSelection}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Clear selection</span>
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              "flex flex-col items-center justify-center h-64 text-center border-2 border-dashed rounded-lg cursor-pointer transition-colors",
              "border-border hover:border-primary hover:bg-secondary",
              isDragOver && "border-primary bg-secondary"
            )}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => handleDragEvents(e, true)}
            onDragLeave={(e) => handleDragEvents(e, false)}
            onDrop={handleDrop}
          >
            <UploadCloud className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-semibold text-foreground">Click to upload or drag & drop</p>
            <p className="text-sm text-muted-foreground">PNG, JPG, or JPEG (max 10MB)</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png, image/jpeg, image/jpg"
              className="hidden"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            />
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleSubmit}
          disabled={!file || isLoading}
          className="w-full text-lg py-6 bg-accent hover:bg-accent/90 text-accent-foreground"
          size="lg"
        >
          Identify Breed
        </Button>
      </CardFooter>
    </Card>
  );
}
