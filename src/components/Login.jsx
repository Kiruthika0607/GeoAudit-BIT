import React, { useState } from 'react';
import { MOCK_AUDITORS, MOCK_ADMINS } from '../data/mockData';
import { ShieldCheck, Lock, User, AlertCircle, Sun, Moon, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function Login({ onLogin, isDarkMode, setIsDarkMode }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);

    // Simulate network delay
    setTimeout(() => {
      // 1. Check admins
      const admin = MOCK_ADMINS.find(
        (a) => a.username === username.trim() && a.password === password
      );
      if (admin) {
        setLoading(false);
        onLogin(admin, 'Admin');
        return;
      }

      // 2. Check auditors
      const auditor = MOCK_AUDITORS.find(
        (au) => au.username === username.trim() && au.password === password
      );
      if (auditor) {
        setLoading(false);
        onLogin(auditor, 'Auditor');
        return;
      }

      setLoading(false);
      setError('Invalid username or password. Please verify credentials.');
    }, 600);
  };

  const handleQuickLogin = (roleName) => {
    if (roleName === 'Admin') {
      setUsername('admin1');
      setPassword('password123');
    } else {
      setUsername('auditor1'); // Dr. A. Ramesh
    }
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50 dark:bg-[#09090b] transition-colors duration-200">
      
      {/* Theme Toggler (Top-Right Floating) */}
      <div className="absolute top-6 right-6 z-10">
        <button
          onClick={() => setIsDarkMode(prev => !prev)}
          className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0f] text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 shadow-sm transition-colors"
          aria-label="Toggle Theme"
        >
          {isDarkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </button>
      </div>

      {/* Left side Hero Panel - Showcase BIT branding and security info */}
      <div className="flex-1 bg-gradient-to-br from-blue-700 via-blue-900 to-indigo-950 text-white p-8 md:p-16 flex flex-col justify-between relative overflow-hidden">
        {/* Subtle geometric grid background overlay */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        {/* Banner Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20 shadow-md">
            <ShieldCheck className="h-6 w-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">GeoAudit</h1>
            <p className="text-[10px] text-blue-300 font-bold uppercase tracking-wider">Bannari Amman Institute of Technology</p>
          </div>
        </div>

        {/* Hero Narrative */}
        <div className="my-auto py-12 relative z-10 max-w-lg">
          <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
            Enterprise Compliance Portal
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-6 mb-4 text-white leading-tight">
            Smart Fitness Certification Verification System
          </h2>
          <p className="text-zinc-300 text-sm md:text-base leading-relaxed">
            Digitizing the bi-weekly Medical Center audits for BIT Sathyamangalam. Integrated with real-time geofencing, campus intranet IP validation, and cryptographic terminal keys to eliminate proxy audits and guarantee compliance.
          </p>

          {/* Integration Specs list */}
          <div className="mt-8 space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-emerald-400"></div>
              <span className="text-xs md:text-sm text-zinc-200 font-medium">50m GPS Geofence Perimeter Verification</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-emerald-400"></div>
              <span className="text-xs md:text-sm text-zinc-200 font-medium">On-Site Dynamic Terminal Token Sync</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-emerald-400"></div>
              <span className="text-xs md:text-sm text-zinc-200 font-medium">Photo-evidence and Device Telemetry Capture</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex flex-wrap gap-x-6 gap-y-2 text-xs text-zinc-400 font-medium">
          <span>© 2026 Bannari Amman Institute of Technology</span>
          <span>•</span>
          <a href="#" className="hover:text-white transition-colors">Medical Center Administration</a>
        </div>
      </div>

      {/* Right side Login Panel */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 bg-white dark:bg-[#09090b] relative">
        <div className="w-full max-w-md space-y-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Sign in to GeoAudit
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">
              Enter your BIT faculty or administrator credentials.
            </p>
          </div>

          {error && (
            <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/30 rounded-lg p-3.5 flex gap-3 text-sm text-rose-800 dark:text-rose-400 items-start">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                Username / Email ID
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400 dark:text-zinc-500">
                  <User className="h-4.5 w-4.5" />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g., ramesh.a or admin1"
                  className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg pl-10 pr-3 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-zinc-950 dark:text-zinc-100 transition-all"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400 dark:text-zinc-500">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg pl-10 pr-10 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-zinc-950 dark:text-zinc-100 transition-all"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-75 text-white rounded-lg py-2.5 px-4 font-semibold text-sm transition-colors shadow-md shadow-blue-500/10 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                <>
                  <span>Authenticate Session</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick-fill testing panel */}
          <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800">
            <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-3">
              Developer Quick-Fill Credentials
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  handleQuickLogin('Auditor');
                  setPassword('password123');
                }}
                className="flex flex-col items-start p-3 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900/60 dark:hover:bg-zinc-900 rounded-lg border border-zinc-250/60 dark:border-zinc-800 text-left transition-colors"
              >
                <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase tracking-wider">Faculty Auditor</span>
                <span className="text-xs font-bold mt-1">Dr. A. Ramesh</span>
                <span className="text-[10px] text-zinc-500 font-mono">auditor1 / pwd123</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  handleQuickLogin('Admin');
                  setPassword('password123');
                }}
                className="flex flex-col items-start p-3 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900/60 dark:hover:bg-zinc-900 rounded-lg border border-zinc-250/60 dark:border-zinc-800 text-left transition-colors"
              >
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider">Administrator</span>
                <span className="text-xs font-bold mt-1">Dean - Student Affairs</span>
                <span className="text-[10px] text-zinc-500 font-mono">admin1 / pwd123</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
