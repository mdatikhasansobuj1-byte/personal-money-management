import React from 'react';
import { AppLanguage, AppTheme, UserRole, AuthSessionMode } from '../../types';
import { Menu, Globe, Moon, Sun, Plus, Search, ShieldCheck, LogOut, User, Cloud, HardDrive, Link2, Share2 } from 'lucide-react';

interface HeaderProps {
  language: AppLanguage;
  onLanguageToggle: () => void;
  theme: AppTheme;
  onThemeToggle: () => void;
  onMobileMenuOpen: () => void;
  onQuickAddTx: () => void;
  userRole?: UserRole;
  onRoleToggle?: () => void;
  sessionMode?: AuthSessionMode;
  userEmail?: string;
  userName?: string;
  userUid?: string;
  onSignOut?: () => void;
  onOpenAuthModal?: () => void;
  onOpenInviteModal?: () => void;
}


export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageToggle,
  theme,
  onThemeToggle,
  onMobileMenuOpen,
  onQuickAddTx,
  userRole = 'owner',
  onRoleToggle,
  sessionMode = 'guest',
  userEmail,
  userName,
  userUid,
  onSignOut,
  onOpenAuthModal,
  onOpenInviteModal,
}) => {
  const isBn = language === 'bn';
  const isOwner = userRole === 'owner';
  const isGuest = sessionMode === 'guest';

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-4 flex-1">
        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={onMobileMenuOpen}
          className="p-1.5 rounded text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden transition"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* High Density Global Search Box */}
        <div className="relative w-full max-w-sm hidden md:block">
          <input
            type="text"
            placeholder={isBn ? 'লেনদেন, অ্যাকাউন্ট বা ক্যাটাগরি খুঁজুন...' : 'Search transactions, accounts, categories...'}
            className="w-full pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        </div>
      </div>

      {/* Header Right Action Group */}
      <div className="flex items-center gap-2">
        {/* Short Invite Link Button */}
        {onOpenInviteModal && (
          <button
            type="button"
            onClick={onOpenInviteModal}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/80 dark:hover:bg-indigo-900/80 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 text-xs font-bold transition cursor-pointer"
            title="Create Short Invitation Link"
          >
            <Link2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline">{isBn ? 'ইনভাইট লিংক' : 'Invite'}</span>
          </button>
        )}

        {/* Guest Mode vs Cloud Sync Indicator */}
        {isGuest ? (
          <button
            type="button"
            onClick={onOpenAuthModal}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 transition cursor-pointer"
            title="You are using Guest Mode. Click to sign in and backup data."
          >
            <HardDrive className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>GUEST MODE</span>
          </button>
        ) : (
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 text-xs font-bold"
            title="Connected to Firebase Cloud Backup"
          >
            <Cloud className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>CLOUD SYNCED</span>
          </div>
        )}

        {/* Role Toggle Switcher in Header */}
        {onRoleToggle && (
          <button
            type="button"
            onClick={onRoleToggle}
            className={`px-2 py-1.5 rounded text-xs font-bold transition flex items-center gap-1 border ${
              isOwner
                ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
            title="Switch between Owner and Normal User roles"
          >
            <ShieldCheck className={`w-3.5 h-3.5 ${isOwner ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`} />
            <span>{isOwner ? 'OWNER' : 'USER'}</span>
          </button>
        )}

        {/* Language Toggle */}
        <button
          type="button"
          onClick={onLanguageToggle}
          className="px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition flex items-center gap-1"
        >
          <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>{language === 'en' ? 'EN' : 'বাংলা'}</span>
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onThemeToggle}
          className="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        </button>

        {/* Add Transaction Button */}
        <button
          type="button"
          onClick={onQuickAddTx}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1 shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">{isBn ? 'নতুন লেনদেন' : 'Add Txn'}</span>
        </button>

        {/* User Account / Auth Actions */}
        <div className="flex items-center gap-2 pl-1 border-l border-slate-200 dark:border-slate-800">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
              {userName || (userRole === 'user' ? (isBn ? 'সাধারণ ব্যবহারকারী' : 'Standard User') : (isBn ? 'ওয়েলথহাব ওনার' : 'WealthHub Owner'))}
            </span>
            <span className="text-[10px] text-slate-500 font-mono leading-tight">
              {userEmail || (userRole === 'user' ? 'user@wealthhub.app' : 'owner@wealthhub.app')}
            </span>
          </div>

          {isGuest ? (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-3 py-1.5 rounded text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-200 transition cursor-pointer"
            >
              {isBn ? 'সাইন ইন' : 'Sign In'}
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <div
                className={`h-8 w-8 rounded-full ${isOwner ? 'bg-amber-500 text-slate-950 font-black' : 'bg-indigo-600 text-white font-bold'} flex items-center justify-center text-xs shrink-0 cursor-pointer shadow-xs`}
                title={`User: ${userName || userEmail || 'User'}\nRole: ${userRole.toUpperCase()}\nUID: ${userUid || 'Guest/Sync'}`}
              >
                {userName ? userName.substring(0, 2).toUpperCase() : (isOwner ? 'OW' : 'SU')}
              </div>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
