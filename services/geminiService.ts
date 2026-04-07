
import { GoogleGenAI, Type } from "@google/genai";
import { CountryData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCountryIntelligence = async (countryName: string): Promise<CountryData> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Provide detailed demographic, economic, and geographic information about the country: ${countryName}. 
    Additionally, search for and provide exactly the 10 latest and most significant news headlines/events from this country from the last few weeks.
    Focus on accuracy for capital, population, gender ratios (normalize to percentages), religion percentages, world GDP/economic ranking, and major natural resources with global production ranks.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          capital: { type: Type.STRING },
          borderingCountries: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          population: { type: Type.NUMBER },
          genderRatio: {
            type: Type.OBJECT,
            properties: {
              men: { type: Type.NUMBER, description: "Percentage of male population" },
              women: { type: Type.NUMBER, description: "Percentage of female population" }
            },
            required: ["men", "women"]
          },
          religions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                percentage: { type: Type.NUMBER }
              },
              required: ["name", "percentage"]
            }
          },
          economicRanking: { type: Type.NUMBER, description: "World GDP ranking (nominal)" },
          resources: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                rank: { type: Type.NUMBER, description: "Global production rank" },
                description: { type: Type.STRING }
              },
              required: ["name", "rank", "description"]
            }
          },
          news: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                source: { type: Type.STRING }
              },
              required: ["title", "summary", "source"]
            },
            description: "10 latest news headlines with a brief summary"
          },
          funFact: { type: Type.STRING }
        },
        required: ["name", "capital", "population", "genderRatio", "religions", "economicRanking", "resources", "news"]
      }
    }
  });

  if (!response.text) {
    throw new Error("No data returned from AI");
  }

  const data = JSON.parse(response.text.trim()) as CountryData;
  
  // Extract grounding chunks if available
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.map(chunk => chunk.web)
    ?.filter(web => web && web.uri && web.title)
    ?.map(web => ({ title: web.title, uri: web.uri })) || [];

  return {
    ...data,
    sources
  };
};
