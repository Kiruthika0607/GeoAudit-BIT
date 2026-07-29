import React, { useState, useEffect } from 'react';
import { 
  MOCK_AUDITORS, 
  MOCK_ADMINS, 
  DEFAULT_GEOFENCE_SETTINGS, 
  DEFAULT_CHECKLIST_TEMPLATE, 
  INITIAL_AUDIT_RECORDS 
} from './data/mockData';
import Login from './components/Login';
import AuditorDashboard from './components/AuditorDashboard';
import AuditWizard from './components/AuditWizard';
import AdminDashboard from './components/AdminDashboard';
import AdminRecords from './components/AdminRecords';
import AdminChecklistManager from './components/AdminChecklistManager';
import AdminSettings from './components/AdminSettings';
import { 
  LayoutDashboard, 
  ClipboardCheck, 
  History, 
  HelpCircle, 
  BarChart3, 
  ShieldCheck, 
  Settings2, 
  Users, 
  Sliders, 
  LogOut, 
  Sun, 
  Moon, 
  MapPin, 
  Wifi, 
  User, 
  ChevronRight, 
  Building2,
  Menu,
  X
} from 'lucide-react';

export default function App() {
  // Authentication & Session
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('geoaudit_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Dark Mode Theme
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('geoaudit_darkmode');
    return saved === 'true' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Core System States (simulating DB persistence)
  const [systemSettings, setSystemSettings] = useState(() => {
    const saved = localStorage.getItem('geoaudit_settings');
    return saved ? JSON.parse(saved) : DEFAULT_GEOFENCE_SETTINGS;
  });

  const [checklistTemplate, setChecklistTemplate] = useState(() => {
    const saved = localStorage.getItem('geoaudit_checklist');
    return saved ? JSON.parse(saved) : DEFAULT_CHECKLIST_TEMPLATE;
  });

  const [auditRecords, setAuditRecords] = useState(() => {
    const saved = localStorage.getItem('geoaudit_records');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_RECORDS;
  });

  // Active view in current role dashboard
  const [activeTab, setActiveTab] = useState('dashboard'); // auditor tabs: 'dashboard', 'perform-audit', 'history' | admin tabs: 'overview', 'records', 'checklists', 'auditors', 'settings'

  // Mobile sidebar menu toggle
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync state changes to LocalStorage
  useEffect(() => {
    localStorage.setItem('geoaudit_settings', JSON.stringify(systemSettings));
  }, [systemSettings]);

  useEffect(() => {
    localStorage.setItem('geoaudit_checklist', JSON.stringify(checklistTemplate));
  }, [checklistTemplate]);

  useEffect(() => {
    localStorage.setItem('geoaudit_records', JSON.stringify(auditRecords));
  }, [auditRecords]);

  // Handle dark mode side effects
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('geoaudit_darkmode', isDarkMode ? 'true' : 'false');
  }, [isDarkMode]);

  // Auth Handlers
  const handleLogin = (user, role) => {
    const sessionData = { ...user, role };
    setCurrentUser(sessionData);
    localStorage.setItem('geoaudit_user', JSON.stringify(sessionData));
    setActiveTab(role === 'Admin' ? 'overview' : 'dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('geoaudit_user');
  };

  // Add new audit record
  const handleAddRecord = (newRecord) => {
    setAuditRecords(prev => [newRecord, ...prev]);
  };

  // Update audit record (e.g. admin review)
  const handleUpdateRecord = (updatedRecord) => {
    setAuditRecords(prev => prev.map(rec => rec.id === updatedRecord.id ? updatedRecord : rec));
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />;
  }

  const isAdmin = currentUser.role === 'Admin';

  // Navigation Links based on role
  const navigationItems = isAdmin ? [
    { id: 'overview', label: 'Executive Analytics', icon: BarChart3 },
    { id: 'records', label: 'Audit Records', icon: ShieldCheck },
    { id: 'checklists', label: 'Checklist Settings', icon: Settings2 },
    { id: 'auditors', label: 'Faculty Directory', icon: Users },
    { id: 'settings', label: 'Security & Geofence', icon: Sliders }
  ] : [
    { id: 'dashboard', label: 'Auditor Workspace', icon: LayoutDashboard },
    { id: 'perform-audit', label: 'Start 15-Day Audit', icon: ClipboardCheck },
    { id: 'history', label: 'My Submissions', icon: History }
  ];

  return (
    <div className="min-h-screen flex bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-50 font-sans transition-colors duration-200">
      
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-zinc-950/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Navigation Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white dark:bg-[#0c0c0f] border-r border-zinc-200 dark:border-zinc-800 transition-transform duration-300 ease-in-out lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:static lg:flex'}
      `}>
        {/* College / App Logo Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-zinc-200 dark:border-zinc-800 bg-[#fbfbfb] dark:bg-[#0d0d10]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 dark:bg-blue-500 text-white shadow-sm shadow-blue-500/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100">GeoAudit</h1>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-semibold tracking-wide uppercase">BIT Sathy</p>
            </div>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${isActive 
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-l-2 border-blue-600 dark:border-blue-500' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200'}
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4.5 w-4.5" />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </nav>

        {/* User Info Foot Area */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-[#fbfbfb] dark:bg-[#0d0d10]">
          <div className="flex items-center gap-3 mb-3 p-2">
            <img 
              src={currentUser.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&h=150&q=80"} 
              alt={currentUser.name} 
              className="h-10 w-10 rounded-full border border-zinc-200 dark:border-zinc-800 object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-200 truncate">{currentUser.name}</p>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">{currentUser.role === 'Admin' ? 'Administrator' : currentUser.dept}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100 dark:hover:bg-rose-950/40 rounded-lg transition-colors border border-rose-100 dark:border-rose-950/30"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout Session</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Navbar */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0c0c0f] sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            
            {/* Context location badge */}
            <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800/80 font-medium">
              <Building2 className="h-3.5 w-3.5 text-blue-500" />
              <span>BIT Medical Center</span>
              <span className="h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700"></span>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500">Sathyamangalam</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle Button */}
            <button
              onClick={() => setIsDarkMode(prev => !prev)}
              className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Quick Status Badges */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-emerald-200/50 dark:border-emerald-900/30 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="hidden md:inline">Campus System:</span> Active
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Tab Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 max-w-[1600px] w-full mx-auto">
          {isAdmin ? (
            <>
              {activeTab === 'overview' && (
                <AdminDashboard 
                  records={auditRecords} 
                  checklist={checklistTemplate}
                  onViewRecords={() => setActiveTab('records')}
                />
              )}
              {activeTab === 'records' && (
                <AdminRecords 
                  records={auditRecords} 
                  onUpdateRecord={handleUpdateRecord} 
                />
              )}
              {activeTab === 'checklists' && (
                <AdminChecklistManager 
                  checklist={checklistTemplate} 
                  onUpdateChecklist={setChecklistTemplate} 
                />
              )}
              {activeTab === 'auditors' && (
                <div className="bg-white dark:bg-[#0c0c0f] rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
                  <div className="mb-6">
                    <h2 className="text-xl font-bold tracking-tight">Faculty Auditor Registry</h2>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      Approved staff authorized to conduct bi-weekly Fitness Certification Verification audits.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {MOCK_AUDITORS.map((auditor) => (
                      <div key={auditor.id} className="border border-zinc-200 dark:border-zinc-800 rounded-lg p-5 flex items-start gap-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                        <img 
                          src={auditor.avatar} 
                          alt={auditor.name} 
                          className="h-12 w-12 rounded-full object-cover border border-zinc-150 dark:border-zinc-850"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">{auditor.name}</h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium truncate mb-1">{auditor.dept}</p>
                          <p className="text-xs text-zinc-400 dark:text-zinc-500 font-mono select-all truncate mb-2">{auditor.email}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 font-semibold px-2 py-0.5 rounded">
                              {auditor.id}
                            </span>
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                              Last login: {auditor.lastActive}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {activeTab === 'settings' && (
                <AdminSettings 
                  settings={systemSettings} 
                  onUpdateSettings={setSystemSettings} 
                />
              )}
            </>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <AuditorDashboard 
                  currentUser={currentUser} 
                  records={auditRecords} 
                  onStartAudit={() => setActiveTab('perform-audit')} 
                  onViewHistory={() => setActiveTab('history')}
                />
              )}
              {activeTab === 'perform-audit' && (
                <AuditWizard 
                  currentUser={currentUser} 
                  settings={systemSettings} 
                  checklistTemplate={checklistTemplate}
                  onSubmitAudit={(newRecord) => {
                    handleAddRecord(newRecord);
                    setActiveTab('dashboard');
                  }}
                  onCancel={() => setActiveTab('dashboard')}
                />
              )}
              {activeTab === 'history' && (
                <div className="bg-white dark:bg-[#0c0c0f] rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
                  <div className="mb-6">
                    <h2 className="text-xl font-bold tracking-tight">Your Submitted Verification Audits</h2>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      View details and status of Fitness Certification audits you have completed for the BIT Medical Center.
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                          <th className="py-3 px-4">Audit ID</th>
                          <th className="py-3 px-4">Submission Date</th>
                          <th className="py-3 px-4 text-center">Score</th>
                          <th className="py-3 px-4">Geofence Status</th>
                          <th className="py-3 px-4">Network IP</th>
                          <th className="py-3 px-4">Admin Status</th>
                          <th className="py-3 px-4 text-right">Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/50 text-sm">
                        {auditRecords
                          .filter(r => r.auditorId === currentUser.id)
                          .map((rec) => (
                            <tr key={rec.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                              <td className="py-4.5 px-4 font-mono font-bold text-zinc-500 dark:text-zinc-400 text-xs">{rec.id}</td>
                              <td className="py-4.5 px-4">
                                {new Date(rec.date).toLocaleString('en-IN', {
                                  day: '2-digit', month: 'short', year: 'numeric',
                                  hour: '2-digit', minute: '2-digit'
                                })}
                              </td>
                              <td className="py-4.5 px-4 text-center">
                                <span className={`font-mono font-bold text-sm px-2 py-0.5 rounded ${
                                  rec.complianceScore >= 90 ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20' :
                                  rec.complianceScore >= 75 ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/20' :
                                  'text-rose-600 bg-rose-50 dark:bg-rose-950/20'
                                }`}>
                                  {rec.complianceScore}%
                                </span>
                              </td>
                              <td className="py-4.5 px-4">
                                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold rounded px-2.5 py-0.5 border ${
                                  rec.verification.geofence.status === 'Pass' 
                                    ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/25'
                                    : 'bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border-rose-200/50 dark:border-rose-900/25'
                                }`}>
                                  <span className={`h-1.5 w-1.5 rounded-full ${rec.verification.geofence.status === 'Pass' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                                  {rec.verification.geofence.status === 'Pass' ? `Verified (Within ${Math.round(rec.verification.geofence.distanceMeters)}m)` : 'Proxy Alerted'}
                                </span>
                              </td>
                              <td className="py-4.5 px-4 font-mono text-xs text-zinc-500 dark:text-zinc-400">{rec.verification.network.ipAddress}</td>
                              <td className="py-4.5 px-4">
                                <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded ${
                                  rec.status === 'Approved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' :
                                  rec.status === 'Warning' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400' :
                                  'bg-rose-100 text-rose-800 dark:bg-rose-950/30 dark:text-rose-400'
                                }`}>
                                  {rec.status}
                                </span>
                              </td>
                              <td className="py-4.5 px-4 text-right text-xs text-zinc-500 dark:text-zinc-400 max-w-xs truncate" title={rec.adminRemarks}>
                                {rec.adminRemarks || 'Awaiting Review'}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
