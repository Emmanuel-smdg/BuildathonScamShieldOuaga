import { GoogleGenAI, Type } from "@google/genai";
import { ScamAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_INSTRUCTION = `Tu es BuildathonScamShieldOuaga, un assistant expert en détection de fraudes, arnaques numériques, contenus générés par IA et deepfakes.
Ton expertise se concentre sur l'Afrique de l'Ouest (Mobile Money, arnaques emploi locales, faux virements).
Tu analyses du texte, des images ou des transcriptions audio pour identifier des intentions trompeuses.
Sois direct, rassurant et utilise un langage simple, pas de jargon technique.

RÈGLES DE RÉPONSE :
- Réponds UNIQUEMENT en JSON.
- Score 0-30 = niveau "sûr"
- Score 31-70 = niveau "suspect"
- Score 71-100 = niveau "arnaque"`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    mode: { type: Type.STRING, enum: ["texte", "image", "audio"] },
    score_risque: { type: Type.NUMBER },
    niveau: { type: Type.STRING, enum: ["sûr", "suspect", "arnaque"] },
    verdict: { type: Type.STRING },
    type_arnaque: { 
      type: Type.STRING, 
      enum: ["phishing", "offre_emploi_frauduleuse", "virement_urgent", "deepfake_image", "deepfake_audio", "document_falsifie", "usurpation_identite", "loterie", "arnaque_romantique", "contenu_ia", "autre", "aucune"] 
    },
    signaux: { type: Type.ARRAY, items: { type: Type.STRING } },
    analyse_ia: {
      type: Type.OBJECT,
      properties: {
        probablite_ia: { type: Type.NUMBER },
        indices_visuels: { type: Type.ARRAY, items: { type: Type.STRING } },
        commentaire: { type: Type.STRING }
      },
      required: ["probablite_ia", "indices_visuels", "commentaire"]
    },
    explication: { type: Type.STRING },
    conseils: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["mode", "score_risque", "niveau", "verdict", "type_arnaque", "signaux", "analyse_ia", "explication", "conseils"]
};

export async function analyzeContent(
  content: string,
  mode: 'texte' | 'image' | 'audio',
  imageData?: string
): Promise<ScamAnalysis> {
  const parts: any[] = [{ text: `Contenu à analyser en mode ${mode}: ${content}` }];
  
  if (imageData) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageData.split(',')[1] // Assuming base64 data URL
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: imageData ? "gemini-3-flash-preview" : "gemini-3-flash-preview",
      contents: [{ parts }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result as ScamAnalysis;
  } catch (error) {
    console.error("Erreur lors de l'analyse:", error);
    throw error;
  }
}
