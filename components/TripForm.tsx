
import React, { useState } from 'react';
import { TripSettings } from '../types';
import { WEATHER_OPTIONS, AMENITY_OPTIONS, SPEEDS } from '../constants';
import { MapPin, CloudRain, Navigation, CheckCircle2, Locate, Thermometer, Gauge, ArrowUpDown, CalendarClock } from 'lucide-react';

interface Props {
  trip: TripSettings;
  onChange: (trip: TripSettings) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

export const TripForm: React.FC<Props> = ({ trip, onChange, onGenerate, isLoading }) => {
  const [useCurrentLoc, setUseCurrentLoc] = useState(false);

  const handleChange = (field: keyof TripSettings, value: any) => {
    onChange({ ...trip, [field]: value });
  };

  const toggleAmenity = (id: string) => {
    const current = trip.amenities;
    if (current.includes(id)) {
      handleChange('amenities', current.filter(a => a !== id));
    } else {
      handleChange('amenities', [...current, id]);
    }
  };

  const handleCurrentLocation = () => {
    setUseCurrentLoc(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          handleChange('origin', `${position.coords.latitude}, ${position.coords.longitude}`);
          setUseCurrentLoc(false);
        },
        (error) => {
          console.error("Error getting location", error);
          setUseCurrentLoc(false);
          alert("Could not get location. Please enter manually.");
        }
      );
    }
  };

  const swapLocations = () => {
      const temp = trip.origin;
      handleChange('origin', trip.destination);
      handleChange('destination', temp);
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg shadow-slate-100 border border-slate-100 h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Navigation className="text-emerald-500" size={24} />
            Trip Details
        </h2>
        <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Step 2</div>
      </div>

      <div className="relative space-y-4 mb-6">
        {/* Origin */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Origin</label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <div className="w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100"></div>
            </div>
            <input
              type="text"
              name="origin"
              autoComplete="shipping street-address"
              value={trip.origin}
              onChange={(e) => handleChange('origin', e.target.value)}
              placeholder="Street, City, Zip (Specific is better)"
              className="w-full pl-9 pr-12 p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-slate-800 placeholder:text-slate-400 font-medium"
            />
             <button 
              onClick={handleCurrentLocation}
              className="absolute right-2 top-2 bottom-2 px-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors flex items-center gap-1 text-xs font-semibold"
              title="Use Current Location"
             >
                <Locate size={16} className={useCurrentLoc ? "animate-pulse text-emerald-500" : ""} />
                <span className="hidden sm:inline">My Loc</span>
             </button>
          </div>
        </div>

        {/* Swap Button */}
        <div className="absolute left-8 top-[44%] -translate-x-1/2 z-10 hidden sm:block">
            <button 
                onClick={swapLocations}
                className="bg-white border border-slate-200 p-1.5 rounded-full shadow-sm hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors"
                title="Swap locations"
            >
                <ArrowUpDown size={14} />
            </button>
        </div>
        <div className="flex justify-center sm:hidden">
             <button onClick={swapLocations} className="p-2 text-slate-400"><ArrowUpDown size={16}/></button>
        </div>

        {/* Destination */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Destination</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <div className="w-2 h-2 rounded-full bg-red-500 ring-4 ring-red-100"></div>
            </div>
            <input
              type="text"
              name="destination"
              autoComplete="shipping street-address"
              value={trip.destination}
              onChange={(e) => handleChange('destination', e.target.value)}
              placeholder="Street, City, Zip"
              className="w-full pl-9 p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all text-slate-800 placeholder:text-slate-400 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Time & Battery Params */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
         <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 flex items-center gap-1">
                <CalendarClock size={14} /> Departure Time
            </label>
            <input
                type="datetime-local"
                value={trip.departureTime}
                onChange={(e) => handleChange('departureTime', e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800"
            />
         </div>
         <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Start Charge</label>
            <div className="relative">
                <input
                    type="number"
                    min="1" max="100"
                    value={trip.currentCharge}
                    onChange={(e) => handleChange('currentCharge', Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800"
                />
                <span className="absolute right-4 top-3.5 text-slate-400 text-sm font-medium">%</span>
            </div>
         </div>
         <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Min Arrival</label>
            <div className="relative">
                <input
                    type="number"
                    min="1" max="100"
                    value={trip.targetArrivalCharge}
                    onChange={(e) => handleChange('targetArrivalCharge', Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-800"
                />
                <span className="absolute right-4 top-3.5 text-slate-400 text-sm font-medium">%</span>
            </div>
         </div>
      </div>

      {/* Conditions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 flex items-center gap-1">
                <CloudRain size={12} /> Weather
            </label>
            <select
                value={trip.weather}
                onChange={(e) => handleChange('weather', e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium text-slate-700"
            >
                {WEATHER_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>
        </div>
        <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 flex items-center gap-1">
                <Thermometer size={12} /> Temp ({trip.temperature}°C)
            </label>
            <div className="h-[46px] flex items-center px-2 bg-slate-50 border border-slate-200 rounded-xl">
                 <input 
                    type="range" 
                    min="-20" 
                    max="45" 
                    value={trip.temperature} 
                    onChange={(e) => handleChange('temperature', Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
            </div>
        </div>
        <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 flex items-center gap-1">
                <Gauge size={12} /> Speed
            </label>
            <select
                value={trip.preferredSpeed}
                onChange={(e) => handleChange('preferredSpeed', Number(e.target.value))}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium text-slate-700"
            >
                {SPEEDS.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                ))}
            </select>
        </div>
      </div>

      {/* Amenities */}
      <div className="mb-8">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3 block ml-1">
            Amenities near charger
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {AMENITY_OPTIONS.map(option => {
                const isSelected = trip.amenities.includes(option.id);
                return (
                    <button
                        key={option.id}
                        onClick={() => toggleAmenity(option.id)}
                        className={`relative p-3 rounded-xl text-sm flex flex-col items-center justify-center gap-2 border-2 transition-all h-24 ${
                            isSelected 
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm' 
                            : 'bg-slate-50 border-transparent text-slate-500 hover:bg-slate-100 hover:border-slate-200'
                        }`}
                    >
                        <span className="text-2xl">{option.icon}</span>
                        <span className="font-semibold text-xs text-center leading-tight">{option.label}</span>
                        {isSelected && (
                            <div className="absolute top-2 right-2 text-emerald-500">
                                <CheckCircle2 size={14} strokeWidth={3} />
                            </div>
                        )}
                    </button>
                )
            })}
        </div>
      </div>

      <button
        onClick={onGenerate}
        disabled={isLoading || !trip.origin || !trip.destination}
        className={`w-full py-4 px-6 rounded-xl font-bold text-white text-lg shadow-xl shadow-emerald-200 transition-all transform hover:-translate-y-0.5 active:translate-y-0 ${
            isLoading 
            ? 'bg-slate-400 cursor-not-allowed shadow-none' 
            : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700'
        }`}
      >
        {isLoading ? (
            <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Calculating Best Route...
            </span>
        ) : (
            "Plan My Trip"
        )}
      </button>
    </div>
  );
};
