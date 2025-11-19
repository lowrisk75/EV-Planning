
import React, { useState } from 'react';
import { CarProfile } from '../types';
import { PLUG_TYPES, POPULAR_EVS } from '../constants';
import { searchCarSpecs } from '../services/gemini';
import { Zap, Battery, Plug, Activity, Search, Loader2, CarFront, Check } from 'lucide-react';

interface Props {
  car: CarProfile;
  onChange: (car: CarProfile) => void;
}

export const CarForm: React.FC<Props> = ({ car, onChange }) => {
  const [isSearching, setIsSearching] = useState(false);
  const [searchSuccess, setSearchSuccess] = useState(false);

  const handleChange = (field: keyof CarProfile, value: string | number) => {
    onChange({ ...car, [field]: value });
    setSearchSuccess(false);
  };

  const handleAutoFill = async () => {
    if (!car.model) return;
    setIsSearching(true);
    setSearchSuccess(false);
    try {
        const specs = await searchCarSpecs(car.model);
        onChange({
            ...car,
            // Only update if found, otherwise keep existing (or default)
            batteryCapacity: specs.batteryCapacity || car.batteryCapacity,
            consumption: specs.consumption || car.consumption,
            plugType: specs.plugType || car.plugType,
            maxChargePower: specs.maxChargePower || car.maxChargePower,
            model: specs.model || car.model // Update model name if refined by API
        });
        setSearchSuccess(true);
        setTimeout(() => setSearchSuccess(false), 3000);
    } catch (e: any) {
        console.error("Auto-fill error:", e);
        alert(`Could not find specs for "${car.model}". Please enter manually. Error: ${e.message || 'Unknown'}`);
    } finally {
        setIsSearching(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg shadow-slate-100 border border-slate-100 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
      
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <CarFront className="text-indigo-500" size={24} />
            Vehicle Profile
        </h2>
        <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Step 1</div>
      </div>
      
      <div className="space-y-5">
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Car Model</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-3.5 text-slate-400" size={18} />
                <input
                    type="text"
                    value={car.model}
                    list="ev-models"
                    onChange={(e) => handleChange('model', e.target.value)}
                    placeholder="e.g. Tesla Model 3, Zoe 50"
                    className="w-full pl-10 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-slate-800 placeholder:text-slate-400"
                />
                <datalist id="ev-models">
                  {POPULAR_EVS.map(ev => (
                    <option key={ev} value={ev} />
                  ))}
                </datalist>
            </div>
            <button
                onClick={handleAutoFill}
                disabled={!car.model || isSearching}
                className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 font-semibold text-sm whitespace-nowrap ${
                    searchSuccess 
                    ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' 
                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                } disabled:opacity-50 disabled:cursor-not-allowed ${
                    car.model && !searchSuccess && !isSearching ? 'animate-pulse ring-2 ring-indigo-200 ring-offset-1' : ''
                }`}
                title="Search for battery specs"
            >
                {isSearching ? (
                    <Loader2 className="animate-spin" size={16} />
                ) : searchSuccess ? (
                    <Check size={16} />
                ) : (
                    <Zap size={16} fill="currentColor" />
                )}
                <span className="hidden sm:inline">{searchSuccess ? 'Updated!' : 'Auto-fill'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 flex items-center gap-1">
                <Battery size={14} /> Battery (kWh)
            </label>
            <input
                type="number"
                value={car.batteryCapacity || ''}
                onChange={(e) => handleChange('batteryCapacity', Number(e.target.value))}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-800"
            />
            </div>

            <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 flex items-center gap-1">
                <Activity size={14} /> Efficiency (Wh/km)
            </label>
            <input
                type="number"
                value={car.consumption || ''}
                onChange={(e) => handleChange('consumption', Number(e.target.value))}
                placeholder="Avg 150-200"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-800"
            />
            </div>

            <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 flex items-center gap-1">
                <Plug size={14} /> Connector
            </label>
            <select
                value={car.plugType}
                onChange={(e) => handleChange('plugType', e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-800"
            >
                {PLUG_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
                ))}
            </select>
            </div>

            <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 flex items-center gap-1">
                <Zap size={14} /> Max Charge (kW)
            </label>
            <input
                type="number"
                value={car.maxChargePower || ''}
                onChange={(e) => handleChange('maxChargePower', Number(e.target.value))}
                placeholder="e.g. 150"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-800"
            />
            </div>
        </div>
      </div>
    </div>
  );
};
