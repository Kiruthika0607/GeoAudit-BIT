import React, { useState } from 'react';
import { 
  ClipboardCheck, 
  History, 
  Calendar, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  Eye,
  MapPin,
  Clock,
  Navigation
} from 'lucide-react';

export default function AuditorDashboard({ currentUser, records, onStartAudit, onViewHistory }) {
  const [selectedAudit, setSelectedAudit] = useState(null);

  // Filter records submitted by the logged-in auditor
  const myRecords = records.filter(r => r.auditorId === currentUser.id);
  
  // Calculate compliance statistics
  const totalAudits = myRecords.length;
  
  // Find the latest audit
  const latestAudit = myRecords.length > 0 
    ? myRecords.reduce((latest, current) => new Date(current.date) > new Date(latest.date) ? current : latest, myRecords[0])
    : null;

  const lastComplianceScore = latestAudit ? latestAudit.complianceScore : null;

  // Audit frequency is 15 days. Calculate next audit date.
  // Using the absolute latest audit from ANY auditor to compute the college's next overall audit date.
  const absoluteLatestAudit = records.length > 0
    ? records.reduce((latest, current) => new Date(current.date) > new Date(latest.date) ? current : latest, records[0])
    : null;

  let nextAuditDate = new Date();
  if (absoluteLatestAudit) {
    const lastAuditDateTime = new Date(absoluteLatestAudit.date);
    nextAuditDate = new Date(lastAuditDateTime.getTime() + 15 * 24 * 60 * 60 * 1000);
  }

  const currentDate = new Date("2026-07-28T16:51:30+05:30"); // Current simulated time
  const timeDiff = nextAuditDate.getTime() - currentDate.getTime();
  const daysRemaining = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  const isAuditDue = daysRemaining <= 0;

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Welcome Back, {currentUser.name}</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Faculty Inspector, {currentUser.dept}. Authorized to verify BIT Medical Center health protocols.
          </p>
        </div>
        
        {isAuditDue ? (
          <button
            onClick={onStartAudit}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg px-5 py-2.5 shadow-md shadow-blue-500/10 transition-colors animate-pulse"
          >
            <ClipboardCheck className="h-4.5 w-4.5" />
            <span>Conduct Required Audit Now</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <div className="text-sm text-zinc-500 dark:text-zinc-400 font-medium px-4 py-2 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-500" />
            <span>Next Scheduled Audit: {nextAuditDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          </div>
        )}
      </div>

      {/* Audit Due Flag Alert */}
      {isAuditDue && (
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 rounded-xl p-5 flex gap-4 text-sm text-amber-800 dark:text-amber-400">
          <AlertTriangle className="h-6 w-6 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold">Bi-Weekly Verification Audit is OVERDUE</h3>
            <p className="mt-1 leading-relaxed">
              The Medical Center fitness certification verification is conducted every 15 days. The last campus-wide audit was filed on {absoluteLatestAudit ? new Date(absoluteLatestAudit.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'N/A'}. Please proceed physically to the Medical Center to unlock the form via campus geofence and submit evidence.
            </p>
            <button
              onClick={onStartAudit}
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-amber-900 dark:text-amber-300 hover:underline"
            >
              <span>Initialize Security Handshake</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* Auditor Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Compliance Rating Card */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Award className="h-5.5 w-5.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Your Last Compliance Score</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-extrabold tracking-tight">
                {lastComplianceScore !== null ? `${lastComplianceScore}%` : 'N/A'}
              </span>
              {lastComplianceScore !== null && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  lastComplianceScore >= 90 ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-400' :
                  lastComplianceScore >= 75 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-400' :
                  'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-400'
                }`}>
                  {lastComplianceScore >= 90 ? 'Compliant' : 'Requires Attention'}
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2">
              Based on audit submitted on {latestAudit ? new Date(latestAudit.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'N/A'}
            </p>
          </div>
        </div>

        {/* Total Audits Filed Card */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <History className="h-5.5 w-5.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Audits Conducted By You</p>
            <h3 className="text-2xl font-extrabold tracking-tight mt-1">{totalAudits} Filed</h3>
            <button 
              onClick={onViewHistory}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold mt-2.5 block text-left"
            >
              Review past records logs
            </button>
          </div>
        </div>

        {/* Next Scheduled Cycle Card */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Calendar className="h-5.5 w-5.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Next Campus Audit Deadline</p>
            <h3 className="text-2xl font-extrabold tracking-tight mt-1">
              {isAuditDue ? "Due Today" : `${daysRemaining} Days Left`}
            </h3>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-2 truncate">
              Target Date: {nextAuditDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Submissions Table */}
      <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Your Recent Submissions</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Historical verification forms submitted under your session.</p>
          </div>
          <button 
            onClick={onViewHistory}
            className="text-xs font-bold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 rounded-lg transition-colors bg-transparent"
          >
            Show All
          </button>
        </div>

        {myRecords.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 dark:text-zinc-400 text-sm">
            You haven't submitted any audits yet. Click "Start 15-Day Audit" to file your first.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  <th className="py-3 px-6">Audit ID</th>
                  <th className="py-3 px-6">Submission Date</th>
                  <th className="py-3 px-6 text-center">Compliance Score</th>
                  <th className="py-3 px-6">Geofence Status</th>
                  <th className="py-3 px-6">Admin Review Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/50 text-sm">
                {myRecords.slice(0, 3).map((rec) => (
                  <tr key={rec.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold text-zinc-500 dark:text-zinc-400 text-xs">{rec.id}</td>
                    <td className="py-4 px-6">
                      {new Date(rec.date).toLocaleString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className={`font-mono font-bold px-2 py-0.5 rounded ${
                        rec.complianceScore >= 90 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' :
                        rec.complianceScore >= 75 ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' :
                        'text-rose-600 bg-rose-50 dark:bg-rose-950/20'
                      }`}>
                        {rec.complianceScore}%
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold rounded px-2.5 py-0.5 border ${
                        rec.verification.geofence.status === 'Pass' 
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/25'
                          : 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border-rose-200/50 dark:border-rose-900/25'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${rec.verification.geofence.status === 'Pass' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                        {rec.verification.geofence.status === 'Pass' ? 'Verified Location' : 'Geofence Exception'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded ${
                        rec.status === 'Approved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' :
                        rec.status === 'Warning' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400' :
                        'bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button 
                        onClick={() => setSelectedAudit(rec)}
                        className="p-1 rounded text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors inline-flex items-center gap-1 text-xs font-bold"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details View Modal */}
      {selectedAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl">
            <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-[#fbfbfb] dark:bg-[#0d0d10] rounded-t-xl">
              <div>
                <h3 className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Audit Details Verification</h3>
                <p className="text-xs font-mono text-zinc-400 dark:text-zinc-500 mt-0.5">{selectedAudit.id}</p>
              </div>
              <button 
                onClick={() => setSelectedAudit(null)}
                className="text-zinc-400 hover:text-zinc-500 dark:hover:text-zinc-300 p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Close
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* Telemetry Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                <div>
                  <span className="block text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">COMPLIANCE SCORE</span>
                  <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">{selectedAudit.complianceScore}%</span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">GEOFENCE STATUS</span>
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{selectedAudit.verification.geofence.status}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">CAMPUS NETWORK IP</span>
                  <span className="text-xs font-mono font-bold text-zinc-650 dark:text-zinc-350">{selectedAudit.verification.network.ipAddress}</span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">REVIEW STATUS</span>
                  <span className={`text-xs font-bold ${
                    selectedAudit.status === 'Approved' ? 'text-emerald-600' :
                    selectedAudit.status === 'Warning' ? 'text-amber-500' : 'text-rose-500'
                  }`}>{selectedAudit.status}</span>
                </div>
              </div>

              {/* Geofence Data Visual */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Location Telemetry Logs</h4>
                <div className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-lg flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-500" />
                    <span className="font-semibold">GPS Target Match:</span>
                    <span className="text-zinc-600 dark:text-zinc-450">{selectedAudit.verification.geofence.lat.toFixed(5)}, {selectedAudit.verification.geofence.lng.toFixed(5)}</span>
                  </div>
                  <span className="text-zinc-400">Deviation: ~{selectedAudit.verification.geofence.distanceMeters.toFixed(1)}m</span>
                </div>
              </div>

              {/* Checklist verification list */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Itemized Check List Summary</h4>
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
                  {selectedAudit.checklist.map((item, idx) => (
                    <div key={idx} className="p-3 flex justify-between items-start gap-4 text-xs hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10">
                      <div>
                        <span className="font-mono text-[10px] bg-zinc-100 dark:bg-zinc-800 px-1 rounded font-semibold text-zinc-500 mr-2">{item.id}</span>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">Notes:</span>
                        <p className="text-zinc-600 dark:text-zinc-400 mt-0.5">{item.notes || 'No comments entered.'}</p>
                      </div>
                      <span className={`font-semibold shrink-0 px-2 py-0.5 rounded ${
                        item.status === 'Pass' ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' : 'bg-rose-50 dark:bg-rose-950/20 text-rose-600'
                      }`}>
                        {item.status === 'Pass' ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Photo Evidence */}
              {selectedAudit.evidencePhotos && selectedAudit.evidencePhotos.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Webcam Photo Evidence</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {selectedAudit.evidencePhotos.map((photo, idx) => (
                      <div key={idx} className="border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden bg-zinc-50 dark:bg-zinc-900/30">
                        <img src={photo.url} alt={photo.description} className="w-full h-32 object-cover" />
                        <div className="p-2 text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
                          {photo.itemId}: {photo.description}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Admin Remarks */}
              {selectedAudit.adminRemarks && (
                <div className="p-4 bg-blue-50/50 dark:bg-blue-950/10 border border-blue-150 dark:border-blue-900/30 rounded-lg text-xs">
                  <h4 className="font-bold text-blue-800 dark:text-blue-400 mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Administrator Feedback</span>
                  </h4>
                  <p className="text-blue-900 dark:text-blue-300 leading-relaxed">{selectedAudit.adminRemarks}</p>
                  <p className="text-[10px] text-blue-500 mt-2 font-semibold">Reviewed by: {selectedAudit.reviewedBy}</p>
                </div>
              )}

            </div>
            
            <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 flex justify-end bg-[#fbfbfb] dark:bg-[#0d0d10] rounded-b-xl">
              <button
                onClick={() => setSelectedAudit(null)}
                className="bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 font-semibold text-xs rounded-lg px-4 py-2 transition-colors"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
