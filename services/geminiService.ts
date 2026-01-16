
import { GoogleGenAI } from "@google/genai";
import { Product } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getInventoryInsights = async (products: Product[]) => {
  if (products.length === 0) return "Adicione produtos para obter análises da IA.";

  const prompt = `
    Analise esta lista de estoque e forneça 3 dicas curtas de otimização (preço, reposição ou lucro):
    ${JSON.stringify(products.map(p => ({ 
      desc: p.description, 
      stock: p.quantity, 
      margin: p.margin, 
      buy: p.buyPrice 
    })))}
    Responda em Português do Brasil.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Erro ao carregar insights da IA.";
  }
};
