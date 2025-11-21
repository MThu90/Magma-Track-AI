import { GoogleGenAI, Type } from "@google/genai";
import { SeismicEvent, AnalysisReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSeismicAnalysis = async (
  events: SeismicEvent[],
  currentTremorLevel: number
): Promise<AnalysisReport> => {
  
  const prompt = `
    You are a senior Volcanologist at the MagmaTrack observatory monitoring Mount Ignis.
    
    Analyze the following seismic data window (last few minutes of activity).
    Current Background Tremor Amplitude: ${currentTremorLevel.toFixed(2)} (Baseline is ~5.0, >20 is critical).
    
    Recent Seismic Events:
    ${events.length === 0 ? "No discrete events detected." : JSON.stringify(events.map(e => ({
      mag: e.magnitude.toFixed(1),
      depth: `${e.depth.toFixed(1)}km`,
      type: e.type
    })), null, 2)}

    Rules for analysis:
    1. Shallow earthquakes (<5km) indicate magma nearing surface.
    2. High frequency of events indicates increasing pressure.
    3. High tremor amplitude indicates moving fluids (magma/gas).

    Output a JSON object with the analysis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            alertLevel: {
              type: Type.STRING,
              enum: ["NORMAL", "ADVISORY", "WATCH", "WARNING"],
              description: "The USGS Alert Level"
            },
            summary: {
              type: Type.STRING,
              description: "A brief scientific summary of the current activity (max 2 sentences)."
            },
            magmaMovementAssessment: {
              type: Type.STRING,
              description: "Specific assessment of magma depth and movement direction."
            },
            recommendation: {
              type: Type.STRING,
              description: "Actionable advice for local authorities."
            },
            timestamp: {
              type: Type.INTEGER,
              description: "Current timestamp"
            }
          },
          required: ["alertLevel", "summary", "magmaMovementAssessment", "recommendation"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const data = JSON.parse(text);
    return {
      ...data,
      timestamp: Date.now() // Ensure client-side timestamp if model omits or drifts
    };

  } catch (error) {
    console.error("Gemini Analysis Failed", error);
    // Fallback if AI fails
    return {
      alertLevel: 'ADVISORY',
      summary: "Automated analysis unavailable. Manual review required.",
      magmaMovementAssessment: "Data inconclusive due to system error.",
      recommendation: "Maintain current monitoring protocols.",
      timestamp: Date.now()
    };
  }
};