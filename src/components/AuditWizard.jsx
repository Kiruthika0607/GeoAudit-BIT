import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  Wifi, 
  Lock, 
  Camera, 
  CheckCircle2, 
  AlertTriangle, 
  ChevronRight, 
  ChevronLeft,
  X,
  FileText,
  RotateCcw
} from 'lucide-react';

export default function AuditWizard({ currentUser, settings, checklistTemplate, onSubmitAudit, onCancel }) {
  const [step, setStep] = useState(1);
  
  // Simulated Location & Network inputs
  const [simLocation, setSimLocation] = useState('on-campus'); // 'on-campus' | 'off-campus'
  const [simNetwork, setSimNetwork] = useState('campus-wifi'); // 'campus-wifi' | 'external'
  const [enteredToken, setEnteredToken] = useState('');
  
  // Real-time telemetry state
  const [coords, setCoords] = useState({ lat: 0, lng: 0, accuracy: 0, distance: 0 });
  const [ipAddress, setIpAddress] = useState('172.16.22.41');
  const [geofencePassed, setGeofencePassed] = useState(true);
  const [networkPassed, setNetworkPassed] = useState(true);
  const [tokenPassed, setTokenPassed] = useState(false);

  // Checklist responses state
  const [responses, setResponses] = useState(() => {
    return checklistTemplate.reduce((acc, item) => {
      acc[item.id] = { status: 'Pass', notes: '' };
      return acc;
    }, {});
  });

  // Photo capturing states
  const [capturedPhotos, setCapturedPhotos] = useState({}); // itemId -> dataUrl/mockUrl
  const [showCamera, setShowCamera] = useState(null); // active itemId or null
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [streamActive, setStreamActive] = useState(false);

  // Signature state
  const [signatureText, setSignatureText] = useState('');
  const [signedName, setSignedName] = useState(currentUser.name);

  // Sync Geolocation and Network states when simulation options change
  useEffect(() => {
    if (simLocation === 'on-campus') {
      // Simulate coordinates near BIT Medical Center (11.5034, 77.2444)
      const lat = 11.50341 + (Math.random() - 0.5) * 0.0001;
      const lng = 77.24441 + (Math.random() - 0.5) * 0.0001;
      const distance = Math.random() * 8 + 1; // 1 to 9 meters
      setCoords({ lat, lng, accuracy: 5, distance });
      setGeofencePassed(true);
    } else {
      // Simulate coordinates at staff quarters (off campus)
      const lat = 11.49882;
      const lng = 77.23924;
      const distance = 742.8; // 742 meters away
      setCoords({ lat, lng, accuracy: 12, distance });
      setGeofencePassed(false);
    }
  }, [simLocation]);

  useEffect(() => {
    if (simNetwork === 'campus-wifi') {
      setIpAddress('172.16.45.108');
      setNetworkPassed(true);
    } else {
      setIpAddress('103.88.24.195');
      setNetworkPassed(false);
    }
  }, [simNetwork]);

  useEffect(() => {
    setTokenPassed(enteredToken.trim() === settings.dynamicToken);
  }, [enteredToken, settings.dynamicToken]);

  // Handle webcam operations
  const startCamera = async (itemId) => {
    setShowCamera(itemId);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreamActive(true);
      }
    } catch (err) {
      console.warn("Camera hardware not accessible, using mock camera snapshot.", err);
      setStreamActive(false);
    }
  };

  const capturePhoto = (itemId) => {
    if (streamActive && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setCapturedPhotos(prev => ({ ...prev, [itemId]: dataUrl }));
      stopCamera();
    } else {
      // Hardware failure or access denied simulation - use a random high quality mock image
      const mockImages = [
        "https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=400&h=300&q=80",
        "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&h=300&q=80",
        "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=400&h=300&q=80"
      ];
      const randomMock = mockImages[Math.floor(Math.random() * mockImages.length)];
      setCapturedPhotos(prev => ({ ...prev, [itemId]: randomMock }));
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
    }
    setShowCamera(null);
    setStreamActive(false);
  };

  // Change individual checklist state
  const handleResponseChange = (itemId, field, value) => {
    setResponses(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: value
      }
    }));
  };

  // Compile final verification score and submit
  const calculateFinalScore = () => {
    let earnedWeight = 0;
    let totalWeight = 0;
    checklistTemplate.forEach(item => {
      totalWeight += item.weight;
      if (responses[item.id].status === 'Pass') {
        earnedWeight += item.weight;
      }
    });
    return Math.round((earnedWeight / totalWeight) * 100);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Ensure geofence is cleared
    if (!geofencePassed) {
      alert("Verification Failed: You are outside the Medical Center geofence. Proxy audits are locked.");
      return;
    }

    if (!tokenPassed) {
      alert("Verification Failed: Dynamic verification code is incorrect.");
      return;
    }

    const finalScore = calculateFinalScore();
    const finalChecklist = checklistTemplate.map(item => ({
      id: item.id,
      status: responses[item.id].status,
      notes: responses[item.id].notes,
      penalty: responses[item.id].status === 'Fail' ? Math.round(item.weight * 0.5) : 0
    }));

    const photos = Object.entries(capturedPhotos).map(([itemId, url]) => ({
      itemId,
      url,
      description: `Photo proof for ${checklistTemplate.find(i => i.id === itemId)?.question || itemId}`
    }));

    const newRecord = {
      id: `AUD-REC-${Math.floor(Math.random() * 900) + 100}`,
      date: new Date().toISOString(),
      auditorId: currentUser.id,
      auditorName: currentUser.name,
      auditorDept: currentUser.dept,
      complianceScore: finalScore,
      verification: {
        geofence: {
          status: "Pass",
          lat: coords.lat,
          lng: coords.lng,
          distanceMeters: coords.distance
        },
        network: {
          status: networkPassed ? "Pass" : "Fail",
          ipAddress
        },
        token: {
          status: "Pass",
          enteredToken
        },
        device: {
          status: "Pass",
          browser: navigator.userAgent.slice(0, 30),
          os: "Authenticated Device"
        }
      },
      checklist: finalChecklist,
      evidencePhotos: photos,
      status: finalScore >= 90 ? 'Approved' : 'Warning',
      adminRemarks: '',
      reviewedBy: ''
    };

    onSubmitAudit(newRecord);
  };

  // Group checklist by categories
  const categories = Array.from(new Set(checklistTemplate.map(item => item.category)));

  // Navigation Steps helper
  const nextStep = () => {
    if (step === 1 && (!geofencePassed || !networkPassed)) {
      alert("You cannot proceed without satisfying the location geofence and campus network conditions.");
      return;
    }
    setStep(prev => prev + 1);
  };
  
  const prevStep = () => setStep(prev => prev - 1);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Simulation Box for Evaluation (Floating Header Panel) */}
      <div className="bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bg-blue-600 text-white font-bold text-[9px] px-3 py-1 uppercase tracking-wider rounded-bl-lg">
          Evaluation Presets Panel
        </div>
        <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3.5">Telemetry Mocks (Toggle to evaluate locks)</h4>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
          <div>
            <label className="block text-zinc-400 font-semibold mb-2">Simulate Auditor GPS Location:</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSimLocation('on-campus')}
                className={`py-1.5 px-2 rounded-lg font-medium border text-center transition-all ${
                  simLocation === 'on-campus'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-750'
                }`}
              >
                At Medical Center (OK)
              </button>
              <button
                type="button"
                onClick={() => setSimLocation('off-campus')}
                className={`py-1.5 px-2 rounded-lg font-medium border text-center transition-all ${
                  simLocation === 'off-campus'
                    ? 'bg-rose-600/90 text-white border-rose-600'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-750'
                }`}
              >
                Staff Quarters (Lockout)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-2">Simulate Connected Network:</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSimNetwork('campus-wifi')}
                className={`py-1.5 px-2 rounded-lg font-medium border text-center transition-all ${
                  simNetwork === 'campus-wifi'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-750'
                }`}
              >
                BIT Wi-Fi (OK)
              </button>
              <button
                type="button"
                onClick={() => setSimNetwork('external')}
                className={`py-1.5 px-2 rounded-lg font-medium border text-center transition-all ${
                  simNetwork === 'external'
                    ? 'bg-rose-600/90 text-white border-rose-600'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-750'
                }`}
              >
                Mobile Hotspot (Alert)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-2">Terminal Verification Code:</label>
            <div className="p-2 border border-zinc-700 bg-zinc-950/70 rounded-lg text-center font-mono font-bold text-emerald-400 text-sm tracking-widest">
              {settings.dynamicToken}
            </div>
            <p className="text-[9px] text-zinc-500 mt-1.5 text-center">Type this code in Step 5 to authenticate.</p>
          </div>
        </div>
      </div>

      {/* Audit Wizard Main Container */}
      <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden flex flex-col">
        
        {/* Wizard Header Progress */}
        <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 bg-[#fbfbfb] dark:bg-[#0d0d10] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50">15-Day Fitness Verification Wizard</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Faculty Audit Portal — BIT Medical Center</p>
          </div>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <span 
                key={s} 
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  step === s ? 'w-8 bg-blue-600' :
                  s < step ? 'w-2.5 bg-emerald-500' : 'w-2.5 bg-zinc-200 dark:bg-zinc-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Wizard Step Forms */}
        <div className="p-6 md:p-8 flex-1 min-h-[350px]">
          
          {/* STEP 1: Handshake */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold tracking-tight">Step 1: Location & Network Authentication</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  The system requires active proof of on-site presence. Submissions from home or hostels are programmatically locked.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Geofence Checker */}
                <div className={`p-5 border rounded-xl flex flex-col justify-between ${
                  geofencePassed 
                    ? 'border-emerald-200 dark:border-emerald-900/30 bg-emerald-50/20 dark:bg-emerald-950/5'
                    : 'border-rose-200 dark:border-rose-900/30 bg-rose-50/20 dark:bg-rose-950/5'
                }`}>
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MapPin className={`h-5 w-5 ${geofencePassed ? 'text-emerald-500' : 'text-rose-500'}`} />
                        <h4 className="text-sm font-bold">GPS Geofence Status</h4>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        geofencePassed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
                      }`}>
                        {geofencePassed ? 'Unlocked' : 'Locked'}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-xs font-medium">
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Current Coordinates:</span>
                        <span className="font-mono">{coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Tolerance Radius:</span>
                        <span>{settings.radiusMeters} meters</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Device Distance:</span>
                        <span className={geofencePassed ? 'text-emerald-600' : 'text-rose-650 font-bold'}>
                          {Math.round(coords.distance)}m {geofencePassed ? 'deviation' : 'deviation (Max 50m)'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!geofencePassed && (
                    <div className="mt-4 p-3 bg-rose-500/10 border border-rose-200/20 rounded-lg text-xs text-rose-600 dark:text-rose-400 flex gap-2">
                      <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
                      <span>PROXY LOCK ACTIVE. You are outside the 50m campus geofence tolerance. Please move closer.</span>
                    </div>
                  )}
                </div>

                {/* Network Checker */}
                <div className={`p-5 border rounded-xl flex flex-col justify-between ${
                  networkPassed 
                    ? 'border-emerald-200 dark:border-emerald-900/30 bg-emerald-50/20 dark:bg-emerald-950/5'
                    : 'border-rose-200 dark:border-rose-900/30 bg-rose-50/20 dark:bg-rose-950/5'
                }`}>
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Wifi className={`h-5 w-5 ${networkPassed ? 'text-emerald-500' : 'text-rose-500'}`} />
                        <h4 className="text-sm font-bold">Network Connection Check</h4>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        networkPassed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
                      }`}>
                        {networkPassed ? 'BIT-Wifi Verified' : 'External Link'}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-xs font-medium">
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Client IP Address:</span>
                        <span className="font-mono font-semibold">{ipAddress}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Required Gateway Match:</span>
                        <span className="font-mono text-zinc-500">{settings.targetIP}x.x</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Telemetry Status:</span>
                        <span className={networkPassed ? 'text-emerald-600' : 'text-rose-650'}>
                          {networkPassed ? 'Campus Intranet Verified' : 'Warning: Public IP'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!networkPassed && (
                    <div className="mt-4 p-3 bg-amber-500/10 border border-amber-250/20 rounded-lg text-xs text-amber-600 dark:text-amber-400 flex gap-2">
                      <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
                      <span>EXTERNAL IP WARNING. Submission flagged for security auditing review. Connection must be via campus Wi-Fi.</span>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* STEP 2: Emergency Infrastructure */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold tracking-tight">Step 2: Emergency Infrastructure Inspection</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Verify critical emergency support machines and logistics.</p>
              </div>

              <div className="space-y-5">
                {checklistTemplate
                  .filter(item => item.category === 'Emergency Infrastructure')
                  .map((item) => (
                    <div key={item.id} className="p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 px-2 py-0.5 rounded">
                              {item.id}
                            </span>
                            <h4 className="text-sm font-bold text-zinc-850 dark:text-zinc-150">{item.question}</h4>
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-2xl">{item.description}</p>
                        </div>
                        
                        {/* Selector Segment */}
                        <div className="flex items-center bg-zinc-100 dark:bg-[#09090b] p-1 rounded-lg border border-zinc-250/50 dark:border-zinc-800 self-start shrink-0">
                          {['Pass', 'Fail'].map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => handleResponseChange(item.id, 'status', status)}
                              className={`text-[11px] font-bold px-3 py-1.5 rounded transition-all ${
                                responses[item.id].status === status
                                  ? status === 'Pass'
                                    ? 'bg-emerald-500 text-white shadow-sm'
                                    : 'bg-rose-500 text-white shadow-sm'
                                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350'
                              }`}
                            >
                              {status === 'Pass' ? 'PASS' : 'FAIL'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Comments & Evidence */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={responses[item.id].notes}
                          onChange={(e) => handleResponseChange(item.id, 'notes', e.target.value)}
                          placeholder="Enter audit observation details or notes..."
                          className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />

                        <div className="flex items-center gap-3">
                          {capturedPhotos[item.id] ? (
                            <div className="flex items-center gap-2 border border-zinc-200 dark:border-zinc-850 rounded-lg p-1.5 bg-zinc-50 dark:bg-zinc-900/60 max-w-full">
                              <img src={capturedPhotos[item.id]} className="h-8 w-8 object-cover rounded" alt="Evidence" />
                              <span className="text-[10px] text-zinc-500 truncate max-w-[120px]">Evidence Attached</span>
                              <button 
                                type="button"
                                onClick={() => setCapturedPhotos(prev => {
                                  const updated = { ...prev };
                                  delete updated[item.id];
                                  return updated;
                                })}
                                className="text-rose-500 hover:text-rose-600 p-1 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startCamera(item.id)}
                              className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-bold hover:underline py-2 px-3 rounded-lg border border-blue-100 dark:border-blue-900/35 border-dashed"
                            >
                              <Camera className="h-3.5 w-3.5" />
                              <span>Capture Photo Evidence</span>
                            </button>
                          )}
                          
                          {/* Force photo requirement if item Fails */}
                          {responses[item.id].status === 'Fail' && !capturedPhotos[item.id] && (
                            <span className="text-[10px] text-rose-500 font-semibold flex items-center gap-1">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>Evidence required for Failures</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* STEP 3: Pharmacy & Consumables */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold tracking-tight">Step 3: Pharmacy & Consumables Inspection</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Audit emergency drug stock availability and verify expiration timelines.</p>
              </div>

              <div className="space-y-5">
                {checklistTemplate
                  .filter(item => item.category === 'Pharmacy & Consumables')
                  .map((item) => (
                    <div key={item.id} className="p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 px-2 py-0.5 rounded">
                              {item.id}
                            </span>
                            <h4 className="text-sm font-bold text-zinc-850 dark:text-zinc-150">{item.question}</h4>
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-2xl">{item.description}</p>
                        </div>
                        
                        <div className="flex items-center bg-zinc-100 dark:bg-[#09090b] p-1 rounded-lg border border-zinc-250/50 dark:border-zinc-800 self-start shrink-0">
                          {['Pass', 'Fail'].map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => handleResponseChange(item.id, 'status', status)}
                              className={`text-[11px] font-bold px-3 py-1.5 rounded transition-all ${
                                responses[item.id].status === status
                                  ? status === 'Pass'
                                    ? 'bg-emerald-500 text-white shadow-sm'
                                    : 'bg-rose-500 text-white shadow-sm'
                                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350'
                              }`}
                            >
                              {status === 'Pass' ? 'PASS' : 'FAIL'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={responses[item.id].notes}
                          onChange={(e) => handleResponseChange(item.id, 'notes', e.target.value)}
                          placeholder="Enter stock checking notes or sample details..."
                          className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />

                        <div className="flex items-center gap-3">
                          {capturedPhotos[item.id] ? (
                            <div className="flex items-center gap-2 border border-zinc-200 dark:border-zinc-850 rounded-lg p-1.5 bg-zinc-50 dark:bg-zinc-900/60 max-w-full">
                              <img src={capturedPhotos[item.id]} className="h-8 w-8 object-cover rounded" alt="Evidence" />
                              <span className="text-[10px] text-zinc-500 truncate max-w-[120px]">Evidence Attached</span>
                              <button 
                                type="button"
                                onClick={() => setCapturedPhotos(prev => {
                                  const updated = { ...prev };
                                  delete updated[item.id];
                                  return updated;
                                })}
                                className="text-rose-500 hover:text-rose-600 p-1 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startCamera(item.id)}
                              className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-bold hover:underline py-2 px-3 rounded-lg border border-blue-100 dark:border-blue-900/35 border-dashed"
                            >
                              <Camera className="h-3.5 w-3.5" />
                              <span>Capture Photo Evidence</span>
                            </button>
                          )}
                          
                          {responses[item.id].status === 'Fail' && !capturedPhotos[item.id] && (
                            <span className="text-[10px] text-rose-500 font-semibold flex items-center gap-1">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>Evidence required for Failures</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* STEP 4: Ambulance Readiness & Sanitation */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold tracking-tight">Step 4: Ambulance Readiness & Bio-waste Disposal</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Verify ambulance fuel logs, documentation validity, and sanitation/bio-hazard waste disposal protocols.</p>
              </div>

              <div className="space-y-5">
                {checklistTemplate
                  .filter(item => item.category === 'Ambulance Readiness' || item.category === 'Sanitation & Bio-Waste')
                  .map((item) => (
                    <div key={item.id} className="p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 px-2 py-0.5 rounded">
                              {item.id}
                            </span>
                            <h4 className="text-sm font-bold text-zinc-850 dark:text-zinc-150">{item.question}</h4>
                          </div>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-2xl">{item.description}</p>
                        </div>
                        
                        <div className="flex items-center bg-zinc-100 dark:bg-[#09090b] p-1 rounded-lg border border-zinc-250/50 dark:border-zinc-800 self-start shrink-0">
                          {['Pass', 'Fail'].map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => handleResponseChange(item.id, 'status', status)}
                              className={`text-[11px] font-bold px-3 py-1.5 rounded transition-all ${
                                responses[item.id].status === status
                                  ? status === 'Pass'
                                    ? 'bg-emerald-500 text-white shadow-sm'
                                    : 'bg-rose-500 text-white shadow-sm'
                                  : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350'
                              }`}
                            >
                              {status === 'Pass' ? 'PASS' : 'FAIL'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          value={responses[item.id].notes}
                          onChange={(e) => handleResponseChange(item.id, 'notes', e.target.value)}
                          placeholder="Enter vehicle fitness, disposal date, or logging details..."
                          className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />

                        <div className="flex items-center gap-3">
                          {capturedPhotos[item.id] ? (
                            <div className="flex items-center gap-2 border border-zinc-200 dark:border-zinc-850 rounded-lg p-1.5 bg-zinc-50 dark:bg-zinc-900/60 max-w-full">
                              <img src={capturedPhotos[item.id]} className="h-8 w-8 object-cover rounded" alt="Evidence" />
                              <span className="text-[10px] text-zinc-500 truncate max-w-[120px]">Evidence Attached</span>
                              <button 
                                type="button"
                                onClick={() => setCapturedPhotos(prev => {
                                  const updated = { ...prev };
                                  delete updated[item.id];
                                  return updated;
                                })}
                                className="text-rose-500 hover:text-rose-600 p-1 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startCamera(item.id)}
                              className="inline-flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-bold hover:underline py-2 px-3 rounded-lg border border-blue-100 dark:border-blue-900/35 border-dashed"
                            >
                              <Camera className="h-3.5 w-3.5" />
                              <span>Capture Photo Evidence</span>
                            </button>
                          )}
                          
                          {responses[item.id].status === 'Fail' && !capturedPhotos[item.id] && (
                            <span className="text-[10px] text-rose-500 font-semibold flex items-center gap-1">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>Evidence required for Failures</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* STEP 5: Final Submission */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold tracking-tight">Step 5: Dynamic Key Entry & Digital Signature</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Authenticate your presence using the rotating key displayed on the Medical Center terminal, and sign off the compliance checklist.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Dynamic Terminal Token Matcher */}
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-xl space-y-4">
                  <div className="flex items-center gap-2">
                    <Lock className="h-5 w-5 text-blue-500" />
                    <h4 className="text-sm font-bold">Physical Terminal Handshake</h4>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    Verify the active code displayed on the physical display mounted in the Medical Center waiting room and enter it below.
                  </p>
                  
                  <div>
                    <label className="block text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                      Enter Terminal Sync Key
                    </label>
                    <input
                      type="text"
                      value={enteredToken}
                      onChange={(e) => setEnteredToken(e.target.value.toUpperCase())}
                      placeholder="e.g., BIT-MED-XXXX"
                      className={`w-full font-mono text-center tracking-widest text-sm font-bold bg-white dark:bg-[#0c0c0f] border rounded-lg py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                        enteredToken.trim() === '' ? 'border-zinc-200 dark:border-zinc-800' :
                        tokenPassed ? 'border-emerald-500 bg-emerald-500/5 focus:border-emerald-500' : 'border-rose-500 bg-rose-500/5 focus:border-rose-500'
                      }`}
                    />
                    
                    {enteredToken.trim() !== '' && (
                      <div className="mt-2 text-[10px] font-semibold text-right">
                        {tokenPassed ? (
                          <span className="text-emerald-600 flex items-center justify-end gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Token Authenticated
                          </span>
                        ) : (
                          <span className="text-rose-600 flex items-center justify-end gap-1">
                            <AlertTriangle className="h-3 w-3" /> Code mismatch. Check on-site monitor.
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Signature Signature */}
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-xl space-y-4">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    <h4 className="text-sm font-bold">Faculty Inspector Signoff</h4>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    By signing, you confirm that you have physically inspected the checked inventory items.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                        Inspector Full Name
                      </label>
                      <input
                        type="text"
                        value={signedName}
                        onChange={(e) => setSignedName(e.target.value)}
                        className="w-full bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs font-semibold text-zinc-805"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                        E-Signature Initials
                      </label>
                      <input
                        type="text"
                        value={signatureText}
                        onChange={(e) => setSignatureText(e.target.value)}
                        placeholder="Type initials or name to sign"
                        className="w-full bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs font-serif italic font-bold tracking-widest text-zinc-850"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Warnings and Checklist checklist validation summary */}
              <div className="p-4 bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-lg text-xs space-y-2">
                <span className="block font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Final Verification Compliance Check</span>
                <div className="flex justify-between items-center text-sm">
                  <span>Calculated Score:</span>
                  <span className={`font-mono font-bold text-base px-2 py-0.5 rounded ${
                    calculateFinalScore() >= 90 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' :
                    calculateFinalScore() >= 75 ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' :
                    'text-rose-600 bg-rose-50 dark:bg-rose-950/20'
                  }`}>
                    {calculateFinalScore()}%
                  </span>
                </div>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1">
                  Compliance is calculated based on weights associated with each failure checklist item. Failed items reduce the score accordingly.
                </p>
              </div>

            </div>
          )}

        </div>

        {/* Wizard Footer Controls */}
        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-[#fbfbfb] dark:bg-[#0d0d10] flex justify-between items-center">
          {step > 1 ? (
            <button
              onClick={prevStep}
              className="flex items-center gap-1 px-4 py-2 border border-zinc-250 dark:border-zinc-800 hover:bg-zinc-55 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 font-semibold text-xs rounded-lg transition-colors bg-transparent"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          ) : (
            <button
              onClick={onCancel}
              className="px-4 py-2 text-rose-600 dark:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/15 border border-transparent font-semibold text-xs rounded-lg transition-colors"
            >
              Cancel Audit
            </button>
          )}

          {step < 5 ? (
            <button
              onClick={nextStep}
              className="flex items-center gap-1 bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-semibold text-xs rounded-lg px-4.5 py-2 transition-colors ml-auto"
            >
              <span>Continue</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!tokenPassed || !geofencePassed || !signatureText.trim()}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs rounded-lg px-5 py-2 transition-colors ml-auto shadow-md shadow-blue-500/10"
            >
              <ShieldCheck className="h-4.5 w-4.5" />
              <span>Submit Verified Audit</span>
            </button>
          )}
        </div>
      </div>

      {/* Simulated Live Camera overlay modal */}
      {showCamera && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
          <div className="bg-[#0c0c0f] border border-zinc-800 rounded-xl max-w-md w-full overflow-hidden shadow-2xl flex flex-col">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center text-zinc-100">
              <span className="text-xs font-bold uppercase tracking-wider">Webcam Proof Capture</span>
              <button 
                onClick={stopCamera}
                className="text-zinc-400 hover:text-zinc-200 p-1 hover:bg-zinc-800 rounded"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            {/* Viewfinder Canvas */}
            <div className="relative aspect-video bg-zinc-950 flex items-center justify-center border-y border-zinc-850">
              {streamActive ? (
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-6 space-y-3">
                  <div className="h-10 w-10 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 mx-auto animate-pulse">
                    <Camera className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-300">Live Viewfinder Simulated</p>
                    <p className="text-[10px] text-zinc-550 mt-1">Webcam permission denied or camera device busy. Press capture to snap sample image.</p>
                  </div>
                </div>
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            <div className="p-4 flex gap-3 justify-end bg-zinc-900/60">
              <button
                onClick={stopCamera}
                className="px-3.5 py-1.5 border border-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs font-semibold rounded-lg bg-transparent"
              >
                Cancel
              </button>
              <button
                onClick={() => capturePhoto(showCamera)}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg px-4 py-1.5 shadow-md shadow-blue-500/10 transition-colors"
              >
                <Camera className="h-4.5 w-4.5" />
                <span>Snap Capture</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
