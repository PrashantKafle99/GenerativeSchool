import { GoogleGenAI } from "@google/genai";

// Initialize the Google GenAI client
// Note: This service is prepared for the "Generative" features implied by the landing page
// (Holodeck, Arcade, Canvas, etc.) but is not currently used by the static landing page.

let aiClient: GoogleGenAI | null = null;

export const getAiClient = (): GoogleGenAI => {
  if (!aiClient) {
    if (!process.env.API_KEY) {
      console.error("API_KEY environment variable is not set.");
      throw new Error("API_KEY is missing");
    }
    aiClient = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return aiClient;
};

// Example function skeleton for the "Holodeck" feature (Mode 1)
export const generateHolodeckVisual = async (prompt: string) => {
  const ai = getAiClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: prompt,
    });
    return response;
  } catch (error) {
    console.error("Error generating visual:", error);
    throw error;
  }
};
