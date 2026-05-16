import { GoogleGenAI } from "@google/genai";

declare global {
  // eslint-disable-next-line no-var
  var __aura_gemini__: GoogleGenAI | undefined;
}

function create() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  return new GoogleGenAI({ apiKey });
}

export const gemini =
  globalThis.__aura_gemini__ ?? (globalThis.__aura_gemini__ = create());

export const MODEL = "gemini-2.5-flash";
