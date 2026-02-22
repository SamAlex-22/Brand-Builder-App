import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ProductVisuals {
  billboard: string;
  newspaper: string;
  socialPost: string;
}

export async function generateProductDescription(userDescription: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `The user wants to build a brand for a product described as: "${userDescription}". 
    Create a highly detailed, consistent visual description of this product. 
    Focus on:
    - Shape and form
    - Materials and textures
    - Color palette (be specific)
    - Branding elements (logo placement, style)
    - Key distinguishing features.
    
    IMPORTANT: Do not include any people in the description. The description should be purely about the product itself.
    Keep it concise but vivid enough for an image generator to maintain consistency.`,
  });

  return response.text || userDescription;
}

export async function generateImage(prompt: string, medium: string): Promise<string> {
  // We use gemini-2.5-flash-image for "Nano-Banana"
  const fullPrompt = `A professional, high-quality commercial photograph of the following product: ${prompt}. 
  The image should be presented as a ${medium}. 
  NO PEOPLE in the image. 
  Focus on clean composition and professional lighting.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-image",
    contents: {
      parts: [{ text: fullPrompt }],
    },
    config: {
      imageConfig: {
        aspectRatio: medium === "billboard" ? "16:9" : medium === "social post" ? "1:1" : medium === "magazine ad" ? "3:4" : "3:4",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to generate image");
}
