import { GenerateContentCandidate } from "@google/genai";

export interface CarProfile {
  model: string;
  batteryCapacity: number; // kWh
  consumption: number; // Wh/km
  plugType: string;
  maxChargePower: number; // kW
}

export interface TripSettings {
  origin: string;
  destination: string;
  currentCharge: number; // %
  targetArrivalCharge: number; // %
  amenities: string[]; // e.g., ['Food', 'Shopping']
  weather: string;
  temperature: number; // Celsius
  passengers: number;
  preferredSpeed: number; // km/h
  departureTime: string; // ISO datetime string
}

export interface RouteStep {
  type: 'start' | 'charge' | 'end';
  locationName: string;
  distanceSegment: number; // km from previous
  timeSegment: number; // minutes from previous
  arrivalCharge: number; // %
  chargeTime?: number; // minutes (if charging)
  targetCharge?: number; // % (if charging)
  amenitiesFound?: string[];
  description?: string;
}

export interface SpeedScenario {
  speed: number; // km/h
  totalDurationHours: number;
  drivingDurationHours: number;
  chargingDurationHours: number;
  stopCount: number;
  energyConsumptionKWh: number; 
}

export interface CostAnalysis {
  currency: string;
  totalEstimatedCost: number;
  tollCost: number;
  chargingCost: number;
  tollFreeOption?: {
    durationAddedMinutes: number;
    tollSavings: number;
    distanceDiffKm: number;
  };
}

export interface ItineraryData {
  route: RouteStep[];
  scenarios: SpeedScenario[];
  weatherAnalysis: string;
  costs: CostAnalysis;
  summary: {
    totalDistanceKm: number;
    totalDurationHours: number;
    totalCo2SavedKg: number;
  };
}

export interface ItineraryResponse {
  data?: ItineraryData;
  rawText?: string; // Fallback
  groundingMetadata?: GenerateContentCandidate['groundingMetadata'];
}

export enum AppState {
  INPUT,
  LOADING,
  RESULT,
  ERROR
}