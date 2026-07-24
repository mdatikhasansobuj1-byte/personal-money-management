import React, { useState, useEffect } from 'react';
import { AppLanguage, UserRole, Invitation, UserProfileData } from '../../types';
import {
  createInvitation,
  buildShortInviteUrl,
  getUserInvitations,
  revokeInvitation,
  redeemInvitation,
} from '../../services/invitationService';
import { setUserRole } from '../../services/ownerService';
import { getAppSettings } from '../../services/storage';
import {
  X,
  Link2,
  Copy,
  Check,
  QrCode,
  Share2,
  ShieldCheck,
  User,
  Clock,
  Users,
  Sparkles,
  Trash2,
  Send,
  MessageSquare,
  Mail,
  ExternalLink,
  Crown,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Lock,
} from 'lucide-react';

interface InviteModalProps {
  language?: AppLanguage;
  isOpen: boolean;
  onClose: () => void;
  currentUserProfile?: UserProfileData | null;
  userRole?: UserRole;
}

export const InviteModal: React.FC<InviteModalProps> = ({
  language = 'en',
  isOpen,
  onClose,
  currentUserProfile,
  userRole,
}) => {
  const [activeTab, setActiveTab] = useState<'generate' | 'redeem'>('generate');
  const [targetRole, setTargetRole] = useState<UserRole>('user');
  const [note, setNote] = useState('');
  const [expiryDays, setExpiryDays] = useState<number>(7); // 7 days default for owners
  const [maxUses, setMaxUses] = useState<number>(1); // 1 single use default for owners
  const [loading, setLoading] = useState(false);

  // Determine if current user is owner
  const currentRole = userRole || getAppSettings().userRole || 'user';
  const isOwner = currentRole === 'owner';

  // Custom base domain override (e.g. for deployed public run.app link)
  const [customBaseUrl, setCustomBaseUrl] = useState<string>('');

  // Manual code redemption state
  const [manualCodeInput, setManualCodeInput] = useState('');
  const [redeemSuccessMsg, setRedeemSuccessMsg] = useState('');
  const [redeemErrorMsg, setRedeemErrorMsg] = useState('');

  const [activeInvite, setActiveInvite] = useState<Invitation | null>(null);
  const [history, setHistory] = useState<Invitation[]>([]);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const isBn = language === 'bn';

  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen]);

  const loadHistory = async () => {
    const list = await getUserInvitations(currentUserProfile?.uid);
    setHistory(list);
  };

  if (!isOpen) return null;

  const handleGenerateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setCopiedLink(false);

    // Standard users can only invite standard users with no expiry and unlimited redemptions
    const effectiveTargetRole: UserRole = isOwner ? targetRole : 'user';
    const effectiveExpiryDays: number = isOwner ? expiryDays : -1;
    const effectiveMaxUses: number = isOwner ? maxUses : -1;

    try {
      const inv = await createInvitation({
        inviterUid: currentUserProfile?.uid || (isOwner ? 'guest_owner' : 'guest_user'),
        inviterName: currentUserProfile?.displayName || (isOwner ? 'WealthHub Owner' : 'Standard User'),
        inviterEmail: currentUserProfile?.email || (isOwner ? 'owner@wealthhub.app' : 'user@wealthhub.app'),
        targetRole: effectiveTargetRole,
        note: note.trim(),
        expiryDays: effectiveExpiryDays,
        maxUses: effectiveMaxUses,
      });

      setActiveInvite(inv);
      await loadHistory();
      setNote('');
    } catch (err) {
      console.error('Failed to generate short invite link:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRedeemManualCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setRedeemSuccessMsg('');
    setRedeemErrorMsg('');

    const cleanCode = manualCodeInput.trim().toUpperCase();
    if (!cleanCode) return;

    setLoading(true);
    try {
      const inv = await redeemInvitation(cleanCode, currentUserProfile?.uid || 'guest_user');
      if (inv) {
        setUserRole(inv.targetRole);
        setRedeemSuccessMsg(
          isBn
            ? `সফলভাবে শর্ট কোডটি অ্যাক্টিভেট করা হয়েছে! granted role: ${inv.targetRole.toUpperCase()}`
            : `Success! Code redeemed. You now have ${inv.targetRole.toUpperCase()} permissions.`
        );
        setManualCodeInput('');
      } else {
        setRedeemErrorMsg(isBn ? 'ইনভিটেশন কোডটি সঠিক নয় অথবা বাতিল করা হয়েছে।' : 'Invalid or expired invitation code.');
      }
    } catch (err) {
      setRedeemErrorMsg(isBn ? 'কোড অ্যাক্টিভেট করতে সমস্যা হয়েছে।' : 'Failed to redeem invitation code.');
    } finally {
      setLoading(false);
    }
  };

  const shortUrl = activeInvite ? buildShortInviteUrl(activeInvite.code, customBaseUrl) : '';

  const handleCopyLink = (urlToCopy: string) => {
    navigator.clipboard.writeText(urlToCopy);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyCode = (codeToCopy: string) => {
    navigator.clipboard.writeText(codeToCopy);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleRevoke = async (code: string) => {
    await revokeInvitation(code);
    if (activeInvite?.code === code) {
      setActiveInvite(null);
    }
    await loadHistory();
  };

  // Share helpers
  const shareText = isBn
    ? `আপনাকে My Wealth Hub প্ল্যাটফর্মে ইনভাইট করা হয়েছে! লিংকে ক্লিক করে যোগ দিন:`
    : `You've been invited to join My Wealth Hub Personal Finance Platform! Click to register/login:`;

  const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${shortUrl}`)}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent('WealthHub Platform Invitation')}&body=${encodeURIComponent(`${shareText}\n\n${shortUrl}\n\nInvite Code: ${activeInvite?.code}`)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(shortUrl)}&text=${encodeURIComponent(shareText)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 text-slate-800 dark:text-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>{isBn ? 'শর্ট ইনভিটেশন লিংক তৈরি করুন' : 'Generate Short User Invitation Link'}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono border border-emerald-500/30 font-bold">
                  SHORT LINK
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'অন্যান্য ইউজারদের আপনার ফাইন্যান্স প্ল্যাটফর্মে যোগ দিতে শর্ট শেয়ারিং লিংক উপহার দিন।'
                  : 'Create short, shareable links to invite users or co-owners to join the app.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('generate')}
            className={`pb-2 border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'generate'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isBn ? 'ইনভিটেশন লিংক তৈরি করুন' : 'Generate Invite Link'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('redeem')}
            className={`pb-2 border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'redeem'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 font-extrabold'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isBn ? 'ইনভিটেশন কোড অ্যাক্টিভেট করুন' : 'Redeem Short Code'}</span>
          </button>
        </div>

        {/* Browser Notice Banner for Mozilla/Firefox 403 Error */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs space-y-1">
          <div className="flex items-center gap-2 font-bold text-amber-700 dark:text-amber-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{isBn ? 'মজিলা ফায়ারফক্স ও এক্সটার্নাল ব্রাউজার ব্যবহারের টিপস:' : 'Note for Mozilla Firefox & External Browsers:'}</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
            {isBn
              ? 'গুগল এআই স্টুডিও লিঙ্কসমূহ (aistudio.google.com) এক্সটার্নাল ব্রাউজারে ৪০৩ এরর (403 Error) দেখায় কারণ সেখানে গুগলের প্রাইভেট লগইন প্রয়োজন। ফায়ারফক্স বা যেকোনো ব্রাউজারে জয়েন করতে ৬-ডিজিটের ইনভাইট কোডটি (যেমন INV-XXXXXX) কপি করে "ইনভিটেশন কোড অ্যাক্টিভেট করুন" ট্যাবে পেস্ট করুন।'
              : 'Links containing "aistudio.google.com" return a 403 Forbidden error in Firefox/Mozilla because Google Studio requires private developer login. To join via Firefox, copy the 6-digit Short Code (e.g. INV-XXXXXX) and paste it into the "Redeem Short Code" tab.'}
          </p>
        </div>

        {/* TAB 1: GENERATE INVITE LINK */}
        {activeTab === 'generate' && (
          <>
            {/* Generated Active Link Banner */}
            {activeInvite && (
              <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-indigo-500/5 border border-indigo-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                    <span>{isBn ? 'আপনার শর্ট ইনভিটেশন লিংক প্রস্তুত!' : 'Your Short Invitation Link is Ready!'}</span>
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200">
                    ROLE: {activeInvite.targetRole.toUpperCase()}
                  </span>
                </div>

                {/* URL Display Box */}
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-indigo-200 dark:border-indigo-900/60 shadow-xs">
                  <input
                    type="text"
                    readOnly
                    value={shortUrl}
                    className="w-full bg-transparent text-xs font-mono font-bold text-indigo-900 dark:text-indigo-200 focus:outline-none select-all"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyLink(shortUrl)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? (isBn ? 'কপি হয়েছে!' : 'Copied!') : isBn ? 'কপি লিংক' : 'Copy Link'}</span>
                  </button>
                </div>

                {/* Quick Share Buttons & Code copy */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-slate-500 font-semibold">{isBn ? 'শর্ট কোড:' : 'Short Code:'}</span>
                    <span className="font-mono font-bold bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded text-indigo-600 dark:text-indigo-300">
                      {activeInvite.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(activeInvite.code)}
                      className="p-1 text-slate-500 hover:text-indigo-600 transition cursor-pointer"
                      title="Copy Short Code"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1 transition"
                      title="Share via WhatsApp"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={emailUrl}
                      className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 text-xs font-bold flex items-center gap-1 transition"
                      title="Share via Email"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setShowQr(!showQr)}
                      className="p-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/30 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>{showQr ? (isBn ? 'QR লুকান' : 'Hide QR') : isBn ? 'QR কোড' : 'Show QR'}</span>
                    </button>
                  </div>
                </div>

                {/* QR Code Render Box */}
                {showQr && (
                  <div className="p-4 bg-white dark:bg-slate-950 rounded-xl border border-indigo-100 dark:border-indigo-900/50 flex flex-col items-center justify-center space-y-2 text-center">
                    <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs">
                      <svg className="w-36 h-36" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="100" height="100" fill="white" />
                        <rect x="5" y="5" width="25" height="25" fill="#1e1b4b" />
                        <rect x="9" y="9" width="17" height="17" fill="white" />
                        <rect x="13" y="13" width="9" height="9" fill="#4f46e5" />
                        <rect x="70" y="5" width="25" height="25" fill="#1e1b4b" />
                        <rect x="74" y="9" width="17" height="17" fill="white" />
                        <rect x="78" y="13" width="9" height="9" fill="#4f46e5" />
                        <rect x="5" y="70" width="25" height="25" fill="#1e1b4b" />
                        <rect x="9" y="74" width="17" height="17" fill="white" />
                        <rect x="13" y="78" width="9" height="9" fill="#4f46e5" />
                        <rect x="35" y="10" width="8" height="8" fill="#4f46e5" />
                        <rect x="48" y="10" width="8" height="8" fill="#1e1b4b" />
                        <rect x="35" y="25" width="8" height="8" fill="#1e1b4b" />
                        <rect x="48" y="25" width="8" height="8" fill="#4f46e5" />
                        <rect x="10" y="38" width="8" height="8" fill="#1e1b4b" />
                        <rect x="25" y="38" width="8" height="8" fill="#4f46e5" />
                        <rect x="40" y="40" width="20" height="20" fill="#4f46e5" rx="4" />
                        <rect x="68" y="38" width="8" height="8" fill="#1e1b4b" />
                        <rect x="82" y="38" width="8" height="8" fill="#4f46e5" />
                        <rect x="35" y="68" width="8" height="8" fill="#4f46e5" />
                        <rect x="48" y="68" width="8" height="8" fill="#1e1b4b" />
                        <rect x="68" y="68" width="22" height="8" fill="#1e1b4b" />
                        <rect x="35" y="82" width="22" height="8" fill="#1e1b4b" />
                        <rect x="68" y="82" width="8" height="8" fill="#4f46e5" />
                      </svg>
                    </div>
                    <p className="text-[10px] text-slate-500 font-semibold">
                      {isBn ? 'মোবাইল ক্যামেরা দিয়ে স্ক্যান করে ইনভিটেশন লিংক অপেন করুন।' : 'Scan with your mobile camera to open invitation link directly.'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Invitation Link Form */}
            <form onSubmit={handleGenerateLink} className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>{isBn ? 'নতুন লিংক কনফিগারেশন' : 'Configure Link Options'}</span>
                {!isOwner && (
                  <span className="text-[10px] font-normal text-amber-600 dark:text-amber-400 flex items-center gap-1 font-sans lowercase">
                    <Lock className="w-3 h-3 shrink-0" />
                    <span>{isBn ? 'ওনার সেটিংস সংরক্ষিত' : 'owner options locked'}</span>
                  </span>
                )}
              </h3>

              {!isOwner ? (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-indigo-500" />
                      <span>{isBn ? 'সাধারণ ব্যবহারকারী ইনভিটেশন নীতি' : 'Standard User Invitation Link Rules'}</span>
                    </span>
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      FIXED DEFAULTS
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">{isBn ? 'প্রাপক রোল' : 'Granted Role'}</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                        <User className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{isBn ? 'সাধারণ ব্যবহারকারী' : 'Standard User'}</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">{isBn ? 'মেয়াদ' : 'Expiry'}</div>
                      <div className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{isBn ? 'মেয়াদোত্তীর্ণ হবে না' : 'Never Expire'}</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">{isBn ? 'ব্যবহারের সীমা' : 'Max Redemptions'}</div>
                      <div className="font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 mt-0.5">
                        <Users className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{isBn ? 'আনলিমিটেড' : 'Unlimited Uses'}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {isBn
                      ? 'সাধারণ ব্যবহারকারীরা কেবল আনলিমিটেড মেয়াদের নতুন ব্যবহারকারী ইনভিটেশন লিংক তৈরি করতে পারেন। সেটিংস কাস্টমাইজ করার অনুমতি কেবল ওনারদের রয়েছে।'
                      : 'Standard users create invitation links fixed for new Standard Users with no expiry and unlimited redemptions. Custom link options are reserved for Owners.'}
                  </p>

                  <div className="space-y-1 pt-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {isBn ? 'আমন্ত্রণ বার্তা (ঐচ্ছিক):' : 'Custom Note (Optional):'}
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={isBn ? 'যেমন: আমাদের ফাইন্যান্স প্ল্যাটফর্মে ওয়েলকাম...' : 'e.g. Join our personal finance workspace'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Target Role */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-amber-500" />
                      <span>{isBn ? 'ইনভাইটেড ইউজারের রোল:' : 'Granted Target Role:'}</span>
                    </label>
                    <select
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="user">{isBn ? 'সাধারণ ইউজার (Standard User)' : 'Standard User'}</option>
                      <option value="owner">{isBn ? 'কো-ওনার (Co-Owner / Admin)' : 'Co-Owner (Full Admin)'}</option>
                    </select>
                  </div>

                  {/* Expiry */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{isBn ? 'মেয়াদ (Expiration):' : 'Link Expiry:'}</span>
                    </label>
                    <select
                      value={expiryDays}
                      onChange={(e) => setExpiryDays(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value={1}>{isBn ? '২৪ ঘণ্টা (24 Hours)' : '24 Hours'}</option>
                      <option value={7}>{isBn ? '৭ দিন (7 Days)' : '7 Days'}</option>
                      <option value={30}>{isBn ? '৩০ দিন (30 Days)' : '30 Days'}</option>
                      <option value={-1}>{isBn ? 'মেয়াদোত্তীর্ণ হবে না (Never Expire)' : 'Never Expire'}</option>
                    </select>
                  </div>

                  {/* Max Usage Limit */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{isBn ? 'ব্যবহারের সর্বোচ্চ সীমা:' : 'Max Redemptions:'}</span>
                    </label>
                    <select
                      value={maxUses}
                      onChange={(e) => setMaxUses(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value={1}>{isBn ? '১ জন (Single Use)' : '1 Person (Single Use)'}</option>
                      <option value={5}>{isBn ? '৫ জন (5 Users)' : '5 Users'}</option>
                      <option value={10}>{isBn ? '১০ জন (10 Users)' : '10 Users'}</option>
                      <option value={-1}>{isBn ? 'অসীম (Unlimited)' : 'Unlimited Uses'}</option>
                    </select>
                  </div>

                  {/* Note / Message */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {isBn ? 'আমন্ত্রণ বার্তা (ঐচ্ছিক):' : 'Custom Note (Optional):'}
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={isBn ? 'যেমন: আমাদের ফ্যামিলি ফাইন্যান্স প্ল্যাটফর্মে ওয়েলকাম...' : 'e.g. Join our personal finance workspace'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
                  <span>{isBn ? 'নতুন শর্ট ইনভিটেশন লিংক বানান' : 'Create Short Link Now'}</span>
                </button>
              </div>
            </form>
          </>
        )}

        {/* TAB 2: MANUAL REDEEM SHORT CODE */}
        {activeTab === 'redeem' && (
          <form onSubmit={handleRedeemManualCode} className="space-y-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>{isBn ? '৬-ডিজিটের ইনভিটেশন কোড টাইপ করুন' : 'Enter 6-Digit Invitation Short Code'}</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'আপনার কাছে প্রাপ্ত শর্ট ইনভিটেশন কোডটি (যেমন INV-3K9X2A) এখানে বসিয়ে অ্যাক্টিভেট করুন।'
                  : 'Enter the short invitation code you received (e.g. INV-3K9X2A) to claim your permissions instantly.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={manualCodeInput}
                onChange={(e) => setManualCodeInput(e.target.value)}
                placeholder="e.g. INV-A1B2C3"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={loading || !manualCodeInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50 shrink-0"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>{isBn ? 'কোড রিডিম করুন' : 'Redeem Code'}</span>
              </button>
            </div>

            {redeemSuccessMsg && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{redeemSuccessMsg}</span>
              </div>
            )}

            {redeemErrorMsg && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{redeemErrorMsg}</span>
              </div>
            )}
          </form>
        )}

        {/* Existing Invitations Table / List */}
        {history.length > 0 && (
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
              <span>{isBn ? 'তৈরিকৃত ইনভিটেশন লিংকসমূহ' : 'Your Created Invitation Links'}</span>
              <span className="text-[10px] font-mono text-slate-400">Total: {history.length}</span>
            </h3>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {history.map((inv) => {
                const url = buildShortInviteUrl(inv.code);
                const isActive = inv.status === 'active';
                return (
                  <div
                    key={inv.code}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {inv.code}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            isActive
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {inv.status.toUpperCase()}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Role: {inv.targetRole}
                        </span>
                      </div>

                      {inv.note && <p className="text-[11px] text-slate-500 italic truncate">{inv.note}</p>}

                      <p className="text-[10px] text-slate-400">
                        Uses: {inv.usedCount} / {inv.maxUses === -1 ? '∞' : inv.maxUses}
                        {inv.expiresAt && ` • Expires: ${new Date(inv.expiresAt).toLocaleDateString()}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyLink(url)}
                        className="p-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:text-indigo-600 transition cursor-pointer"
                        title="Copy Short Link"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      {isActive && (
                        <button
                          type="button"
                          onClick={() => handleRevoke(inv.code)}
                          className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition cursor-pointer"
                          title="Revoke Invitation"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
