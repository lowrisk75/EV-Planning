
import React, { useState } from 'react';
import { ItineraryResponse, RouteStep } from '../types';
import { MapPin, Leaf, Clock, BatteryCharging, ExternalLink, Zap, ArrowDown, Thermometer, Share2, Map as MapIcon, Navigation, ArrowLeft, Edit3, AlertTriangle, Wallet, PiggyBank, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

interface Props {
  result: ItineraryResponse;
  onReset: () => void;
}

export const ResultsView: React.FC<Props> = ({ result, onReset }) => {
  const { data, groundingMetadata } = result;
  const [selectedSpeed, setSelectedSpeed] = useState<number | null>(null);

  // Fallback if JSON parsing failed
  if (!data) {
     return (
         <div className="max-w-2xl mx-auto p-8 mt-10 bg-white rounded-2xl shadow-lg border border-slate-100 text-center">
             <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                 <AlertTriangle size={32} className="text-red-500" />
             </div>
             <h2 className="text-2xl font-bold text-slate-800 mb-3">Calculation Issue</h2>
             <p className="text-slate-600 mb-6 leading-relaxed">
                We couldn't generate a structured itinerary. This usually happens if the location is ambiguous or driving directions couldn't be retrieved.
             </p>
             
             <div className="bg-slate-50 rounded-xl p-4 text-left text-sm text-slate-600 font-mono overflow-auto max-h-60 mb-6 border border-slate-200">
                <div className="font-bold text-xs uppercase text-slate-400 mb-2">AI Response Log:</div>
                {result.rawText}
             </div>
             
             <button 
                onClick={onReset} 
                className="px-8 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 font-medium transition-shadow shadow-lg shadow-slate-200"
             >
                Edit Locations & Try Again
             </button>
         </div>
     )
  }

  const { route, scenarios, summary, weatherAnalysis, costs } = data;
  const chunks = groundingMetadata?.groundingChunks || [];

  // Helper to find map link for a step
  const getMapLink = (step: RouteStep) => {
     // Try to find a matching chunk
     const chunk = chunks.find(c => {
         const title = c.web?.title || (c as any).maps?.title;
         return title && step.locationName.includes(title);
     });
     const uri = chunk?.web?.uri || (chunk as any)?.maps?.uri;
     if (uri) return uri;
     
     // Fallback to search query
     return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(step.locationName)}`;
  };

  const fullRouteLink = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(route[0].locationName)}&destination=${encodeURIComponent(route[route.length-1].locationName)}&waypoints=${route.slice(1, -1).map(s => encodeURIComponent(s.locationName)).join('|')}`;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-20">
      
      {/* Action Bar */}
      <div className="flex items-center justify-between">
          <button 
            onClick={onReset} 
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium transition-colors px-3 py-2 rounded-lg hover:bg-slate-100"
          >
             <ArrowLeft size={20} />
             <span>Edit Trip Details</span>
          </button>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* 1. CO2 Saved */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow">
             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Leaf size={64} className="text-emerald-500" />
             </div>
             <div className="flex justify-between items-start mb-3">
                 <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Net Impact</span>
                 <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                     <Leaf size={20} />
                 </div>
             </div>
             <div>
                <div className="text-3xl font-extrabold text-slate-900">{summary.totalCo2SavedKg} <span className="text-lg text-slate-400 font-medium">kg</span></div>
                <div className="text-xs font-medium text-emerald-600 mt-1">CO₂ Saved vs Gas</div>
             </div>
          </div>
          
          {/* 2. Estimated Cost */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow">
             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Wallet size={64} className="text-indigo-500" />
             </div>
             <div className="flex justify-between items-start mb-3">
                 <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Est. Cost</span>
                 <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                    <Wallet size={20} />
                 </div>
             </div>
             <div>
                <div className="text-3xl font-extrabold text-slate-900">
                    {costs?.totalEstimatedCost ? costs.totalEstimatedCost.toFixed(0) : '--'} <span className="text-lg text-slate-400 font-medium">{costs?.currency || 'EUR'}</span>
                </div>
                <div className="text-xs font-medium text-indigo-600 mt-1 flex gap-1">
                    <span>{(costs?.tollCost || 0).toFixed(0)} Tolls</span>
                    <span className="text-indigo-300">|</span>
                    <span>{(costs?.chargingCost || 0).toFixed(0)} Charge</span>
                </div>
             </div>
          </div>

          {/* 3. Distance */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow">
             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <MapIcon size={64} className="text-blue-500" />
             </div>
             <div className="flex justify-between items-start mb-3">
                 <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Distance</span>
                 <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                    <MapIcon size={20} />
                 </div>
             </div>
             <div>
                <div className="text-3xl font-extrabold text-slate-900">{summary.totalDistanceKm} <span className="text-lg text-slate-400 font-medium">km</span></div>
                <div className="text-xs font-medium text-blue-600 mt-1">Total One-Way</div>
             </div>
          </div>

          {/* 4. Duration */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow">
             <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Clock size={64} className="text-amber-500" />
             </div>
             <div className="flex justify-between items-start mb-3">
                 <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Duration</span>
                 <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                    <Clock size={20} />
                 </div>
             </div>
             <div>
                <div className="text-3xl font-extrabold text-slate-900">{summary.totalDurationHours} <span className="text-lg text-slate-400 font-medium">hrs</span></div>
                <div className="text-xs font-medium text-amber-600 mt-1">Drive + Charge</div>
             </div>
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Itinerary Visualization */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                 <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Navigation size={20} className="text-emerald-500" />
                    Trip Timeline
                 </h3>
                 <a 
                    href={fullRouteLink} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-2 text-sm text-blue-600 font-medium hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                 >
                    Open in Maps <Share2 size={14} />
                 </a>
              </div>
              
              <div className="p-6 relative">
                 {/* Vertical Line */}
                 <div className="absolute left-[2.25rem] top-8 bottom-8 w-0.5 bg-slate-200 z-0"></div>

                 <div className="space-y-0">
                    {route.map((step, idx) => {
                        const isLast = idx === route.length - 1;
                        let Icon = MapPin;
                        let colorClass = "bg-slate-100 text-slate-500 border-slate-300";
                        
                        if (step.type === 'start') {
                            colorClass = "bg-emerald-100 text-emerald-600 border-emerald-300 shadow-emerald-100";
                            Icon = MapIcon;
                        } else if (step.type === 'charge') {
                            colorClass = "bg-amber-100 text-amber-600 border-amber-300 shadow-amber-100";
                            Icon = Zap;
                        } else if (step.type === 'end') {
                            colorClass = "bg-red-100 text-red-600 border-red-300 shadow-red-100";
                            Icon = MapPin;
                        }

                        return (
                            <div key={idx} className="relative z-10 flex gap-5 pb-10 last:pb-0 group">
                                <div className={`flex-shrink-0 w-10 h-10 rounded-full border-2 flex items-center justify-center shadow-sm ${colorClass} bg-white transition-transform group-hover:scale-110`}>
                                    <Icon size={18} />
                                </div>
                                
                                <div className="flex-1 pt-0.5">
                                    <div className="flex justify-between items-start flex-wrap gap-2">
                                        <h4 className="font-bold text-slate-900 text-lg leading-tight group-hover:text-blue-600 transition-colors">
                                            <a href={getMapLink(step)} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:underline decoration-blue-300 underline-offset-4">
                                                {step.locationName}
                                                {step.type === 'charge' && <ExternalLink size={14} className="text-slate-400" />}
                                            </a>
                                        </h4>
                                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                                            step.arrivalCharge < 20 ? 'bg-red-50 text-red-600 border-red-100' : 'bg-slate-100 text-slate-600 border-slate-200'
                                        }`}>
                                            {step.arrivalCharge}% Arr
                                        </span>
                                    </div>
                                    
                                    {step.description && (
                                        <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">{step.description}</p>
                                    )}

                                    {step.type === 'charge' && (
                                        <div className="mt-3 bg-amber-50/50 border border-amber-100 rounded-xl p-4 space-y-3">
                                            <div className="flex items-center gap-2 text-amber-900 font-medium">
                                                <BatteryCharging size={18} className="text-amber-600" />
                                                <span>Target Charge: {step.targetCharge}%</span>
                                                <span className="text-slate-400">•</span>
                                                <span className="text-amber-700">{step.chargeTime} min stop</span>
                                            </div>
                                            {step.amenitiesFound && step.amenitiesFound.length > 0 && (
                                                <div className="flex flex-wrap gap-2">
                                                    {step.amenitiesFound.map((am, i) => (
                                                        <span key={i} className="px-2.5 py-1 bg-white text-slate-600 text-xs font-medium rounded-md border border-amber-100 shadow-sm">
                                                            {am}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!isLast && (
                                        <div className="mt-3 text-xs text-slate-400 font-semibold uppercase tracking-wide flex items-center gap-2 pl-1">
                                            <ArrowDown size={12} />
                                            <span>{step.distanceSegment} km drive</span>
                                            <span className="text-slate-300">|</span>
                                            <span>{step.timeSegment} min</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                 </div>
              </div>
           </div>
        </div>

        {/* Sidebar: Comparison & Actions */}
        <div className="space-y-6">
           
           {/* Toll Free Option */}
           {costs && costs.tollFreeOption && (
               <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white p-6 rounded-2xl shadow-lg">
                   <div className="flex items-center gap-3 mb-4">
                       <div className="p-2 bg-white/10 rounded-lg"><PiggyBank size={20} className="text-emerald-400"/></div>
                       <div>
                           <h4 className="font-bold text-lg leading-none">Avoid Tolls?</h4>
                           <span className="text-slate-400 text-xs">Alternative Route Analysis</span>
                       </div>
                   </div>
                   <div className="flex items-center justify-between mb-4">
                       <div>
                           <div className="text-2xl font-bold text-emerald-400">Save {costs.tollFreeOption.tollSavings} {costs.currency}</div>
                           <div className="text-slate-400 text-xs">Toll fees only</div>
                       </div>
                       <div className="text-right">
                           <div className="text-xl font-bold text-amber-400">+{costs.tollFreeOption.durationAddedMinutes} min</div>
                           <div className="text-slate-400 text-xs">Extra driving time</div>
                       </div>
                   </div>
                   <div className="w-full bg-white/10 rounded-lg p-3 text-center text-xs text-slate-300">
                       Typically adds {costs.tollFreeOption.distanceDiffKm} km of distance via secondary roads.
                   </div>
               </div>
           )}

           {/* Speed Scenarios Chart */}
           {scenarios && scenarios.length > 0 && (
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-6">Speed vs Time Analysis</h4>
                <div className="h-64 w-full font-sans text-xs">
                   <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={scenarios} 
                        layout="vertical"
                        margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                        barGap={4}
                      >
                        <XAxis type="number" hide />
                        <YAxis 
                            dataKey="speed" 
                            type="category" 
                            width={40} 
                            tickFormatter={(val) => `${val}`} 
                            tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}}
                        />
                        <Tooltip 
                            cursor={{fill: 'transparent'}}
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        />
                        <Legend wrapperStyle={{paddingTop: '20px', fontSize: '12px'}}/>
                        <Bar dataKey="drivingDurationHours" name="Driving (hrs)" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} barSize={20} />
                        <Bar dataKey="chargingDurationHours" name="Charging (hrs)" stackId="a" fill="#f59e0b" radius={[0, 6, 6, 0]} barSize={20} />
                      </BarChart>
                   </ResponsiveContainer>
                </div>
                <div className="mt-6 space-y-3">
                    {scenarios.map(s => (
                        <div key={s.speed} className="flex justify-between items-center text-sm bg-slate-50 p-2 rounded-lg">
                            <span className="font-bold text-slate-700">{s.speed} km/h</span>
                            <span className="text-slate-600 font-mono text-xs">{s.totalDurationHours}h total <span className="text-slate-300">|</span> {s.energyConsumptionKWh} kWh</span>
                        </div>
                    ))}
                </div>
             </div>
           )}

           {/* Export Actions */}
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h4 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
                  <Navigation size={20} className="text-indigo-500"/>
                  Start Navigation
              </h4>
              <div className="space-y-3">
                  <a 
                    href={fullRouteLink}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-center text-white font-medium transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 group"
                  >
                    <MapIcon size={18} className="group-hover:scale-110 transition-transform"/> 
                    Open Google Maps
                  </a>
                  <a 
                    href={`https://waze.com/ul?q=${encodeURIComponent(route[route.length-1].locationName)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-full py-3.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-center font-medium transition-colors flex items-center justify-center gap-2"
                  >
                     <Navigation size={18} /> Waze (Dest Only)
                  </a>
                  <p className="text-xs text-slate-400 text-center mt-2">
                      *Waze does not support multi-stop imports via web link.
                  </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
