import React, { useState } from 'react';
import { 
  Sliders, 
  MapPin, 
  Wifi, 
  Lock, 
  Save, 
  RefreshCw, 
  CheckCircle2,
  ShieldAlert
} from 'lucide-react';

export default function AdminSettings({ settings, onUpdateSettings }) {
  const [lat, setLat] = useState(settings.centerLat);
  const [lng, setLng] = useState(settings.centerLng);
  const [radius, setRadius] = useState(settings.radiusMeters);
  const [ipRange, setIpRange] = useState(settings.targetIP);
  const [currentToken, setCurrentToken] = useState(settings.dynamicToken);
  const [lastRotated, setLastRotated] = useState(settings.lastTokenRotated);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    
    if (isNaN(lat) || isNaN(lng) || isNaN(radius)) {
      alert("Please enter valid numerical values for Geofence coordinates and radius.");
      return;
    }

    const updated = {
      centerLat: parseFloat(lat),
      centerLng: parseFloat(lng),
      radiusMeters: parseInt(radius, 10),
      targetIP: ipRange,
      dynamicToken: currentToken,
      lastTokenRotated: lastRotated
    };

    onUpdateSettings(updated);
    alert("System Security and Geofencing configuration updated successfully.");
  };

  const handleRotateToken = () => {
    const randomSuffix = Math.floor(Math.random() * 9000) + 1000;
    const newToken = `BIT-MED-${randomSuffix}`;
    setCurrentToken(newToken);
    const newTimestamp = new Date().toISOString();
    setLastRotated(newTimestamp);
    
    const updated = {
      centerLat: parseFloat(lat),
      centerLng: parseFloat(lng),
      radiusMeters: parseInt(radius, 10),
      targetIP: ipRange,
      dynamicToken: newToken,
      lastTokenRotated: newTimestamp
    };
    onUpdateSettings(updated);
    alert(`New Dynamic Verification Token generated: "${newToken}"`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Settings Headline */}
      <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
        <h2 className="text-base font-bold tracking-tight">System Security & Telemetry Controls</h2>
        <p className="text-xs text-zinc-550 dark:text-zinc-400 mt-0.5">Configure spatial geofencing coordinate markers, subnet IP masks and cryptographic handshake keys.</p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        
        {/* Geofence Parameters */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-150 dark:border-zinc-800">
            <MapPin className="h-5 w-5 text-blue-500" />
            <h3 className="text-sm font-bold">BIT Campus Geofence Configuration</h3>
          </div>
          
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            The spatial validation checks if the auditor is physically inside the Medical Center perimeter. Location deviation checks will flag audits submitted from other areas.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <label className="block font-semibold text-zinc-500">Center Latitude</label>
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 font-mono focus:outline-none"
              />
            </div>
            
            <div className="space-y-1">
              <label className="block font-semibold text-zinc-500">Center Longitude</label>
              <input
                type="text"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 font-mono focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-semibold text-zinc-500">Radius Tolerance (Meters)</label>
              <input
                type="number"
                min="10"
                max="500"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Intranet subnet masks */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-150 dark:border-zinc-800">
            <Wifi className="h-5 w-5 text-blue-500" />
            <h3 className="text-sm font-bold">Campus Intranet Subnet Mask</h3>
          </div>
          
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Specify the IP address prefixes allowed for submitting verified audit files. Auditor connections using commercial cellular networks or home Wi-Fi networks will raise security alerts.
          </p>

          <div className="text-xs max-w-sm">
            <label className="block font-semibold text-zinc-500 mb-1.5">Intranet Prefix IP Mask</label>
            <input
              type="text"
              value={ipRange}
              onChange={(e) => setIpRange(e.target.value)}
              placeholder="e.g., 172.16."
              className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 font-mono focus:outline-none"
            />
            <p className="text-[10px] text-zinc-400 mt-1">Audit connections must match prefix (e.g. 172.16.x.x).</p>
          </div>
        </div>

        {/* Dynamic code keys rotation controls */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-150 dark:border-zinc-800">
            <Lock className="h-5 w-5 text-blue-500" />
            <h3 className="text-sm font-bold">Dynamic Terminal Sync Key (On-Site rotation)</h3>
          </div>
          
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            In production, a dedicated monitor inside the Medical Center continuously displays a 10-minute rotating validation token. Auditors must physically read and type it to unlock final submission.
          </p>

          <div className="flex items-center gap-6 flex-wrap">
            <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-6 py-3.5 text-center shrink-0">
              <span className="block text-[9px] font-bold text-zinc-400 dark:text-zinc-550 uppercase tracking-wide">ACTIVE SECURITY CODE</span>
              <span className="text-lg font-mono font-extrabold tracking-widest text-emerald-600 dark:text-emerald-400 mt-1 block">
                {currentToken}
              </span>
            </div>

            <div className="text-xs space-y-2.5">
              <p className="text-zinc-550 dark:text-zinc-400">
                Last Rotated: {new Date(lastRotated).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </p>
              <button
                type="button"
                onClick={handleRotateToken}
                className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-750 font-bold hover:underline bg-transparent"
              >
                <RefreshCw className="h-3.5 w-3.5 animate-spin-slow" />
                <span>Force Manual Token Rotation</span>
              </button>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex justify-end gap-3 text-xs">
          <button
            type="submit"
            className="bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-semibold rounded-lg px-5 py-2.5 flex items-center gap-1.5 transition-colors shadow-md shadow-zinc-500/5"
          >
            <Save className="h-4.5 w-4.5" />
            <span>Save System Parameters</span>
          </button>
        </div>

      </form>

    </div>
  );
}
