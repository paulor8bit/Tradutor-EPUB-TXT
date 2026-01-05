
import { GoogleGenAI } from "@google/genai";

export class QuotaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuotaError';
  }
}

// Fix: Updated to follow Google GenAI SDK best practices for system instructions and content generation
export const translateText = async (text: string, isHtml: boolean = false): Promise<string> => {
  if (!text || text.trim().length === 0) return text;

  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key não encontrada.");
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: text,
      config: {
        systemInstruction: `Translate the following ${isHtml ? 'HTML content' : 'text'} to Brazilian Portuguese (Português Brasileiro).
          
          RULES:
          - Preserve all ${isHtml ? 'HTML tags and attributes' : 'formatting'}.
          - Translate ONLY the text visible to users.
          - Maintain a professional literary tone.
          - DO NOT add explanations or notes.
          - Return only the translated content.`,
        temperature: 0.1,
      }
    });

    // Property access .text instead of .text() as per guidelines
    const translatedText = response.text;
    return translatedText || text;
  } catch (error: any) {
    console.error("Gemini Error:", error);
    const msg = error.message || '';
    if (error.status === 429 || msg.includes('429') || msg.includes('Quota') || msg.includes('exhausted')) {
      throw new QuotaError("Limite de cota atingido.");
    }
    throw new Error(`Erro API: ${msg}`);
  }
};
