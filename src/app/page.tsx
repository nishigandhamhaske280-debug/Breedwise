import UploadForm from '@/components/upload-form';
import { BreedWiseLogo } from '@/components/icons';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-lg">
        <div className="mb-8 flex flex-col items-center text-center">
          <BreedWiseLogo className="mb-4 h-20 w-20 text-primary" />
          <h1 className="text-4xl font-bold tracking-tight text-foreground font-headline">
            BreedWise
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Identify Cow & Buffalo Breeds Instantly
          </p>
        </div>
        <UploadForm />
      </div>
    </main>
  );
}
