import React, { useState } from 'react';
import {
  loginWithGoogle,
  loginWithEmail,
  registerWithEmail,
  resetPassword,
  migrateLocalGuestDataToCloud,
} from '../../services/firebase';
import {
  Wallet2,
  ShieldCheck,
  Mail,
  Lock,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  X,
  FileText,
  Shield,
  HelpCircle,
  HardDriveUpload,
  Globe,
  Loader2,
} from 'lucide-react';

interface AuthWelcomeModalProps {
  language?: 'en' | 'bn';
  isOpen: boolean;
  onClose: () => void;
  onGuestContinue: () => void;
  onAuthenticated: (user: any) => void;
}

export const AuthWelcomeModal: React.FC<AuthWelcomeModalProps> = ({
  language = 'en',
  isOpen,
  onClose,
  onGuestContinue,
  onAuthenticated,
}) => {
  const [view, setView] = useState<'welcome' | 'email_login' | 'register' | 'forgot_password'>('welcome');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Policy Modal States
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const isBn = language === 'bn';

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await loginWithGoogle();
      onAuthenticated(user);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/popup-blocked') {
        setErrorMsg(isBn ? 'পপ-আপ ব্লক করা হয়েছে। অনুগ্রহ করে ব্রাউজার থেকে পপ-আপ অ্যালাউ করুন।' : 'Popup was blocked by your browser. Please allow popups for this site.');
      } else {
        setErrorMsg(err.message || (isBn ? 'গুগল সাইন-ইন ব্যর্থ হয়েছে।' : 'Google sign in failed. Please try again.'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await loginWithEmail(email, password);
      onAuthenticated(user);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || (isBn ? 'ইমেইল সাইন-ইন ব্যর্থ হয়েছে।' : 'Email sign in failed. Check your credentials.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !displayName) return;
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await registerWithEmail(email, password, displayName);
      onAuthenticated(user);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || (isBn ? 'একাউন্ট তৈরি করা ব্যর্থ হয়েছে।' : 'Account creation failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    try {
      await resetPassword(email);
      setSuccessMsg(isBn ? 'পাসওয়ার্ড রিসেট লিঙ্ক আপনার ইমেইলে পাঠানো হয়েছে।' : 'Password reset link sent to your email.');
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || (isBn ? 'পাসওয়ার্ড রিসেট ব্যর্থ হয়েছে।' : 'Failed to send reset email.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header Hero Section */}
        <div className="bg-slate-950 text-white p-6 relative overflow-hidden text-center border-b border-slate-800">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-emerald-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 text-white shadow-lg mb-3">
            <Wallet2 className="w-8 h-8" />
          </div>

          <h1 className="text-2xl font-black tracking-tight text-white">My Wealth Hub</h1>
          <p className="text-xs text-indigo-200/90 font-medium mt-1">
            {isBn ? 'আপনার ব্যক্তিগত অর্থ ব্যবস্থাপনা সিস্টেম' : 'Your Personal Finance Management System'}
          </p>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isBn ? 'নিরাপদ ক্লাউড ডায়রেক্ট সিঙ্ক' : 'End-to-End Secure Cloud Sync'}</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex-1">{errorMsg}</div>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="flex-1">{successMsg}</div>
            </div>
          )}

          {/* VIEW 1: MAIN WELCOME OPTIONS */}
          {view === 'welcome' && (
            <div className="space-y-3.5">
              {/* Option 1: Continue with Google */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-indigo-500 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 font-bold text-slate-800 dark:text-slate-100 text-xs transition flex items-center justify-center gap-3 shadow-xs cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                )}
                <span>1. {isBn ? 'গুগল দিয়ে চালিয়ে যান' : 'Continue with Google'}</span>
              </button>

              {/* Option 2: Continue as Guest */}
              <button
                type="button"
                onClick={onGuestContinue}
                className="w-full py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 text-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <User className="w-4 h-4 text-emerald-500" />
                <span>2. {isBn ? 'গেস্ট মোডে প্রবেশ করুন' : 'Continue as Guest'}</span>
              </button>

              {/* Option 3: Sign in with Email */}
              <button
                type="button"
                onClick={() => setView('email_login')}
                className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>3. {isBn ? 'ইমেইল দিয়ে সাইন ইন করুন' : 'Sign in with Email'}</span>
              </button>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setView('register')}
                  className="text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {isBn ? 'নতুন অ্যাকাউন্ট খুলুন' : 'Create Account'}
                </button>
                <button
                  type="button"
                  onClick={() => setView('forgot_password')}
                  className="text-slate-500 dark:text-slate-400 hover:underline text-[11px]"
                >
                  {isBn ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot Password?'}
                </button>
              </div>
            </div>
          )}

          {/* VIEW 2: EMAIL LOGIN */}
          {view === 'email_login' && (
            <form onSubmit={handleEmailSignIn} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isBn ? 'ইমেইল এড্রেস' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isBn ? 'পাসওয়ার্ড' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                <span>{isBn ? 'সাইন ইন করুন' : 'Sign In'}</span>
              </button>

              <div className="pt-2 flex justify-between items-center text-xs">
                <button
                  type="button"
                  onClick={() => setView('welcome')}
                  className="text-slate-500 hover:underline"
                >
                  « {isBn ? 'ফিরে যান' : 'Back'}
                </button>
                <button
                  type="button"
                  onClick={() => setView('register')}
                  className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                >
                  {isBn ? 'একাউন্ট নেই? রেজিস্ট্রেশন করুন' : 'Need an account? Register'}
                </button>
              </div>
            </form>
          )}

          {/* VIEW 3: REGISTER */}
          {view === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isBn ? 'আপনার পূর্ণ নাম' : 'Full Name'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isBn ? 'ইমেইল এড্রেস' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isBn ? 'পাসওয়ার্ড (নূন্যতম ৬ অক্ষর)' : 'Password (min 6 chars)'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{isBn ? 'অ্যালাউ ও একাউন্ট তৈরি করুন' : 'Create Account'}</span>
              </button>

              <div className="pt-2 text-center text-xs">
                <button
                  type="button"
                  onClick={() => setView('welcome')}
                  className="text-slate-500 hover:underline"
                >
                  « {isBn ? 'ওয়েলকাম পেজে ফিরে যান' : 'Back to Welcome options'}
                </button>
              </div>
            </form>
          )}

          {/* VIEW 4: FORGOT PASSWORD */}
          {view === 'forgot_password' && (
            <form onSubmit={handleResetPassword} className="space-y-3.5">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {isBn
                  ? 'আপনার ইমেইল লিখে পাসওয়ার্ড রিসেট করার লিঙ্ক গ্রহণ করুন।'
                  : 'Enter your account email to receive a password recovery link.'}
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isBn ? 'ইমেইল এড্রেস' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                <span>{isBn ? 'পাসওয়ার্ড রিসেট পাঠালিন' : 'Send Reset Link'}</span>
              </button>

              <div className="pt-2 text-center text-xs">
                <button
                  type="button"
                  onClick={() => setView('welcome')}
                  className="text-slate-500 hover:underline"
                >
                  « {isBn ? 'ফিরে যান' : 'Back to Login Options'}
                </button>
              </div>
            </form>
          )}

          {/* Footer Legal Links */}
          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-4 text-[11px] text-slate-400">
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 underline"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setShowTerms(true)}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 underline"
            >
              Terms & Conditions
            </button>
          </div>
        </div>
      </div>

      {/* PRIVACY POLICY MODAL */}
      {showPrivacy && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-500" />
                <span>Privacy Policy - My Wealth Hub</span>
              </h3>
              <button onClick={() => setShowPrivacy(false)}>
                <X className="w-4 h-4 text-slate-400 hover:text-slate-600" />
              </button>
            </div>
            <p>
              Your privacy is paramount. Personal finance entries (incomes, expenses, accounts, budgets, notes) are stored encrypted under your dedicated UID in Firebase Cloud Firestore or LocalStorage.
            </p>
            <p>
              Application owners and administrators do NOT have access to read, query, or view your individual financial transaction records.
            </p>
            <button
              type="button"
              onClick={() => setShowPrivacy(false)}
              className="w-full py-2 bg-slate-800 text-white font-bold rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* TERMS & CONDITIONS MODAL */}
      {showTerms && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span>Terms & Conditions - My Wealth Hub</span>
              </h3>
              <button onClick={() => setShowTerms(false)}>
                <X className="w-4 h-4 text-slate-400 hover:text-slate-600" />
              </button>
            </div>
            <p>
              By using My Wealth Hub, you agree to store financial records responsibly. In Guest Mode, data resides exclusively on your local device browser storage.
            </p>
            <p>
              When authenticated, cloud sync guarantees multi-device synchronization across Web, Android, and iOS devices.
            </p>
            <button
              type="button"
              onClick={() => setShowTerms(false)}
              className="w-full py-2 bg-slate-800 text-white font-bold rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
