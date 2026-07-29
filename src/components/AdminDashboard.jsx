import React from 'react';
import ReactECharts from 'echarts-for-react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Users, 
  Activity, 
  TrendingUp, 
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function AdminDashboard({ records, checklist, onViewRecords }) {
  
  // Calculations
  const totalAudits = records.length;
  
  const approvedAudits = records.filter(r => r.status === 'Approved').length;
  const warningAudits = records.filter(r => r.status === 'Warning').length;
  const rejectedAudits = records.filter(r => r.status === 'Rejected').length; // Proxy audits flagged

  // Calculate overall compliance rating (average of last 5 audits)
  const sortedRecords = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));
  const recentScoreRuns = sortedRecords.slice(0, 5);
  const averageCompliance = Math.round(
    recentScoreRuns.reduce((sum, r) => sum + r.complianceScore, 0) / (recentScoreRuns.length || 1)
  );

  // Critical Alerts list: Expired meds, AED battery fail, or flagged Proxy submissions
  const criticalAlerts = [];
  records.forEach(rec => {
    // Geofence failed is a proxy attempt
    if (rec.verification.geofence.status === 'Fail') {
      criticalAlerts.push({
        type: 'proxy',
        message: `Flagged Proxy Audit Attempt by ${rec.auditorName}`,
        date: rec.date,
        detail: `Location coordinates outside campus boundary (${rec.verification.geofence.distanceMeters.toFixed(0)}m deviation).`,
        badge: 'Critical Security'
      });
    }
    
    // Checklist failures
    rec.checklist.forEach(item => {
      if (item.status === 'Fail') {
        const itemInfo = checklist.find(c => c.id === item.id);
        criticalAlerts.push({
          type: 'inspection_fail',
          message: `${itemInfo ? itemInfo.question : item.id} Failed Inspection`,
          date: rec.date,
          detail: `Auditor reported: "${item.notes}" (Audit ID: ${rec.id})`,
          badge: 'Compliance Issue'
        });
      }
    });
  });

  // Sort alerts by date desc
  const sortedAlerts = [...criticalAlerts].sort((a, b) => new Date(b.date) - new Date(a.date));

  // --- Chart Configurations ---
  
  // 1. Compliance Score Trend Line Chart (past audits chronological order)
  const lineChartData = [...records]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(r => ({
      date: new Date(r.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      score: r.complianceScore,
      status: r.status
    }));

  const lineOption = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e4e4e7',
      textStyle: { color: '#09090b', fontFamily: 'Inter, sans-serif' },
      formatter: function(params) {
        const data = params[0];
        return `<div class="font-sans text-xs p-1">
          <p class="font-bold text-zinc-500">${data.name}</p>
          <p class="text-sm font-bold mt-1 text-blue-600">Compliance: ${data.value}%</p>
        </div>`;
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: lineChartData.map(d => d.date),
      boundaryGap: false,
      axisLine: { lineStyle: { color: '#71717a' } },
      axisLabel: { fontFamily: 'Inter, sans-serif' }
    },
    yAxis: {
      type: 'value',
      min: 50,
      max: 100,
      axisLine: { lineStyle: { color: '#71717a' } },
      splitLine: { lineStyle: { color: '#e4e4e7', type: 'dashed' } },
      axisLabel: { fontFamily: 'Inter, sans-serif' }
    },
    series: [
      {
        name: 'Compliance Score',
        type: 'line',
        data: lineChartData.map(d => d.score),
        smooth: true,
        symbolSize: 8,
        lineStyle: {
          width: 3,
          color: '#3b82f6'
        },
        itemStyle: {
          color: '#3b82f6'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(59, 130, 246, 0.25)' },
              { offset: 1, color: 'rgba(59, 130, 246, 0.01)' }
            ]
          }
        }
      }
    ]
  };

  // 2. Category Failure bar chart (Category-wise failures count)
  const categoryFailures = {};
  records.forEach(rec => {
    rec.checklist.forEach(item => {
      if (item.status === 'Fail') {
        const category = checklist.find(c => c.id === item.id)?.category || 'Other';
        categoryFailures[category] = (categoryFailures[category] || 0) + 1;
      }
    });
  });

  const barChartData = Object.entries(categoryFailures).map(([name, val]) => ({ name, val }));
  
  const barOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e4e4e7',
      textStyle: { color: '#09090b', fontFamily: 'Inter, sans-serif' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: barChartData.map(d => d.name),
      axisLine: { lineStyle: { color: '#71717a' } },
      axisLabel: { 
        fontFamily: 'Inter, sans-serif',
        interval: 0,
        formatter: function(value) {
          return value.length > 12 ? value.substring(0, 10) + '...' : value;
        }
      }
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      axisLine: { lineStyle: { color: '#71717a' } },
      splitLine: { lineStyle: { color: '#e4e4e7', type: 'dashed' } }
    },
    series: [
      {
        name: 'Failure Count',
        type: 'bar',
        barWidth: '40%',
        data: barChartData.map(d => d.val),
        itemStyle: {
          color: '#ef4444',
          borderRadius: [4, 4, 0, 0]
        }
      }
    ]
  };

  return (
    <div className="space-y-8">
      
      {/* Overview Head Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Medical Center Executive Dashboard</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Bannari Amman Institute of Technology — Quality Assurance & Compliance Registry.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold bg-zinc-100 dark:bg-zinc-900 px-3.5 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800">
            Simulated Time: July 28, 2026
          </span>
        </div>
      </div>

      {/* Analytics KPI Matrix Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Rating Score Card */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <TrendingUp className="h-5.5 w-5.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Avg Compliance Index</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-extrabold tracking-tight">{averageCompliance}%</span>
              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/20 px-1 rounded">Target 90%</span>
            </div>
            <p className="text-[11px] text-zinc-450 mt-2 font-medium">Running mean of last 5 audits</p>
          </div>
        </div>

        {/* Verification Status Pass Card */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5.5 w-5.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Approved Audits</p>
            <h3 className="text-2xl font-extrabold tracking-tight mt-1">{approvedAudits} Runs</h3>
            <p className="text-[11px] text-zinc-450 mt-2 font-medium">Zero compliance concerns reported</p>
          </div>
        </div>

        {/* Action Needed Card */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-5.5 w-5.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Unresolved Alerts</p>
            <h3 className="text-2xl font-extrabold tracking-tight mt-1">{warningAudits} Warnings</h3>
            <p className="text-[11px] text-zinc-450 mt-2 font-medium">Flagged equipment or document alerts</p>
          </div>
        </div>

        {/* Proxy Audit Attempts Card */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 flex items-center justify-center shrink-0">
            <XCircle className="h-5.5 w-5.5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Proxy Audit Alerts</p>
            <h3 className="text-2xl font-extrabold tracking-tight mt-1 text-rose-600 dark:text-rose-450">{rejectedAudits} Blocked</h3>
            <p className="text-[11px] text-rose-550 dark:text-rose-500 mt-2 font-semibold">Location / token failure locks</p>
          </div>
        </div>

      </div>

      {/* Charts Grid (One chart per container row for readability) */}
      <div className="grid grid-cols-1 gap-6">
        
        {/* Compliance Trend Line Chart */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold tracking-tight">Fitness Compliance Trend</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Historical verification scores plotted chronologically</p>
            </div>
            <span className="text-[10px] text-zinc-400 font-mono">X: Date, Y: Compliance Score (%)</span>
          </div>
          <div className="h-72">
            <ReactECharts option={lineOption} style={{ height: '100%' }} />
          </div>
        </div>

        {/* Category Failures Bar Chart */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold tracking-tight">Checklist Category Deficiencies</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Frequency distribution of failures reported across key categories</p>
            </div>
            <span className="text-[10px] text-zinc-400 font-mono">High count indicates recurrent issues</span>
          </div>
          <div className="h-72">
            <ReactECharts option={barOption} style={{ height: '100%' }} />
          </div>
        </div>

      </div>

      {/* Main split grid: Critical Alerts vs Recent Audits Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Warning Alerts Feed */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm lg:col-span-1 flex flex-col max-h-[450px]">
          <div className="pb-4 border-b border-zinc-250/60 dark:border-zinc-800 flex items-center justify-between">
            <h3 className="text-sm font-bold tracking-tight">System Security & Compliance Alerts</h3>
            <span className="text-[10px] bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 font-semibold px-2 py-0.5 rounded">
              Live Feed
            </span>
          </div>

          <div className="flex-1 overflow-y-auto pt-4 space-y-3">
            {sortedAlerts.length === 0 ? (
              <div className="text-center py-12 text-zinc-450 text-xs">
                Zero security or compliance warnings reported.
              </div>
            ) : (
              sortedAlerts.map((alert, idx) => (
                <div 
                  key={idx} 
                  className={`p-3.5 border rounded-lg text-xs leading-relaxed space-y-1.5 transition-all ${
                    alert.type === 'proxy' 
                      ? 'bg-rose-50/50 dark:bg-rose-950/10 border-rose-200/50 dark:border-rose-900/30 text-rose-800 dark:text-rose-455'
                      : 'bg-amber-50/50 dark:bg-amber-950/10 border-amber-200/50 dark:border-amber-900/30 text-amber-800 dark:text-amber-400'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold tracking-wide uppercase text-[9px]">{alert.badge}</span>
                    <span className="text-[9px] text-zinc-400">
                      {new Date(alert.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </span>
                  </div>
                  <p className="font-bold text-zinc-900 dark:text-zinc-100">{alert.message}</p>
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400">{alert.detail}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Audits Table Overview */}
        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm lg:col-span-2 flex flex-col">
          <div className="pb-4 border-b border-zinc-250/60 dark:border-zinc-800 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold tracking-tight">Recent Verification Audits</h3>
              <p className="text-[11px] text-zinc-550 mt-0.5">Summary of fitness audits received.</p>
            </div>
            <button 
              onClick={onViewRecords}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline bg-transparent"
            >
              Open Audit Registry
            </button>
          </div>

          <div className="overflow-x-auto flex-1 mt-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider border-b border-zinc-200 dark:border-zinc-800 pb-2">
                  <th className="py-2.5">Audit ID</th>
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5">Faculty Auditor</th>
                  <th className="py-2.5 text-center">Score</th>
                  <th className="py-2.5">Verification</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-zinc-100 dark:divide-zinc-800/40">
                {sortedRecords.slice(0, 4).map((rec) => (
                  <tr key={rec.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                    <td className="py-3 font-mono font-bold text-zinc-500 dark:text-zinc-450">{rec.id}</td>
                    <td className="py-3">
                      {new Date(rec.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-3">
                      <p className="font-semibold text-zinc-850 dark:text-zinc-150">{rec.auditorName}</p>
                      <p className="text-[10px] text-zinc-450 truncate">{rec.auditorDept}</p>
                    </td>
                    <td className="py-3 text-center">
                      <span className={`font-mono font-bold px-1.5 py-0.5 rounded ${
                        rec.complianceScore >= 90 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' :
                        rec.complianceScore >= 75 ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' :
                        'text-rose-600 bg-rose-50 dark:bg-rose-950/20'
                      }`}>
                        {rec.complianceScore}%
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1 font-semibold rounded px-1.5 py-0.5 border ${
                        rec.verification.geofence.status === 'Pass' 
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-450 border-emerald-100'
                          : 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-450 border-rose-100'
                      }`}>
                        {rec.verification.geofence.status === 'Pass' ? 'On-Site GPS' : 'Geofence Breach'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        rec.status === 'Approved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30' :
                        rec.status === 'Warning' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/30' :
                        'bg-rose-100 text-rose-800 dark:bg-rose-950/30'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
