import React, { useState } from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  Wifi, 
  Lock, 
  FileText, 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  Eye, 
  Download, 
  Search, 
  Filter, 
  ChevronRight,
  UserCheck,
  Smartphone
} from 'lucide-react';

export default function AdminRecords({ records, onUpdateRecord }) {
  const [selectedRecordId, setSelectedRecordId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Approved' | 'Warning' | 'Rejected'
  
  // Admin review input state
  const [remarks, setRemarks] = useState('');

  const selectedRecord = records.find(r => r.id === selectedRecordId);

  // Filters logic
  const filteredRecords = records.filter(rec => {
    const matchesSearch = rec.auditorName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          rec.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          rec.auditorDept.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || rec.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleOpenDetails = (rec) => {
    setSelectedRecordId(rec.id);
    setRemarks(rec.adminRemarks || '');
  };

  const handleSaveReview = (newStatus) => {
    if (!selectedRecord) return;
    
    const updatedRecord = {
      ...selectedRecord,
      status: newStatus,
      adminRemarks: remarks,
      reviewedBy: "Prof. R. M. Chidambaram" // Simulated logged in admin
    };

    onUpdateRecord(updatedRecord);
    alert(`Audit report status updated to ${newStatus}.`);
  };

  const handleDownloadPDF = (rec) => {
    alert(`PDF Report generated successfully for Audit ${rec.id}.\nDownloading file: GeoAudit_${rec.id}_Report.pdf`);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 relative overflow-hidden transition-all duration-300">
      
      {/* Primary Data Table container */}
      <div className={`flex-1 transition-all duration-300 ${selectedRecord ? 'lg:w-2/3' : 'w-full'}`}>
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
          
          {/* Header & Toolbars */}
          <div className="p-5 border-b border-zinc-200 dark:border-zinc-800 space-y-4">
            <div>
              <h2 className="text-base font-bold tracking-tight">Audit Verification Records Registry</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Complete ledger of bi-weekly Fitness Certification audits filed by campus faculty.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-400 dark:text-zinc-500">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="Search by ID, faculty name or department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-zinc-450 shrink-0" />
                <div className="flex bg-zinc-150 dark:bg-[#09090b] p-1 rounded-lg border border-zinc-200 dark:border-zinc-800">
                  {['All', 'Approved', 'Warning', 'Rejected'].map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded transition-all ${
                        statusFilter === status
                          ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                          : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Table list */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 dark:text-zinc-400 bg-zinc-50/50 dark:bg-zinc-900/10">
                  <th className="py-3 px-5">Audit ID</th>
                  <th className="py-3 px-5">Submission Date</th>
                  <th className="py-3 px-5">Auditor</th>
                  <th className="py-3 px-5 text-center">Score</th>
                  <th className="py-3 px-5">Geofence (GPS)</th>
                  <th className="py-3 px-5">Network IP</th>
                  <th className="py-3 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850 text-xs">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-zinc-500 dark:text-zinc-400">
                      No audits found matching the search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((rec) => {
                    const isSelected = selectedRecordId === rec.id;
                    return (
                      <tr 
                        key={rec.id} 
                        onClick={() => handleOpenDetails(rec)}
                        className={`hover:bg-zinc-50/70 dark:hover:bg-zinc-900/25 cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/40 dark:bg-blue-955/15 hover:bg-blue-50/60' : ''
                        }`}
                      >
                        <td className="py-4 px-5 font-mono font-bold text-zinc-500 dark:text-zinc-400 text-xs">{rec.id}</td>
                        <td className="py-4 px-5">
                          {new Date(rec.date).toLocaleString('en-IN', {
                            day: '2-digit', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </td>
                        <td className="py-4 px-5">
                          <p className="font-bold text-zinc-850 dark:text-zinc-150">{rec.auditorName}</p>
                          <p className="text-[10px] text-zinc-450 truncate">{rec.auditorDept}</p>
                        </td>
                        <td className="py-4 px-5 text-center font-bold">
                          <span className={`font-mono px-1.5 py-0.5 rounded ${
                            rec.complianceScore >= 90 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' :
                            rec.complianceScore >= 75 ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' :
                            'text-rose-600 bg-rose-50 dark:bg-rose-950/20'
                          }`}>
                            {rec.complianceScore}%
                          </span>
                        </td>
                        <td className="py-4 px-5">
                          <span className={`inline-flex items-center gap-1 font-semibold rounded px-2 py-0.5 border ${
                            rec.verification.geofence.status === 'Pass' 
                              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-150'
                              : 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-450 border-rose-150'
                          }`}>
                            {rec.verification.geofence.status === 'Pass' ? 'Verified' : 'Proxy Alert'}
                          </span>
                        </td>
                        <td className="py-4 px-5 font-mono text-zinc-500 dark:text-zinc-400">{rec.verification.network.ipAddress}</td>
                        <td className="py-4 px-5 text-right">
                          <span className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded ${
                            rec.status === 'Approved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30' :
                            rec.status === 'Warning' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/30' :
                            'bg-rose-100 text-rose-800 dark:bg-rose-950/30'
                          }`}>
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Investigation / Details Sliding Side Panel */}
      {selectedRecord && (
        <div className="w-full lg:w-1/3 shrink-0 bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-lg flex flex-col max-h-[85vh] sticky top-24 transition-all duration-300">
          
          {/* Side Drawer Header */}
          <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 bg-[#fbfbfb] dark:bg-[#0d0d10] flex justify-between items-center rounded-t-xl">
            <div>
              <span className="text-[10px] font-bold text-zinc-450 uppercase tracking-wider">Telemetry Inspector</span>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">{selectedRecord.id} Details</h3>
            </div>
            <button 
              onClick={() => setSelectedRecordId(null)}
              className="text-zinc-400 hover:text-zinc-550 dark:hover:text-zinc-350 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Details Scroll Area */}
          <div className="p-5 overflow-y-auto space-y-6 flex-1 text-xs">
            
            {/* Auditor identity info */}
            <div className="flex items-center gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800/60">
              <img src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=150&h=150&q=80" className="h-9 w-9 rounded-full object-cover" alt="" />
              <div>
                <p className="font-bold text-zinc-850 dark:text-zinc-150">{selectedRecord.auditorName}</p>
                <p className="text-[10px] text-zinc-450">{selectedRecord.auditorDept}</p>
              </div>
            </div>

            {/* Anti-Proxy Telemetry Ledger */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Anti-Proxy Audits telemetry</h4>
              
              <div className="space-y-2.5">
                {/* GPS */}
                <div className={`p-3 border rounded-lg flex items-start gap-3 ${
                  selectedRecord.verification.geofence.status === 'Pass' 
                    ? 'border-emerald-100 bg-emerald-50/20 dark:border-emerald-950/25 dark:bg-emerald-950/5'
                    : 'border-rose-100 bg-rose-50/20 dark:border-rose-955/25 dark:bg-rose-955/5'
                }`}>
                  <MapPin className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${
                    selectedRecord.verification.geofence.status === 'Pass' ? 'text-emerald-500' : 'text-rose-500'
                  }`} />
                  <div className="space-y-1">
                    <p className="font-bold">GPS Geofence Match</p>
                    <p className="text-[10px] text-zinc-500">
                      Coords: {selectedRecord.verification.geofence.lat.toFixed(5)}, {selectedRecord.verification.geofence.lng.toFixed(5)}
                    </p>
                    <p className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-400">
                      Deviation: {selectedRecord.verification.geofence.distanceMeters.toFixed(1)}m from Medical Center
                    </p>
                  </div>
                </div>

                {/* Network IP */}
                <div className={`p-3 border rounded-lg flex items-start gap-3 ${
                  selectedRecord.verification.network.status === 'Pass'
                    ? 'border-emerald-100 bg-emerald-50/20 dark:border-emerald-955/25 dark:bg-emerald-955/5'
                    : 'border-amber-100 bg-amber-50/20 dark:border-amber-955/25 dark:bg-amber-955/5'
                }`}>
                  <Wifi className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${
                    selectedRecord.verification.network.status === 'Pass' ? 'text-emerald-500' : 'text-amber-500'
                  }`} />
                  <div className="space-y-1">
                    <p className="font-bold">Connected Network Link</p>
                    <p className="text-[10px] text-zinc-500">IP: {selectedRecord.verification.network.ipAddress}</p>
                    <p className="text-[10px] text-zinc-600 dark:text-zinc-400 font-semibold">
                      {selectedRecord.verification.network.status === 'Pass' ? 'Verified BIT Campus Intranet' : 'Warning: Public External Gateway'}
                    </p>
                  </div>
                </div>

                {/* Terminal sync token */}
                <div className={`p-3 border rounded-lg flex items-start gap-3 ${
                  selectedRecord.verification.token.status === 'Pass'
                    ? 'border-emerald-100 bg-emerald-50/20 dark:border-emerald-955/25 dark:bg-emerald-955/5'
                    : 'border-rose-100 bg-rose-50/20 dark:border-rose-955/25 dark:bg-rose-955/5'
                }`}>
                  <Lock className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${
                    selectedRecord.verification.token.status === 'Pass' ? 'text-emerald-500' : 'text-rose-500'
                  }`} />
                  <div className="space-y-1">
                    <p className="font-bold">Terminal Token Sync</p>
                    <p className="text-[10px] text-zinc-500">Entered: "{selectedRecord.verification.token.enteredToken}"</p>
                    <p className="text-[10px] text-zinc-650 dark:text-zinc-400 font-semibold">
                      {selectedRecord.verification.token.status === 'Pass' ? 'Key handshake matched physical screen' : 'Key Authentication Fail'}
                    </p>
                  </div>
                </div>

                {/* Device browser info */}
                <div className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg flex items-start gap-3">
                  <Smartphone className="h-4.5 w-4.5 shrink-0 mt-0.5 text-zinc-500" />
                  <div className="space-y-0.5">
                    <p className="font-bold">Auditor Telemetry Payload</p>
                    <p className="text-[10px] text-zinc-500 font-mono leading-tight">{selectedRecord.verification.device.browser}</p>
                    <p className="text-[10px] text-zinc-500">{selectedRecord.verification.device.os}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Checklist items list */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Inspection Responses Checklist</h4>
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
                {selectedRecord.checklist.map((item, idx) => (
                  <div key={idx} className="p-3 flex justify-between items-start gap-3 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10">
                    <div>
                      <span className="font-mono text-[9px] bg-zinc-100 dark:bg-zinc-800 px-1 rounded font-semibold text-zinc-500 mr-1.5">{item.id}</span>
                      <span className="font-bold text-zinc-800 dark:text-zinc-200">Notes:</span>
                      <p className="text-zinc-500 mt-0.5">{item.notes || 'No comments.'}</p>
                    </div>
                    <span className={`font-semibold shrink-0 px-2 py-0.5 rounded text-[10px] ${
                      item.status === 'Pass' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600'
                    }`}>
                      {item.status === 'Pass' ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Evidence photos */}
            {selectedRecord.evidencePhotos && selectedRecord.evidencePhotos.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Camera Proof Evidence</h4>
                <div className="grid grid-cols-2 gap-3">
                  {selectedRecord.evidencePhotos.map((photo, idx) => (
                    <div key={idx} className="border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden bg-zinc-50 dark:bg-zinc-900/20">
                      <img src={photo.url} alt={photo.description} className="w-full h-24 object-cover" />
                      <div className="p-1.5 text-[9px] text-zinc-500 truncate bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-850">
                        {photo.itemId}: {photo.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Review feedback writing box */}
            <div className="space-y-2 border-t border-zinc-200 dark:border-zinc-800 pt-4">
              <label className="block text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                Admin Audit Remarks & Followup
              </label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={3}
                placeholder="Enter instructions, warning tickets or approval remarks..."
                className="w-full bg-[#ffffff] dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100"
              />
            </div>

          </div>

          {/* Drawer Actions */}
          <div className="px-5 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-[#fbfbfb] dark:bg-[#0d0d10] flex flex-wrap gap-2 justify-between items-center rounded-b-xl">
            
            <button
              onClick={() => handleDownloadPDF(selectedRecord)}
              className="flex items-center gap-1 px-3 py-2 border border-zinc-250 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-650 dark:text-zinc-350 text-[11px] font-bold rounded-lg transition-colors bg-transparent"
              title="Download PDF Ledger"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">PDF Summary</span>
            </button>

            <div className="flex gap-2">
              {selectedRecord.verification.geofence.status === 'Pass' && (
                <>
                  <button
                    onClick={() => handleSaveReview('Approved')}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] rounded-lg px-3.5 py-2 transition-colors flex items-center gap-1 shadow-sm shadow-emerald-500/10"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => handleSaveReview('Warning')}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-[11px] rounded-lg px-3.5 py-2 transition-colors flex items-center gap-1 shadow-sm"
                  >
                    <span>Issue Warning</span>
                  </button>
                </>
              )}

              {selectedRecord.verification.geofence.status === 'Fail' && (
                <button
                  onClick={() => handleSaveReview('Rejected')}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-[11px] rounded-lg px-4 py-2 transition-colors flex items-center gap-1 shadow-sm"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Reject Audit</span>
                </button>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
