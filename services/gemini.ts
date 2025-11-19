
import { GoogleGenAI } from "@google/genai";
import { CarProfile, TripSettings, ItineraryResponse, ItineraryData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to extract JSON from potential Markdown formatting
const extractJSON = (text: string): any => {
  try {
    // 1. Try finding a JSON code block first
    const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (codeBlockMatch) {
      return JSON.parse(codeBlockMatch[1]);
    }
    
    // 2. Try finding the first '{' and last '}' to capture the object
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const potentialJson = text.substring(firstBrace, lastBrace + 1);
      return JSON.parse(potentialJson);
    }

    return null;
  } catch (e) {
    console.error("JSON Parse Error:", e);
    return null;
  }
};

export const searchCarSpecs = async (modelName: string): Promise<Partial<CarProfile>> => {
  const modelId = "gemini-2.5-flash";
  
  // Clean up the model name for better search results
  const prompt = `
    I need the technical specifications for the electric vehicle: "${modelName}".
    
    **Instructions:**
    1.  **Infer Manufacturer:** If the input is just "Zoe", "Model 3", etc., infer the full name (e.g., "Renault Zoe", "Tesla Model 3"). Handle colloquial names like "Zoe 50 r110" -> "Renault Zoe R110 Z.E. 50".
    2.  **Search:** Use Google Search to find the *exact* battery size (usable kWh) and average consumption (Wh/km).
    3.  **Fail Gracefully:** If exact data is missing, infer reasonable defaults based on the vehicle class.
    4.  **Output:** Return ONLY a valid JSON object.
    
    Example JSON:
    {
      "model": "Renault Zoe R110 Z.E. 50",
      "batteryCapacity": 52,
      "consumption": 165,
      "plugType": "CCS2",
      "maxChargePower": 50
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });
    
    const text = response.text;
    if (!text) throw new Error("No data returned from Gemini");

    const data = extractJSON(text);
    if (!data) throw new Error("Could not parse JSON from car search response");

    return data;
  } catch (e) {
    console.error("Car search failed", e);
    throw e;
  }
};

export const planEVItinerary = async (
  car: CarProfile,
  trip: TripSettings
): Promise<ItineraryResponse> => {
  const modelId = "gemini-2.5-flash";
  const departureDate = new Date(trip.departureTime).toLocaleString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric' 
  });

  // Prompt optimized for robustness against tool failures and accurate estimation
  const prompt = `
    You are an expert EV Trip Planner and Navigation Specialist. Create a highly detailed JSON itinerary for a trip from "${trip.origin}" to "${trip.destination}".

    **Context:**
    - Date: ${departureDate}
    - Vehicle: ${car.model} (Bat: ${car.batteryCapacity}kWh, Eff: ${car.consumption}Wh/km, MaxCharge: ${car.maxChargePower}kW)
    - Settings: Start ${trip.currentCharge}%, End >${trip.targetArrivalCharge}%, Speed ${trip.preferredSpeed}km/h
    - Weather: ${trip.weather} (${trip.temperature}°C)
    - Amenities: ${trip.amenities.join(", ")}

    **CORE INSTRUCTIONS:**

    1.  **STRICT GEOCODING:** 
        -   Use Google Maps to find coordinates.
        -   Resolve "Origin" and "Destination" carefully. If the user provided a city name in the street field (e.g., "rue Bernard Reze"), prioritize the city ("Rezé") over general matches.

    2.  **ROUTE & TOPOGRAPHY:**
        -   Calculate driving distance and duration.
        -   Analyze topography: Is the route flat, hilly, or mountainous? Adjust energy consumption accordingly (+10-20% for mountains).
        -   **FALLBACK:** If Google Maps fails to return a route, **ESTIMATE** distance (straight line * 1.35) and duration. DO NOT FAIL.

    3.  **COST ESTIMATION (NEW):**
        -   **Tolls:** Estimate the cost of highway tolls for this route (e.g., French Autoroutes, US Turnpikes).
        -   **Charging Cost:** Estimate charging cost based on regional averages (e.g., €0.55/kWh DCFC, €0.30/kWh AC). Try to select charging networks with better value if possible.
        -   **Avoid Tolls Comparison:** Estimate what happens if we avoid tolls: How much longer does it take? How much money is saved?

    4.  **PHYSICS CALCULATION:**
        -   Range = (Battery kWh * %Used) / (Efficiency Wh/km * WeatherFactor * SpeedFactor * TopographyFactor).
        -   Charging Time = (Needed kWh) / (Average Curve Power kW). *Note: Assume 10-80% takes longer than linear math.*

    **Output Format (JSON ONLY):**
    Return a single valid JSON object.
    {
      "route": [
        {
          "type": "start",
          "locationName": "Resolved Full Address",
          "distanceSegment": 0, 
          "timeSegment": 0,
          "arrivalCharge": ${trip.currentCharge},
          "description": "Departing [City] towards [Direction]. Terrain is [Flat/Hilly]."
        },
        {
          "type": "charge",
          "locationName": "Station Name (Network)",
          "distanceSegment": 150,
          "timeSegment": 120,
          "arrivalCharge": 10,
          "targetCharge": 80,
          "chargeTime": 35,
          "amenitiesFound": ["Food"],
          "description": "Stop at [Network]. Estimated cost: ~15 EUR. [Amenities] nearby."
        },
        {
          "type": "end",
          "locationName": "Destination Address",
          "distanceSegment": 50,
          "timeSegment": 40,
          "arrivalCharge": 45,
          "description": "Arrive at destination."
        }
      ],
      "scenarios": [
        { "speed": 100, "totalDurationHours": 5.5, "drivingDurationHours": 5.0, "chargingDurationHours": 0.5, "stopCount": 1, "energyConsumptionKWh": 40 },
        { "speed": 110, "totalDurationHours": 5.0, "drivingDurationHours": 4.5, "chargingDurationHours": 0.5, "stopCount": 1, "energyConsumptionKWh": 45 },
        { "speed": 130, "totalDurationHours": 4.8, "drivingDurationHours": 3.8, "chargingDurationHours": 1.0, "stopCount": 2, "energyConsumptionKWh": 60 }
      ],
      "weatherAnalysis": "Sunny conditions perfect for driving.",
      "costs": {
        "currency": "EUR",
        "totalEstimatedCost": 45.50,
        "tollCost": 25.50,
        "chargingCost": 20.00,
        "tollFreeOption": {
            "durationAddedMinutes": 45,
            "tollSavings": 25.50,
            "distanceDiffKm": 15
        }
      },
      "summary": {
        "totalDistanceKm": 300,
        "totalDurationHours": 4.5,
        "totalCo2SavedKg": 25
      }
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });

    const candidate = response.candidates?.[0];
    const text = candidate?.content?.parts?.[0]?.text;
    const groundingMetadata = candidate?.groundingMetadata;

    let data: ItineraryData | undefined;
    
    if (text) {
       data = extractJSON(text);
    }

    return {
      data,
      rawText: text || "No text generated by model.",
      groundingMetadata
    };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to communicate with Gemini API");
  }
};
