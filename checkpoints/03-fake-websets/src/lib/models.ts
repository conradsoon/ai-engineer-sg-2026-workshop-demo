import { openai } from "@ai-sdk/openai";
import "./env.js";

export function modelName(): string {
  return process.env.MODEL_NAME || "gpt-4.1";
}

export function workshopModel() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required for live mode. Use snapshot mode without keys.");
  }
  return openai(modelName());
}
