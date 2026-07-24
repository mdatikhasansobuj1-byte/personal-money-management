import React, { useState, useEffect } from 'react';
import { AppLanguage, Invitation } from '../../types';
import { getInvitationByCode, redeemInvitation } from '../../services/invitationService';
import { Sparkles, CheckCircle2, UserCheck, ArrowRight, X, Crown, ShieldAlert, Loader2 } from 'lucide-react';

interface InviteWelcomeBannerProps {
  language?: AppLanguage;
  inviteCode: string;
  onOpenAuth: () => void;
  onDismiss: () => void;
  onRedeemedSuccess: (invite: Invitation) => void;
}

export const InviteWelcomeBanner: React.FC<InviteWelcomeBannerProps> = ({
  language = 'en',
  inviteCode,
  onOpenAuth,
  onDismiss,
  onRedeemedSuccess,
}) => {
  const [invite, setInvite] = useState<Invitation | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const isBn = language === 'bn';

  useEffect(() => {
    if (inviteCode) {
      loadInvite();
    }
  }, [inviteCode]);

  const loadInvite = async () => {
    setLoading(true);
    const inv = await getInvitationByCode(inviteCode);
    if (!inv) {
      setErrorMsg(isBn ? 'ইনভিটেশন লিংকটি খুঁজে পাওয়া যায়নি।' : 'Invitation code is invalid or has expired.');
    } else if (inv.status !== 'active') {
      setErrorMsg(
        isBn
          ? `এই লিংকটি ইতোমধ্যে ${inv.status === 'expired' ? 'মেয়াদোত্তীর্ণ' : 'বাতিল'} হয়েছে।`
          : `This invitation link is ${inv.status}.`
      );
    } else {
      setInvite(inv);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="bg-indigo-600 text-white px-4 py-2 text-xs flex items-center justify-center gap-2">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        <span>{isBn ? 'ইনভিটেশন চেক করা হচ্ছে...' : 'Validating invitation code...'}</span>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="bg-rose-600 text-white px-4 py-2 text-xs flex items-center justify-between gap-2 shadow-md">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span className="font-semibold">{errorMsg}</span>
        </div>
        <button type="button" onClick={onDismiss} className="p-1 hover:bg-rose-700 rounded">
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  if (!invite) return null;

  return (
    <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-800 text-white px-4 sm:px-6 py-3 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-500/40 select-none">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 border border-amber-300/40 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-bold text-white">
              {isBn
                ? `${invite.inviterName} আপনাকে প্ল্যাটফর্মে আমন্ত্রণ জানিয়েছেন!`
                : `You've been invited by ${invite.inviterName}!`}
            </p>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-400 text-slate-900">
              ROLE: {invite.targetRole.toUpperCase()}
            </span>
          </div>

          <p className="text-[11px] text-indigo-100 mt-0.5">
            {invite.note
              ? `"${invite.note}"`
              : isBn
              ? 'অ্যাকাউন্ট তৈরি বা লগইন করে স্পেশাল সুবিধা গ্রহণ করুন।'
              : 'Sign in or register to activate your invited role and access synced finance data.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
        <button
          type="button"
          onClick={() => {
            onRedeemedSuccess(invite);
            onOpenAuth();
          }}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <span>{isBn ? 'ইনভিটেশন গ্রহণ করুন' : 'Accept & Sign In'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onDismiss}
          className="p-1.5 text-indigo-200 hover:text-white hover:bg-indigo-600/50 rounded-lg transition"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
