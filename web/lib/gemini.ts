import { GoogleGenAI } from '@google/genai';

export async function callGemini(prompt: string, customApiKey?: string): Promise<string> {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  if (!apiKey || apiKey === 'sua_chave_gemini_aqui') {
    throw new Error('Chave de API do Gemini não configurada. Adicione GEMINI_API_KEY no arquivo .env.local ou informe na aplicação.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const candidateModels = ['gemini-3.6-flash', 'gemini-3.1-pro-preview', 'gemma-4-26b-a4b-it'];

  let lastError: unknown = null;
  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });

      if (response && response.text) {
        return response.text;
      }
    } catch (err) {
      lastError = err;
      console.warn(`Tentativa com modelo ${model} falhou:`, err);
    }
  }

  throw new Error(`Falha ao chamar a API do Gemini com os modelos disponíveis. Erro: ${String(lastError)}`);
}

export interface ImagePartInput {
  inlineData: {
    mimeType: string;
    data: string; // Base64 without data:image/xxx;base64,
  };
}

export async function callGeminiMultimodal(
  prompt: string,
  images: ImagePartInput[],
  customApiKey?: string
): Promise<string> {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  if (!apiKey || apiKey === 'sua_chave_gemini_aqui') {
    throw new Error('Chave de API do Gemini não configurada. Adicione GEMINI_API_KEY no arquivo .env.local.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const candidateModels = ['gemini-3.6-flash', 'gemini-3.1-pro-preview'];

  const parts: any[] = [{ text: prompt }];
  for (const img of images) {
    parts.push(img);
  }

  let lastError: unknown = null;
  for (const model of candidateModels) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts,
          },
        ],
      });

      if (response && response.text) {
        return response.text;
      }
    } catch (err) {
      lastError = err;
      console.warn(`Tentativa multimodal com modelo ${model} falhou:`, err);
    }
  }

  throw new Error(`Falha ao chamar a API multimodal do Gemini. Erro: ${String(lastError)}`);
}

export function cleanJsonText(rawText: string): string {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    const firstBreak = cleaned.indexOf('\n');
    const lastBackticks = cleaned.lastIndexOf('```');
    if (firstBreak !== -1 && lastBackticks !== -1 && lastBackticks > firstBreak) {
      cleaned = cleaned.substring(firstBreak + 1, lastBackticks).trim();
    } else {
      cleaned = cleaned.replace(/^```(json)?/i, '').replace(/```$/, '').trim();
    }
  }
  return cleaned;
}

