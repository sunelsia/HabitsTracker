import { GoogleGenAI } from "@google/genai";
import { Task } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateMorningSummary(tasks: Task[]) {
  const taskListShort = tasks
    .filter(t => !t.completed)
    .map(t => `${t.time} - ${t.title}`)
    .join(', ');

  const prompt = `Tu es un assistant personnel bienveillant. 
  Il est 7h00 du matin. Voici la liste des tâches de l'utilisateur pour aujourd'hui : ${taskListShort}. 
  Rédige un court message (maximum 3 phrases) pour le réveiller avec énergie et lui donner un aperçu motivant de sa journée. 
  Sois chaleureux. Réponds en français.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Bonjour ! C'est une belle journée pour accomplir vos objectifs.";
  } catch (error) {
    console.error("Gemini API error:", error);
    return "Bonjour ! Prêt pour une nouvelle journée productive ?";
  }
}
