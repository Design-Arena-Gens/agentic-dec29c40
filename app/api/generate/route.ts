import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = 'AIzaSyCmcrAhT9oCOXugfhJW_PZAsAWknIV3NNg';

export async function POST(req: NextRequest) {
  try {
    const { prompt, currentImage, model } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(API_KEY);

    // Use Imagen 3 for image generation
    const imageModel = genAI.getGenerativeModel({ model: 'imagen-3.0-generate-001' });

    let finalPrompt = prompt;

    // If there's a current image, we're modifying it
    if (currentImage) {
      // For modifications, enhance the prompt with context
      finalPrompt = `${prompt}. Maintain the overall composition and style from the previous image.`;
    }

    // Generate the image
    const result = await imageModel.generateContent(finalPrompt);
    const response = await result.response;

    // Extract image data
    const imageData = response.candidates?.[0]?.content?.parts?.[0];

    if (!imageData || !('inlineData' in imageData)) {
      throw new Error('No image generated');
    }

    // Convert to base64 data URL
    const base64Image = imageData.inlineData?.data;
    const mimeType = imageData.inlineData?.mimeType || 'image/png';
    const imageUrl = `data:${mimeType};base64,${base64Image}`;

    let message = currentImage
      ? 'Image updated with your changes!'
      : 'Image generated successfully!';

    return NextResponse.json({
      imageUrl,
      message,
    });

  } catch (error: any) {
    console.error('Generation error:', error);

    // Handle specific API errors
    if (error.message?.includes('API key')) {
      return NextResponse.json(
        { error: 'Invalid API key configuration' },
        { status: 500 }
      );
    }

    if (error.message?.includes('quota') || error.message?.includes('rate limit')) {
      return NextResponse.json(
        { error: 'API quota exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to generate image' },
      { status: 500 }
    );
  }
}
