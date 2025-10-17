# **App Name**: BreedWise

## Core Features:

- Image Upload: Allow users to upload images of cows or buffalos from their device.
- Breed Prediction: Utilize a pre-trained CNN model to predict the breed of the animal in the uploaded image.
- Confidence Score Display: Display the confidence score alongside the predicted breed to indicate the model's certainty.
- Result Logging: Log predictions (image, predicted breed, confidence score) to a SQLite database via a Flask backend.
- Loading Screen: Display a loading animation while the image is being processed by the AI model.

## Style Guidelines:

- Primary color: Earthy green (#8FBC8F), conveying nature and reliability.
- Background color: Light beige (#F5F5DC) to give a natural, unobtrusive backdrop.
- Accent color: Warm brown (#A0522D) to highlight important elements like buttons and scores.
- Body and headline font: 'PT Sans' for a blend of modernity and warmth.
- Use clean, simple icons for actions like upload and share.
- Mobile-first, single-column layout with clear visual hierarchy. Prioritize the image and prediction results.
- Use a subtle loading animation (e.g., a spinning progress indicator) during breed prediction.