import { GoogleGenerativeAI } from "@google/generative-ai";
import "dotenv/config";

async function listModels() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is missing");
    return;
  }
  const genAI = new GoogleGenerativeAI(apiKey, { apiVersion: 'v1' });
  try {
    console.log("Checking gemini-flash-latest with JSON Schema...");
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: "Gera um JSON válido sobre exame com atributos: markers (array de objectos com `name` text)." }] }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });
    console.log("Success with gemini-flash-latest:", result.response.text());
  } catch (e) {
    console.error("Failed with gemini-flash-latest:", e.message);
  }
}

listModels();
