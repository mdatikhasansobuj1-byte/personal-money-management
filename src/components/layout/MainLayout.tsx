import React, { useState, useEffect } from 'react';
import { AppLanguage, AppTheme, UserRole, AuthSessionMode, UserProfileData, Invitation } from '../../types';
import { getAppSettings, saveAppSettings } from '../../services/storage';
import { setUserRole } from '../../services/ownerService';
import {
  auth,
  logoutUser,
  getUserProfile,
  syncUserProfile,
  syncCloudDataToLocal,
  migrateLocalGuestDataToCloud,
} from '../../services/firebase';
import { redeemInvitation, getInvitationByCode } from '../../services/invitationService';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { AuthWelcomeModal } from '../auth/AuthWelcomeModal';
import { InviteModal } from '../invitation/InviteModal';
import { InviteWelcomeBanner } from '../invitation/InviteWelcomeBanner';
import { CategoryTreeView } from '../categories/CategoryTreeView';
import { AccountsModule } from '../accounts/AccountsModule';
import { TransactionsModule } from '../transactions/TransactionsModule';
import { CurrenciesModule } from '../currencies/CurrenciesModule';
import { SettingsModule } from '../settings/SettingsModule';
import { DashboardModule } from '../dashboard/DashboardModule';
import { OwnerDashboardModule } from '../owner/OwnerDashboardModule';
import { HardDrive, CloudUpload, Sparkles, CheckCircle2, ShieldCheck, X } from 'lucide-react';

import { AccessDenied } from '../common/AccessDenied';

export const MainLayout: React.FC = () => {
  const [settings, setSettings] = useState(getAppSettings());
  const [userRole, setRole] = useState<UserRole>(settings.userRole || 'owner');
  const [activeModule, setActiveModule] = useState<string>('categories'); // Start with category hierarchy view
  const [language, setLanguage] = useState<AppLanguage>(settings.language || 'en');
  const [theme, setTheme] = useState<AppTheme>(settings.theme || 'light');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Auth & Session States
  const [sessionMode, setSessionMode] = useState<AuthSessionMode>('guest');
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [showMigrationPrompt, setShowMigrationPrompt] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [migrationDone, setMigrationDone] = useState(false);

  // Short Invitation Link States
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteCodeFromUrl, setInviteCodeFromUrl] = useState<string | null>(null);
  const [activePendingInvite, setActivePendingInvite] = useState<Invitation | null>(null);

  // Check URL query parameters for invitation code on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('invite') || params.get('ref') || params.get('code');
      if (code) {
        const cleanCode = code.trim().toUpperCase();
        setInviteCodeFromUrl(cleanCode);
        getInvitationByCode(cleanCode).then((inv) => {
          if (inv && inv.status === 'active') {
            setActivePendingInvite(inv);
            setUserRole(inv.targetRole);
            setRole(inv.targetRole);
          }
        });
      }
    }
  }, []);

  // Apply dark mode class to html document element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);


  // Subscribe to Firebase Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setCurrentUser(fbUser);
        setSessionMode('authenticated');
        setShowWelcomeModal(false);

        // Fetch & Sync User Profile from Firestore to get Role & Preferences based on app_config
        const profile = await syncUserProfile(fbUser);
        setUserProfile(profile);
        setRole(profile.role);
        setUserRole(profile.role);
        setActiveModule('dashboard'); // Redirect to My Finance Dashboard on login

        // Sync Firestore Cloud Data to Local State
        await syncCloudDataToLocal(fbUser.uid);

        // Offer migration if user had guest data
        setShowMigrationPrompt(true);
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        setSessionMode('guest');
      }
    });

    return () => unsubscribe();
  }, []);

  // Handle role switching
  const handleRoleToggle = () => {
    const nextRole: UserRole = userRole === 'owner' ? 'user' : 'owner';
    setUserRole(nextRole);
    setRole(nextRole);
    const updated = getAppSettings();
    setSettings(updated);

    // If switching to user role while on owner-dashboard, revert to personal dashboard
    if (nextRole === 'user' && activeModule === 'owner-dashboard') {
      setActiveModule('dashboard');
    }
  };

  const handleLanguageToggle = () => {
    const nextLang: AppLanguage = language === 'en' ? 'bn' : 'en';
    setLanguage(nextLang);
    saveAppSettings({ ...getAppSettings(), language: nextLang });
  };

  const handleThemeToggle = () => {
    const nextTheme: AppTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    saveAppSettings({ ...getAppSettings(), theme: nextTheme });
  };

  const handleSignOut = async () => {
    await logoutUser();
    setSessionMode('guest');
    setShowWelcomeModal(true);
  };

  const handleMigrateGuestData = async () => {
    if (!currentUser) return;
    setMigrating(true);
    try {
      await migrateLocalGuestDataToCloud(currentUser.uid);
      setMigrationDone(true);
      setTimeout(() => {
        setShowMigrationPrompt(false);
        setMigrationDone(false);
      }, 3000);
    } catch (err) {
      console.error('Migration failed:', err);
    } finally {
      setMigrating(false);
    }
  };

  const renderModuleContent = () => {
    // Security check: non-owners cannot access owner-dashboard
    if (activeModule === 'owner-dashboard' && userRole !== 'owner') {
      return (
        <AccessDenied
          language={language}
          currentRole={userRole}
          requiredRole="owner"
          onGoBack={() => setActiveModule('dashboard')}
        />
      );
    }

    switch (activeModule) {
      case 'owner-dashboard':
        return (
          <OwnerDashboardModule
            language={language}
            onSwitchToFinance={() => setActiveModule('dashboard')}
            onOpenInviteModal={() => setShowInviteModal(true)}
          />
        );
      case 'dashboard':
        return <DashboardModule onNavigate={setActiveModule} language={language} />;
      case 'categories':
        return <CategoryTreeView language={language} />;
      case 'accounts':
        return <AccountsModule language={language} />;
      case 'transactions':
        return <TransactionsModule language={language} />;
      case 'currencies':
        return <CurrenciesModule language={language} />;
      case 'settings':
        return (
          <SettingsModule
            language={language}
            onLanguageChange={(l) => {
              setLanguage(l);
              saveAppSettings({ ...getAppSettings(), language: l });
            }}
            theme={theme}
            onThemeChange={(t) => {
              setTheme(t);
              saveAppSettings({ ...getAppSettings(), theme: t });
            }}
            onOpenInviteModal={() => setShowInviteModal(true)}
          />
        );
      default:
        return <CategoryTreeView language={language} />;
    }
  };

  const isBn = language === 'bn';

  const handleRedeemPendingInvite = async (userUid: string) => {
    if (activePendingInvite) {
      await redeemInvitation(activePendingInvite.code, userUid);
      setUserRole(activePendingInvite.targetRole);
      setRole(activePendingInvite.targetRole);
      setActivePendingInvite(null);
      setInviteCodeFromUrl(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {/* INVITATION WELCOME BANNER FROM LINK */}
      {inviteCodeFromUrl && (
        <InviteWelcomeBanner
          language={language}
          inviteCode={inviteCodeFromUrl}
          onOpenAuth={() => setShowWelcomeModal(true)}
          onDismiss={() => setInviteCodeFromUrl(null)}
          onRedeemedSuccess={(inv) => {
            setActivePendingInvite(inv);
            if (inv && inv.targetRole) {
              setUserRole(inv.targetRole);
              setRole(inv.targetRole);
            }
          }}
        />
      )}

      <Header
        language={language}
        onLanguageToggle={handleLanguageToggle}
        theme={theme}
        onThemeToggle={handleThemeToggle}
        onMobileMenuOpen={() => setIsMobileMenuOpen(true)}
        onQuickAddTx={() => setActiveModule('transactions')}
        userRole={userRole}
        onRoleToggle={handleRoleToggle}
        sessionMode={sessionMode}
        userEmail={currentUser?.email || (userRole === 'user' ? 'user@wealthhub.app' : 'owner@wealthhub.app')}
        userName={
          currentUser?.displayName ||
          userProfile?.displayName ||
          (userRole === 'user'
            ? isBn
              ? 'সাধারণ ব্যবহারকারী'
              : 'Standard User'
            : isBn
            ? 'ওয়েলথহাব ওনার'
            : 'WealthHub Owner')
        }
        userUid={currentUser?.uid || userProfile?.uid || undefined}
        onSignOut={handleSignOut}
        onOpenAuthModal={() => setShowWelcomeModal(true)}
        onOpenInviteModal={() => setShowInviteModal(true)}
      />

      {/* GUEST MODE NOTICE BANNER */}
      {sessionMode === 'guest' && (
        <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-800/80 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>{isBn ? 'গেস্ট মোড সক্রিয়:' : 'Guest Mode Notice:'}</strong>{' '}
              {isBn
                ? 'আপনার ডেটা শুধুমাত্র এই ডিভাইসে সংরক্ষিত আছে। ডেটা সুরক্ষিত ক্লাউড ব্যাকআপ রাখতে সাইন ইন করুন।'
                : 'You are using Guest Mode. Your data is stored only on this device.'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowWelcomeModal(true)}
            className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition shrink-0 shadow-xs cursor-pointer"
          >
            {isBn ? 'সাইন ইন করে ব্যাকআপ নিন' : 'Sign in to backup your data'}
          </button>
        </div>
      )}

      {/* LOCAL TO CLOUD DATA MIGRATION PROMPT */}
      {showMigrationPrompt && sessionMode === 'authenticated' && (
        <div className="bg-indigo-900 text-indigo-100 px-4 py-3 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-indigo-700 shadow-sm">
          <div className="flex items-center gap-2.5">
            <CloudUpload className="w-5 h-5 text-indigo-300 shrink-0" />
            <div>
              <p className="font-bold">
                {isBn
                  ? 'গেস্ট মোডের লোকাল ডেটা ক্লাউড অ্যাকাউন্টে ব্যাকআপ করবেন?'
                  : 'Migrate local device data to your cloud account?'}
              </p>
              <p className="text-[11px] text-indigo-200">
                {isBn
                  ? 'আপনার পূর্বে তৈরি করা ব্যাংক অ্যাকাউন্ট ও লেনদেনগুলো বর্তমান ফায়ারবেস ক্লাউডে যুক্ত করা হবে।'
                  : 'This will sync all accounts, categories, and transactions created offline into your secure Firestore database.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {migrationDone ? (
              <span className="px-3 py-1 rounded bg-emerald-500 text-white font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{isBn ? 'মাইগ্রেশন সম্পন্ন!' : 'Data Migrated!'}</span>
              </span>
            ) : (
              <>
                <button
                  type="button"
                  disabled={migrating}
                  onClick={handleMigrateGuestData}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{migrating ? 'Syncing...' : isBn ? 'হ্যাঁ, ক্লাউডে যোগ করুন' : 'Migrate Data Now'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowMigrationPrompt(false)}
                  className="p-1.5 text-indigo-300 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-1">
        <Sidebar
          activeModule={activeModule}
          onSelectModule={setActiveModule}
          language={language}
          isMobileOpen={isMobileMenuOpen}
          onMobileClose={() => setIsMobileMenuOpen(false)}
          userRole={userRole}
          onRoleToggle={handleRoleToggle}
          onOpenInviteModal={() => setShowInviteModal(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full min-w-0">
          {renderModuleContent()}
        </main>
      </div>

      {/* SHORT INVITATION LINK GENERATOR MODAL */}
      <InviteModal
        language={language}
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        currentUserProfile={userProfile}
        userRole={userRole}
      />

      {/* AUTH & WELCOME ONBOARDING MODAL */}
      <AuthWelcomeModal
        language={language}
        isOpen={showWelcomeModal}
        onClose={() => setShowWelcomeModal(false)}
        onGuestContinue={() => {
          setSessionMode('guest');
          setShowWelcomeModal(false);
          if (currentUser) handleRedeemPendingInvite(currentUser.uid);
        }}
        onAuthenticated={(user) => {
          setCurrentUser(user);
          setSessionMode('authenticated');
          setShowWelcomeModal(false);
          if (user?.uid) handleRedeemPendingInvite(user.uid);
        }}
      />
    </div>
  );
};
