
import { GoogleGenAI, Type } from "@google/genai";
import { Priority } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function suggestPriority(title: string, description: string): Promise<Priority> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Suggest a priority level for the following IT helpdesk ticket. 
      Title: ${title}
      Description: ${description}
      
      Return ONLY one of these values: LOW, MEDIUM, HIGH, URGENT.`,
      config: {
        temperature: 0.1,
        responseMimeType: "text/plain"
      },
    });

    const result = response.text.trim().toUpperCase();
    if (Object.values(Priority).includes(result as Priority)) {
      return result as Priority;
    }
    return Priority.MEDIUM;
  } catch (error) {
    console.error("Gemini Priority Suggestion Error:", error);
    return Priority.MEDIUM;
  }
}

export async function summarizeTicket(description: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Summarize this IT issue in one short sentence: "${description}"`,
      config: {
        maxOutputTokens: 50,
      }
    });
    return response.text.trim();
  } catch (error) {
    return description.substring(0, 50) + "...";
  }
}
