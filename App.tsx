import React, { useState } from 'react';
import { CarProfile, TripSettings, ItineraryResponse, AppState } from './types';
import { CarForm } from './components/CarForm';
import { TripForm } from './components/TripForm';
import { ResultsView } from './components/ResultsView';
import { planEVItinerary } from './services/gemini';
import { Car, Sparkles, Map as MapIcon } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INPUT);
  
  const [car, setCar] = useState<CarProfile>({
    model: '',
    batteryCapacity: 75,
    consumption: 160,
    plugType: 'CCS2',
    maxChargePower: 150
  });

  // Default to current time
  const [trip, setTrip] = useState<TripSettings>({
    origin: '',
    destination: '',
    currentCharge: 90,
    targetArrivalCharge: 20,
    amenities: [],
    weather: 'sunny',
    temperature: 20,
    passengers: 1,
    preferredSpeed: 110,
    departureTime: new Date().toISOString().slice(0, 16)
  });

  const [result, setResult] = useState<ItineraryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setAppState(AppState.LOADING);
    setError(null);
    try {
      const data = await planEVItinerary(car, trip);
      setResult(data);
      setAppState(AppState.RESULT);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate itinerary. Please check your inputs and try again.");
      setAppState(AppState.ERROR);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900 pb-20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 transition-all">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <button 
            onClick={() => setAppState(AppState.INPUT)} 
            className="flex items-center gap-3 hover:opacity-80 transition-opacity focus:outline-none group"
          >
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-2.5 rounded-xl text-white shadow-lg shadow-emerald-100 group-hover:shadow-emerald-200 transition-all">
              <Car size={24} className="transform group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-left">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">EcoRoute</h1>
              <p className="text-xs text-slate-500 font-medium">Smart EV Planner</p>
            </div>
          </button>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-100">
              <Sparkles size={14} />
              <span>Powered by Gemini 2.5</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        {appState === AppState.INPUT && (
           <div className="animate-fade-in-up space-y-10">
             
             {/* Hero Section */}
             <div className="text-center max-w-3xl mx-auto py-8">
                <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                  Plan your next <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-600">electric adventure</span>.
                </h2>
                <p className="text-lg text-slate-600 leading-relaxed">
                  EcoRoute uses advanced AI to analyze your vehicle's range, current weather conditions, and driving speed to craft the perfect itinerary with the best charging stops.
                </p>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Car Profile Column */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="sticky top-24">
                       <CarForm car={car} onChange={setCar} />
                       
                       <div className="mt-6 bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                          <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                            <MapIcon size={18} className="text-indigo-500"/>
                            How it works
                          </h3>
                          <ul className="space-y-3 text-sm text-slate-600">
                             <li className="flex gap-3 items-start">
                               <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">1</span>
                               <span>Enter your EV model to auto-fetch battery specs.</span>
                             </li>
                             <li className="flex gap-3 items-start">
                               <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">2</span>
                               <span>Set your destination and preferred amenities (food, wifi, etc).</span>
                             </li>
                             <li className="flex gap-3 items-start">
                               <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">3</span>
                               <span>Get a smart route with real charging stations and CO₂ savings.</span>
                             </li>
                          </ul>
                       </div>
                    </div>
                </div>

                {/* Trip Details Column */}
                <div className="lg:col-span-7">
                    <TripForm 
                        trip={trip} 
                        onChange={setTrip} 
                        onGenerate={handleGenerate}
                        isLoading={false}
                    />
                </div>
             </div>
           </div>
        )}

        {appState === AppState.LOADING && (
           <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
              <div className="relative w-24 h-24 mb-8">
                 <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                 <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                 <Car className="absolute inset-0 m-auto text-emerald-500" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-2">Optimizing Your Route</h3>
              <div className="text-slate-500 text-center max-w-md space-y-1">
                <p>Analyzing traffic patterns...</p>
                <p>Locating high-speed chargers...</p>
                <p>Calculating weather impact...</p>
              </div>
           </div>
        )}

        {appState === AppState.RESULT && result && (
           <ResultsView result={result} onReset={() => setAppState(AppState.INPUT)} />
        )}

        {appState === AppState.ERROR && (
            <div className="max-w-md mx-auto text-center py-20 animate-fade-in">
                <div className="bg-red-50 text-red-600 p-8 rounded-2xl mb-6 border border-red-100 shadow-sm">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl">⚠️</span>
                    </div>
                    <h3 className="text-lg font-bold mb-2">Something went wrong</h3>
                    <p className="font-medium text-sm opacity-90">{error}</p>
                </div>
                <button 
                    onClick={() => setAppState(AppState.INPUT)}
                    className="px-6 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors font-medium shadow-lg shadow-slate-200"
                >
                    Go Back & Try Again
                </button>
            </div>
        )}
      </main>
    </div>
  );
};

export default App;