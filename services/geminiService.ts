import { GoogleGenAI, Type } from "@google/genai";
import { ImportResult, Recipe } from "../types";

// Initialize Gemini Client
// Note: process.env.API_KEY is injected by the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseRecipeFromUrl = async (url: string): Promise<ImportResult> => {
  try {
    const model = "gemini-2.5-flash";
    
    // Schema definition for the recipe structure
    const recipeSchema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "El nombre del plato en Español" },
        description: { type: Type.STRING, description: "Una descripción corta y apetitosa en Español" },
        prepTime: { type: Type.STRING, description: "Tiempo de preparación (ej. '30 mins')" },
        servings: { type: Type.STRING, description: "Número de porciones (ej. '4 personas')" },
        category: { 
          type: Type.STRING, 
          description: "Categoría del plato: Desayuno, Almuerzo, Cena, Postre, Merienda, Bebida, u Otro" 
        },
        imageUrl: { type: Type.STRING, description: "URL de imagen relevante si se encuentra, o dejar vacío" },
        ingredients: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              item: { type: Type.STRING, description: "Nombre del ingrediente en Español" },
              amount: { type: Type.STRING, description: "Cantidad y unidad (ej. '2 tazas')" }
            },
            required: ["item", "amount"]
          }
        },
        instructions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Pasos de preparación paso a paso en Español"
        },
        tags: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Etiquetas de categorización en Español (ej. 'Vegano', 'Italiana', 'Fácil')"
        }
      },
      required: ["title", "ingredients", "instructions", "category"]
    };

    const prompt = `Necesito encontrar la receta en esta URL: ${url}. 
    Extrae los detalles de la receta en el formato JSON especificado.
    TRADUCE TODO EL CONTENIDO (título, ingredientes, instrucciones, etc.) AL ESPAÑOL.
    Si no puedes acceder a la URL específica, intenta generar la versión más auténtica de la receta descrita en la cadena de URL.
    Clasifica la receta en una de estas categorías: Desayuno, Almuerzo, Cena, Postre, Merienda, Bebida, u Otro.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }], // Enable grounding to find the recipe content
        responseMimeType: "application/json",
        responseSchema: recipeSchema
      }
    });

    const jsonText = response.text;
    
    if (!jsonText) {
      throw new Error("No se recibieron datos de la IA");
    }

    const data = JSON.parse(jsonText);

    return {
      success: true,
      data: {
        ...data,
        sourceUrl: url,
        imageUrl: data.imageUrl || `https://picsum.photos/seed/${Math.random()}/800/600`
      }
    };

  } catch (error) {
    console.error("Gemini Import Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Error al procesar la receta"
    };
  }
};