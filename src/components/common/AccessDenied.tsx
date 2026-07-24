import React from 'react';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';
import { AppLanguage, UserRole } from '../../types';

interface AccessDeniedProps {
  language?: AppLanguage;
  currentRole: UserRole;
  requiredRole?: string;
  onGoBack: () => void;
}

export const AccessDenied: React.FC<AccessDeniedProps> = ({
  language = 'en',
  currentRole,
  requiredRole = 'owner',
  onGoBack,
}) => {
  const isBn = language === 'bn';

  return (
    <div className="min-h-[420px] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center shadow-lg space-y-4">
        <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-800 flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            {isBn ? 'প্রবেশাধিকার সংরক্ষিত (Access Denied)' : 'Access Restricted (403)'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isBn
              ? 'এই মডিউলটি শুধুমাত্র ওনার (Owner) অ্যাকাউন্ট অ্যাকাউন্টের জন্য সংরক্ষিত।'
              : 'You do not have permission to access the Owner Administration Console.'}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs text-left space-y-1.5 font-mono">
          <div className="flex justify-between">
            <span className="text-slate-500">Your Role:</span>
            <span className="font-bold text-rose-600 dark:text-rose-400 uppercase">{currentRole}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Required Role:</span>
            <span className="font-bold text-amber-600 dark:text-amber-400 uppercase">{requiredRole}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Protection Mechanism:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">ABAC Firestore Rule</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onGoBack}
          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isBn ? 'মাই ফাইন্যান্স ড্যাশবোর্ডে ফিরে যান' : 'Return to My Finance Dashboard'}</span>
        </button>
      </div>
    </div>
  );
};
