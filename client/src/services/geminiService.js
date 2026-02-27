import { GoogleGenerativeAI } from "@google/generative-ai";
import { mockDb } from "./mockDb";

const apiKey = process.env.API_KEY || ''; // Ensure you configure VITE_API_KEY in .env
let ai = null;

if (apiKey) {
  try {
    ai = new GoogleGenerativeAI(apiKey);
  } catch (e) {
    console.error("Critical: Failed to initialize Gemini Client.", e);
  }
} else {
  console.warn("Gemini API Key is missing. AI features will be unavailable.");
}

let chatSession = null;

export const generateSymptomSummary = async (symptoms) => {
  if (!ai) return "AI Summary Unavailable (Config Error).";

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    const result = await model.generateContent(`You are a medical pre-screening assistant. Summarize the following patient symptoms into a concise, professional clinical note (max 50 words). Symptoms: "${symptoms}"`);
    const response = await result.response;
    return response.text() || "Could not generate summary.";
  } catch (error) {
    console.error("AI Generation Error:", error);
    return "Summary temporarily unavailable.";
  }
};

export const startGlobalSession = async (user) => {
  if (!ai) return;

  const deepContext = await mockDb.getDeepContext(user);

  const systemInstruction = `
  You are DocSpot AI, an advanced medical ecosystem assistant.
  Your goal is to help users efficiently using their specific role-based data.
  CORE RULES:
  1. **Strict Data Privacy**: You only know what is in the CONTEXT below. Do not hallucinate private data.
  2. **Booking Assistant**: If a patient wants to book, guide them to pick a doctor, date, and time. 
     - Once you have Doctor Name, Date (YYYY-MM-DD), Time, and Reason, append the BOOKING ACTION string.
     - Booking Action Format: $$BOOKING_ACTION$$ {"type": "BOOKING_PROPOSAL", "doctorId": "ID", "doctorName": "NAME", "date": "YYYY-MM-DD", "time": "HH:MM", "reason": "REASON"}
  3. **Tone**: Professional, empathetic, and concise.
  
  REAL-TIME DATABASE CONTEXT:
  ${deepContext}
  `;

  try {
    const model = ai.getGenerativeModel({
      model: 'gemini-2.0-flash-exp',
      systemInstruction: systemInstruction
    });
    chatSession = model.startChat({
      history: []
    });
  } catch (error) {
    console.error("Failed to start global session:", error);
    chatSession = null;
  }
};

export const sendGlobalMessage = async (text) => {
  if (!ai) return "I am currently offline due to a configuration issue (Missing API Key).";

  if (!chatSession) {
    return "Connection refreshed. Please try asking again.";
  }

  try {
    const result = await chatSession.sendMessage(text);
    const response = await result.response;
    return response.text() || "I didn't understand that.";
  } catch (error) {
    console.error("Chat Error:", error);
    return "I'm having trouble connecting to the network right now. Please try again.";
  }
};