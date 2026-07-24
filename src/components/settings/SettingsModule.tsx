import React from 'react';
import { AppLanguage, AppTheme } from '../../types';
import { getAppSettings, saveAppSettings, resetMasterDataToDefault } from '../../services/storage';
import { Settings, Globe, Moon, Sun, RefreshCw, Download, Upload, Link2, Share2, Sparkles } from 'lucide-react';

interface SettingsModuleProps {
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  theme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
  onOpenInviteModal?: () => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  language,
  onLanguageChange,
  theme,
  onThemeChange,
  onOpenInviteModal,
}) => {
  const isBn = language === 'bn';

  const handleReset = () => {
    const confirmMsg = isBn
      ? 'আপনি কি নিশ্চিত যে সমস্ত ডেটা ডিফল্ট অবস্থায় রিসেট করতে চান?'
      : 'Are you sure you want to reset all master data to default templates?';
    if (window.confirm(confirmMsg)) {
      resetMasterDataToDefault();
      alert(isBn ? 'ডেটা সফলভাবে রিসেট করা হয়েছে!' : 'Master data re-seeded successfully!');
    }
  };

  const handleExportBackup = () => {
    const backupData: Record<string, any> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('mwh_')) {
        backupData[key] = JSON.parse(localStorage.getItem(key) || '{}');
      }
    }
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my_wealth_hub_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'সিস্টেম সেটিংস' : 'System & App Settings'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isBn ? 'ভাষা, থিম এবং ডেটা ব্যাকআপ কাস্টমাইজ করুন' : 'Customize language, theme, and data backups'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-6">
        {/* Language Option */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <Globe className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'ভাষা (Language)' : 'System Language'}
              </h3>
              <p className="text-xs text-slate-400">
                {isBn ? 'ইংরেজি বা বাংলা ভাষা চয়ন করুন' : 'Switch interface between English and Bangla'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg ${
                language === 'en' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('bn')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg ${
                language === 'bn' ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        {/* Theme Option */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'থিম (Theme Mode)' : 'Appearance Theme'}
              </h3>
              <p className="text-xs text-slate-400">
                {isBn ? 'লাইট বা ডার্ক মোড' : 'Light or dark theme mode'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => onThemeChange('light')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg ${
                theme === 'light' ? 'bg-white dark:bg-slate-700 text-amber-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => onThemeChange('dark')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg ${
                theme === 'dark' ? 'bg-white dark:bg-slate-700 text-indigo-400 shadow-2xs' : 'text-slate-500'
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        {/* Invitation Link Generator Option */}
        {onOpenInviteModal && (
          <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                <Link2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>{isBn ? 'ইউজার ইনভিটেশন শর্ট লিংক' : 'User Invitation Short Link'}</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-mono border border-indigo-500/20 font-bold">
                    INVITE
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  {isBn ? 'অন্যান্য মেম্বারদের প্ল্যাটফর্মে যুক্ত হতে কাস্টম শর্ট লিংক ও QR কোড পাঠান' : 'Create short, trackable invite links or QR codes for family & co-users'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenInviteModal}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isBn ? 'লিংক তৈরি করুন' : 'Create Short Link'}</span>
            </button>
          </div>
        )}

        {/* Backup / Export */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <Download className="w-5 h-5 text-emerald-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'ডেটা ব্যাকআপ এক্সপোর্ট' : 'Export JSON Backup'}
              </h3>
              <p className="text-xs text-slate-400">
                {isBn ? 'আপনার সমস্ত ক্যাটাগরি ও লেনদেনের ফাইল ডাউনলোড করুন' : 'Download all your categories and master data'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportBackup}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-semibold text-xs transition"
          >
            {isBn ? 'ডাউনলোড ব্যাকআপ' : 'Download JSON'}
          </button>
        </div>

        {/* Master Reset */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-rose-500" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'মাস্টার ডেটা রিসেট' : 'Re-seed Master Data'}
              </h3>
              <p className="text-xs text-slate-400">
                {isBn ? 'ডিফল্ট ক্যাটাগরি ও ব্যাংক টেমপ্লেট পুনরায় রিসেট করুন' : 'Restore default category tree and accounts'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950 hover:bg-rose-100 text-rose-600 dark:text-rose-400 font-semibold text-xs transition"
          >
            {isBn ? 'রিসেট করুন' : 'Reset Master Data'}
          </button>
        </div>
      </div>
    </div>
  );
};
