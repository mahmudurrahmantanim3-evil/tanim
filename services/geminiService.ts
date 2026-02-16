
import { GoogleGenAI, Type } from "@google/genai";
import { StudySuggestion, Flashcard, QuizQuestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getMotivationalResponse(userMessage: string, history: { role: 'user' | 'model', text: string }[]): Promise<string> {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: "You are Lumina, a world-class academic mentor and motivational coach. Your goal is to help students overcome procrastination, stay focused, and feel encouraged. Keep responses concise, high-energy, and empathetic. Use occasional study tips. If the user feels overwhelmed, offer a specific actionable micro-step.",
      },
    });

    // We convert our local history format to the chat sendMessage format if needed, 
    // but for simplicity and robustness in this specific environment, we'll use a direct prompt with context.
    const contextPrompt = history.map(h => `${h.role === 'user' ? 'Student' : 'Lumina'}: ${h.text}`).join('\n');
    const finalPrompt = `${contextPrompt}\nStudent: ${userMessage}\nLumina:`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: finalPrompt,
    });

    return response.text || "You've got this! Every small step counts towards your big goal.";
  } catch (error) {
    console.error("Error fetching AI motivation:", error);
    return "I'm here for you! Keep pushing forward, you are doing great.";
  }
}

export async function getAISuggestions(weakSubjects: string[], examDate: string): Promise<StudySuggestion[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Suggest a study plan for a student with an exam on ${examDate}. The student is struggling with: ${weakSubjects.join(', ')}. Return a JSON list of 3-5 specific study block recommendations.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              priority: { type: Type.STRING }
            },
            required: ["title", "description", "priority"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error fetching AI suggestions:", error);
    return [];
  }
}

export async function generateFlashcardsFromNote(noteContent: string): Promise<Flashcard[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Convert the following notes into a set of interactive flashcards (Question and Answer). Notes: ${noteContent}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["question", "answer"]
          }
        }
      }
    });

    const results = JSON.parse(response.text || "[]");
    return results.map((r: any, idx: number) => ({
      ...r,
      id: `fc-${Date.now()}-${idx}`
    }));
  } catch (error) {
    console.error("Error generating flashcards:", error);
    return [];
  }
}

export async function generateQuizFromNote(noteContent: string): Promise<QuizQuestion[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Create a multiple-choice quiz based on these notes. Return 3-5 questions. Notes: ${noteContent}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.STRING }
            },
            required: ["question", "options", "correctAnswer"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error generating quiz:", error);
    return [];
  }
}

export async function generateSummary(noteContent: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Summarize the following study notes in 3 concise bullet points: ${noteContent}`,
    });
    return response.text || "No summary generated.";
  } catch (error) {
    console.error("Error generating summary:", error);
    return "Error generating summary.";
  }
}
