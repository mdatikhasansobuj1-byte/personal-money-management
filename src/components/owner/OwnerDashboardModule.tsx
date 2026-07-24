import React, { useState, useEffect } from 'react';
import {
  getOwnerAnalytics,
  getSystemHealth,
  getUsersMetaData,
  getAnnouncements,
  addAnnouncement,
  toggleAnnouncement,
  deleteAnnouncement,
  getSystemLogs,
  clearSystemLogs,
  getAuditLogs,
  addAuditLog,
} from '../../services/ownerService';
import {
  getAppSettings,
  saveAppSettings,
  getCurrencies,
  resetMasterDataToDefault,
} from '../../services/storage';
import {
  ShieldAlert,
  Users,
  Activity,
  Database,
  Server,
  Lock,
  Megaphone,
  Terminal,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Plus,
  Trash2,
  Sliders,
  HardDrive,
  Cpu,
  Layers,
  Globe,
  UserCheck,
  ShieldCheck,
  Clock,
  Radio,
  ToggleLeft,
  ToggleRight,
  Code2,
  Crown,
} from 'lucide-react';
import { OwnershipManagementModule } from './OwnershipManagementModule';

interface OwnerDashboardModuleProps {
  language?: 'en' | 'bn';
  onSwitchToFinance: () => void;
  onOpenInviteModal?: () => void;
}

export const OwnerDashboardModule: React.FC<OwnerDashboardModuleProps> = ({
  language = 'en',
  onSwitchToFinance,
  onOpenInviteModal,
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'health' | 'users' | 'announcements' | 'logs' | 'settings' | 'ownership'>('analytics');
  const [analytics, setAnalytics] = useState(getOwnerAnalytics());
  const [health, setHealth] = useState(getSystemHealth());
  const [users, setUsers] = useState(getUsersMetaData());
  const [announcements, setAnnouncements] = useState(getAnnouncements());
  const [systemLogs, setSystemLogs] = useState(getSystemLogs());
  const [auditLogs, setAuditLogs] = useState(getAuditLogs());
  const [appSettings, setAppSettings] = useState(getAppSettings());
  const currencies = getCurrencies();

  // Announcement Form State
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annType, setAnnType] = useState<'info' | 'warning' | 'urgent'>('info');

  const isBn = language === 'bn';

  const reloadAll = () => {
    setAnalytics(getOwnerAnalytics());
    setHealth(getSystemHealth());
    setUsers(getUsersMetaData());
    setAnnouncements(getAnnouncements());
    setSystemLogs(getSystemLogs());
    setAuditLogs(getAuditLogs());
    setAppSettings(getAppSettings());
  };

  useEffect(() => {
    reloadAll();
  }, []);

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;
    addAnnouncement(annTitle.trim(), annContent.trim(), annType);
    setAnnTitle('');
    setAnnContent('');
    setAnnouncements(getAnnouncements());
    setAuditLogs(getAuditLogs());
  };

  const handleToggleMaintenance = () => {
    const updated = { ...appSettings, maintenanceMode: !appSettings.maintenanceMode };
    saveAppSettings(updated);
    setAppSettings(updated);
    addAuditLog('TOGGLE_MAINTENANCE_MODE', `Maintenance set to ${updated.maintenanceMode}`);
    setAuditLogs(getAuditLogs());
  };

  const handleToggleRegistrations = () => {
    const updated = { ...appSettings, allowNewRegistrations: !appSettings.allowNewRegistrations };
    saveAppSettings(updated);
    setAppSettings(updated);
    addAuditLog('TOGGLE_NEW_REGISTRATIONS', `Registrations set to ${updated.allowNewRegistrations}`);
    setAuditLogs(getAuditLogs());
  };

  const handleResetSeedTemplates = () => {
    if (window.confirm(isBn ? 'ডিফল্ট মাস্টার টেমপ্লেট রিসেট করবেন?' : 'Reset master seed template data for new user registrations?')) {
      resetMasterDataToDefault();
      addAuditLog('RESET_SEED_DATA', 'Master templates re-seeded');
      reloadAll();
      alert(isBn ? 'মাস্টার টেমপ্লেট রিসেট হয়েছে' : 'Master seed templates reset successfully!');
    }
  };

  return (
    <div className="space-y-5 select-none">
      {/* Top Banner Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0 shadow-sm">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight">
                {isBn ? 'ওনার ড্যাশবোর্ড ও অ্যাপ অ্যাডমিন কনসোল' : 'Owner Console & Application Administration'}
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-black tracking-widest bg-amber-500/20 text-amber-300 border border-amber-500/40">
                ROLE: OWNER
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isBn
                ? 'অ্যাপ্লিকেশন অ্যানালিটিক্স, সিস্টেম হেলথ এবং ইউজার ম্যানেজমেন্ট হাব।'
                : 'Central system analytics, service health, and platform governance.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={reloadAll}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isBn ? 'রিফ্রেশ' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            onClick={onSwitchToFinance}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>{isBn ? 'মাই ফাইন্যান্স ড্যাশবোর্ড »' : 'Go to My Finance »'}</span>
          </button>
        </div>
      </div>

      {/* STRICT PRIVACY BANNER */}
      <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-3 text-emerald-200 text-xs flex items-center gap-3">
        <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
        <div className="flex-1">
          <span className="font-bold">{isBn ? 'গোপনীয়তা প্রোটোকল সক্রিয়:' : 'User Privacy Guard Active:'} </span>
          <span>
            {isBn
              ? 'ওনার ড্যাশবোর্ড কোনো ইউজারের ব্যক্তিগত ফাইন্যান্সিয়াল ডেটা (আয়, ব্যয়, লেনদেন, ব্যাংক ব্যালেন্স) এক্সেস করতে পারে না।'
              : 'This console strictly processes anonymous application analytics and system health metrics. No individual financial records, incomes, or expenses are queried.'}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded text-[9px] font-black bg-emerald-900/80 text-emerald-300 uppercase border border-emerald-700/50">
          SECURE
        </span>
      </div>

      {/* High Density Sub-Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`px-3 py-2 rounded text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>{isBn ? 'অ্যানালিটিক্স ও মেট্রিক্স' : 'Analytics & Metrics'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('health')}
          className={`px-3 py-2 rounded text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'health'
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>{isBn ? 'সিস্টেম হেলথ' : 'System Health'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`px-3 py-2 rounded text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'users'
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{isBn ? 'ইউজার রেজিস্ট্রি' : 'User Registry'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('announcements')}
          className={`px-3 py-2 rounded text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'announcements'
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Megaphone className="w-3.5 h-3.5" />
          <span>{isBn ? 'অ্যানাউন্সমেন্ট' : 'Announcements'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('logs')}
          className={`px-3 py-2 rounded text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'logs'
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>{isBn ? 'সিস্টেম ও অডিট লগ' : 'Logs & Security'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`px-3 py-2 rounded text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'settings'
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>{isBn ? 'অ্যাপ কনফিগারেশন' : 'App Config & Seed'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ownership')}
          className={`px-3 py-2 rounded text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'ownership'
              ? 'bg-amber-600 text-white'
              : 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 font-bold'
          }`}
        >
          <Crown className="w-3.5 h-3.5" />
          <span>{isBn ? 'ওনারশিপ ট্রান্সফার' : 'Ownership Transfer'}</span>
        </button>
      </div>

      {/* --- TAB 1: ANALYTICS & METRICS --- */}
      {activeTab === 'analytics' && (
        <div className="space-y-5">
          {/* Top High Density Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                <span>{isBn ? 'মোট রেজিস্টার্ড ইউজার' : 'Total Registered Users'}</span>
                <Users className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100">
                {analytics.totalRegisteredUsers.toLocaleString()}
              </div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                +{analytics.newUsersToday} {isBn ? 'আজ নতুন নিবন্ধিত' : 'new today'}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                <span>{isBn ? 'সক্রিয় ইউজার (আজ)' : 'Active Users Today'}</span>
                <UserCheck className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {analytics.activeUsersToday}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                DAU: {analytics.dailyActiveUsers} | MAU: {analytics.monthlyActiveUsers}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                <span>{isBn ? 'সাইন-ইন মাধ্যম' : 'Auth Methods'}</span>
                <ShieldCheck className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1 space-y-0.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Google Auth:</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{analytics.googleSignIns}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Email Signups:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{analytics.emailSignUps}</span>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                <span>{isBn ? 'মোট প্ল্যাটফর্ম অ্যাক্টিভিটি' : 'Platform Activity'}</span>
                <Layers className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100">
                {analytics.totalTransactionsCount} <span className="text-xs text-slate-400 font-normal">{isBn ? 'মোট লেনদেন গণনা' : 'Total Txns Count'}</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                {analytics.totalAccountsCreated} {isBn ? 'অ্যাকাউন্ট' : 'Accounts'} | {analytics.totalCategoriesCreated} {isBn ? 'ক্যাটাগরি' : 'Categories'}
              </div>
            </div>
          </div>

          {/* Detailed Activity & System Usage Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Usage Summary Table */}
            <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-2xs p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                {isBn ? 'প্ল্যাটফর্ম ইউজ মেট্রিক্স' : 'Platform Aggregate Usage Metrics'}
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{isBn ? 'সক্রিয় ইউজার (৭ দিন)' : '7-Day Active Users (WAU)'}</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{analytics.activeUsers7Days}</span>
                </div>

                <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{isBn ? 'সক্রিয় ইউজার (৩০ দিন)' : '30-Day Active Users (MAU)'}</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{analytics.activeUsers30Days}</span>
                </div>

                <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{isBn ? 'মোট ডেটা স্টোরেজ ব্যবহার' : 'Estimated Database Storage Used'}</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {(analytics.totalStorageUsedBytes / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>

                <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{isBn ? 'অ্যাপ্লিকেশন ভার্সন' : 'App Engine Version'}</span>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                    {analytics.appVersion}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1.5">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">{isBn ? 'ফায়ারবেস প্রজেক্ট স্ট্যাটাস' : 'Firebase Project Status'}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                    {analytics.firebaseProjectStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* Application Configuration Flags Quick Panel */}
            <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-2xs p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                {isBn ? 'সিস্টেম পলিসি স্ট্যাটাস' : 'Global Application Governance'}
              </h3>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-slate-100">{isBn ? 'মেইনটেন্যান্স মোড' : 'Maintenance Mode'}</p>
                    <p className="text-[10px] text-slate-400">{isBn ? 'নতুন অ্যাকসেস সাময়িক বন্ধ রাখুন' : 'Block standard traffic during upgrades'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleMaintenance}
                    className={`px-3 py-1 rounded text-xs font-bold transition flex items-center gap-1 ${
                      appSettings.maintenanceMode
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {appSettings.maintenanceMode ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    <span>{appSettings.maintenanceMode ? 'ENABLED' : 'OFF'}</span>
                  </button>
                </div>

                <div className="p-3 rounded border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-slate-100">{isBn ? 'নতুন ইউজার রেজিস্ট্রেশন' : 'New User Registrations'}</p>
                    <p className="text-[10px] text-slate-400">{isBn ? 'নতুন সাইন-আপ সক্রিয়/নিষ্ক্রিয় করুন' : 'Allow new account signups'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleRegistrations}
                    className={`px-3 py-1 rounded text-xs font-bold transition flex items-center gap-1 ${
                      appSettings.allowNewRegistrations
                        ? 'bg-emerald-600 text-white'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {appSettings.allowNewRegistrations ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    <span>{appSettings.allowNewRegistrations ? 'ALLOWED' : 'BLOCKED'}</span>
                  </button>
                </div>

                <div className="p-3 rounded border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-slate-100">{isBn ? 'ডিফল্ট মাস্টার কারেন্সি' : 'Default Platform Currency'}</p>
                    <p className="text-[10px] text-slate-400">{isBn ? 'প্রাথমিক কারেন্সি টেমপ্লেট' : 'Primary system anchor currency'}</p>
                  </div>
                  <span className="font-mono font-bold text-xs px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    {appSettings.defaultCurrency} (৳)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 2: SYSTEM HEALTH --- */}
      {activeTab === 'health' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase">{isBn ? 'অথেনটিকেশন সার্ভিস' : 'Auth Service'}</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 capitalize">{health.authStatus}</p>
              <p className="text-[10px] text-slate-400 mt-1">Firebase Authentication Latency: 14ms</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase">{isBn ? 'ফায়ারস্টোর ডাটাবেস' : 'Firestore DB'}</span>
                <Database className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 capitalize">{health.firestoreStatus}</p>
              <p className="text-[10px] text-slate-400 mt-1">Collections: {health.collectionsCount} active</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase">{isBn ? 'ক্লাউড স্টোরেজ' : 'Cloud Storage'}</span>
                <HardDrive className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 capitalize">{health.storageStatus}</p>
              <p className="text-[10px] text-slate-400 mt-1">Storage used: {(health.databaseSizeBytes / (1024 * 1024)).toFixed(2)} MB</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-4 rounded border border-slate-200 dark:border-slate-800 shadow-2xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase">{isBn ? 'হোস্টিং সার্ভিস' : 'Cloud Hosting'}</span>
                <Server className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 capitalize">{health.hostingStatus}</p>
              <p className="text-[10px] text-slate-400 mt-1">CDN Edge Nodes: Operational</p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 p-5 shadow-2xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span>{isBn ? 'ডাটাবেস ও সিস্টেম ব্যাকআপ বিবরণ' : 'Database Diagnostics & Backup Logs'}</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-100 dark:border-slate-800">
                <p className="text-slate-400">{isBn ? 'সর্বশেষ অটোমেটেড ব্যাকআপ' : 'Last Automated Backup'}</p>
                <p className="font-bold text-slate-800 dark:text-slate-200 mt-1">
                  {new Date(health.lastBackupTime).toLocaleString()}
                </p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-100 dark:border-slate-800">
                <p className="text-slate-400">{isBn ? 'ডাটাবেস কালেকশন সংখ্যা' : 'Firestore Collections Count'}</p>
                <p className="font-bold text-slate-800 dark:text-slate-200 mt-1">{health.collectionsCount} Collections</p>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-100 dark:border-slate-800">
                <p className="text-slate-400">{isBn ? 'ক্লাউড অটো-স্কেলিং' : 'Cloud Infrastructure Tier'}</p>
                <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-1">Auto-scale Active</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 3: ANONYMOUS USER REGISTRY --- */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/40">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {isBn ? 'নিবন্ধিত ইউজার তালিকা (ব্যক্তিগত ডেটামুক্ত)' : 'Registered User Accounts (Privacy Preserved)'}
              </h2>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {isBn
                  ? 'কেবল ইউজার আইডি, ইমেইল ও অ্যাকাউন্ট রোল প্রদর্শন করে।'
                  : 'Displays high-level user metadata only. Financial entries are never accessible.'}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
              {users.length} {isBn ? 'ইউজার' : 'Accounts'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[9px] font-bold border-b border-slate-100 dark:border-slate-800">
                  <th className="px-4 py-2.5">User ID</th>
                  <th className="px-4 py-2.5">Name & Email</th>
                  <th className="px-4 py-2.5">Role</th>
                  <th className="px-4 py-2.5">Auth Method</th>
                  <th className="px-4 py-2.5">Created At</th>
                  <th className="px-4 py-2.5">Last Active</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">{u.id}</td>
                    <td className="px-4 py-2.5 font-medium whitespace-nowrap">
                      <div className="text-slate-900 dark:text-slate-100 font-bold">{u.name}</div>
                      <div className="text-[10px] text-slate-400">{u.email}</div>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          u.role === 'owner'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap uppercase text-[10px] font-semibold text-slate-500">
                      {u.authProvider}
                    </td>
                    <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">
                      {new Date(u.lastActive).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400">
                        {u.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 4: ANNOUNCEMENTS --- */}
      {activeTab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Create Announcement Form */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 mb-3 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-indigo-600" />
              <span>{isBn ? 'নতুন ব্রডকাস্ট অ্যানাউন্সমেন্ট লিখুন' : 'Broadcast Announcement'}</span>
            </h3>

            <form onSubmit={handleCreateAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">
                  {isBn ? 'শিরোনাম' : 'Title'}
                </label>
                <input
                  type="text"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder={isBn ? 'যেমন: সিস্টেম আপডেট সম্পন্ন...' : 'e.g. Scheduled System Upgrade'}
                  className="w-full px-3 py-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">
                  {isBn ? 'টাইপ' : 'Priority Level'}
                </label>
                <select
                  value={annType}
                  onChange={(e) => setAnnType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="info">Info Notice</option>
                  <option value="warning">System Warning</option>
                  <option value="urgent">Urgent Action Required</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-300 font-bold mb-1">
                  {isBn ? 'বার্তা বিবরণ' : 'Announcement Message Body'}
                </label>
                <textarea
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  rows={3}
                  placeholder={isBn ? 'সংক্ষিপ্ত বার্তা টাইপ করুন...' : 'Type message to broadcast to all active users...'}
                  className="w-full px-3 py-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{isBn ? 'পাবলিশ করুন' : 'Publish Broadcast'}</span>
              </button>
            </form>
          </div>

          {/* Existing Announcements List */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 p-4 shadow-2xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800 pb-2 mb-2">
              {isBn ? 'সক্রিয় অ্যানাউন্সমেন্ট তালিকা' : 'Active System Broadcasts'}
            </h3>

            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                          a.type === 'urgent'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                            : a.type === 'warning'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        }`}
                      >
                        {a.type}
                      </span>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">{a.title}</h4>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{a.content}</p>
                    <p className="text-[10px] text-slate-400">{new Date(a.createdAt).toLocaleString()}</p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        toggleAnnouncement(a.id);
                        setAnnouncements(getAnnouncements());
                      }}
                      className={`px-2 py-1 rounded text-[10px] font-bold ${
                        a.isActive
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {a.isActive ? 'ACTIVE' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteAnnouncement(a.id);
                        setAnnouncements(getAnnouncements());
                      }}
                      className="p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 5: SYSTEM & AUDIT LOGS --- */}
      {activeTab === 'logs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* System Error & Telemetry Logs */}
          <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-2xs p-4 flex flex-col h-[450px]">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-indigo-500" />
                <span>{isBn ? 'সিস্টেম ও এরর লগ' : 'System & Error Logs'}</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  clearSystemLogs();
                  setSystemLogs([]);
                }}
                className="text-[10px] font-bold text-rose-600 dark:text-rose-400 hover:underline"
              >
                {isBn ? 'লগ ক্লিয়ার করুন' : 'Clear System Logs'}
              </button>
            </div>

            <div className="font-mono text-[11px] bg-slate-950 text-slate-200 p-3 rounded flex-1 overflow-y-auto space-y-2">
              {systemLogs.length === 0 ? (
                <div className="text-slate-500 italic py-4 text-center">No system errors or warning logs reported.</div>
              ) : (
                systemLogs.map((log) => (
                  <div key={log.id} className="border-b border-slate-800/80 pb-1.5 leading-tight">
                    <span className="text-slate-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{' '}
                    <span
                      className={`font-bold ${
                        log.level === 'error'
                          ? 'text-rose-400'
                          : log.level === 'warn'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {log.level.toUpperCase()}
                    </span>{' '}
                    <span className="text-indigo-300">[{log.source}]</span>: {log.message}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Owner Audit Security Trail */}
          <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 shadow-2xs p-4 flex flex-col h-[450px]">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-emerald-500" />
                <span>{isBn ? 'ওনার অডিট সিকিউরিটি ট্রেইল' : 'Owner Audit Security Trail'}</span>
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 text-xs">
              {auditLogs.map((aud) => (
                <div
                  key={aud.id}
                  className="p-2.5 rounded border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{aud.action}</span>
                    <p className="text-[10px] text-slate-400">{aud.target} • IP: {aud.ipAddress}</p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(aud.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 6: CONFIG & MASTER SEED SEEDING --- */}
      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 p-5 shadow-2xs space-y-5 max-w-3xl">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-indigo-600" />
            <span>{isBn ? 'সিস্টেম কনফিগারেশন ও ডিফল্ট সিড ডেটা' : 'System Configuration & Seed Template Governance'}</span>
          </h3>

          <div className="space-y-4 text-xs">
            {/* Currencies supported */}
            <div className="p-4 rounded border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-1">{isBn ? 'সমর্থিত মুদ্রা (Supported Currencies)' : 'Supported System Currencies'}</h4>
              <p className="text-slate-400 text-[11px] mb-3">
                {isBn ? 'নতুন ইউজারের প্ল্যাটফর্মে প্রাপ্ত প্রাথমিক মুদ্রা তালিকা' : 'Default list seeded into new user accounts'}
              </p>
              <div className="flex flex-wrap gap-2">
                {currencies.map((c) => (
                  <span
                    key={c.code}
                    className="px-2.5 py-1 rounded bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                  >
                    <span className="text-indigo-600 dark:text-indigo-400">{c.symbol}</span>
                    <span>{c.code} ({c.name})</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Re-seed master template data */}
            <div className="p-4 rounded border border-rose-100 dark:border-rose-950 bg-rose-50/40 dark:bg-rose-950/20 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-rose-800 dark:text-rose-300">{isBn ? 'ডিফল্ট সিস্টেম সিড টেমপ্লেট রিসেট' : 'Re-seed Default Seed Data Templates'}</h4>
                <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                  {isBn ? 'ডিফল্ট ক্যাটাগরি, ব্যাংক টেমপ্লেট ও ট্যাগ টেমপ্লেট রিসেট করুন' : 'Restores standard Bangladeshi banks, MFS, and category hierarchy templates'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleResetSeedTemplates}
                className="px-3.5 py-2 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition shrink-0 shadow-sm"
              >
                {isBn ? 'টেমপ্লেট রিসেট করুন' : 'Reset Master Seed Data'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 7: OWNERSHIP GOVERNANCE & TRANSFER --- */}
      {activeTab === 'ownership' && (
        <OwnershipManagementModule
          language={language}
          currentOwnerProfile={{
            uid: appSettings.currentUserId || 'owner_uid',
            displayName: appSettings.userProfile.name || 'Owner',
            email: appSettings.userProfile.email || '',
            role: 'owner',
            preferredLanguage: language,
            preferredCurrency: 'BDT',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }}
          onOwnershipTransferred={reloadAll}
          onOpenInviteModal={onOpenInviteModal}
        />
      )}
    </div>
  );
};
