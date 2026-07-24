import React, { useState, useEffect } from 'react';
import { fetchAllUsersList, transferOwnership } from '../../services/firebase';
import { UserProfileData } from '../../types';
import {
  ShieldAlert,
  UserCheck,
  ArrowRightLeft,
  CheckCircle2,
  AlertTriangle,
  Users,
  Search,
  ShieldCheck,
  Crown,
  Loader2,
  Link2,
  Sparkles,
} from 'lucide-react';

interface OwnershipManagementModuleProps {
  language?: 'en' | 'bn';
  currentOwnerProfile: UserProfileData;
  onOwnershipTransferred: () => void;
  onOpenInviteModal?: () => void;
}

export const OwnershipManagementModule: React.FC<OwnershipManagementModuleProps> = ({
  language = 'en',
  currentOwnerProfile,
  onOwnershipTransferred,
  onOpenInviteModal,
}) => {

  const [usersList, setUsersList] = useState<UserProfileData[]>([]);
  const [search, setSearch] = useState('');
  const [selectedUserUid, setSelectedUserUid] = useState<string>('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isBn = language === 'bn';

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    const list = await fetchAllUsersList();
    setUsersList(list);
    setLoading(false);
  };

  const selectedTargetUser = usersList.find((u) => u.uid === selectedUserUid);

  const handleExecuteTransfer = async () => {
    if (!selectedUserUid || selectedUserUid === currentOwnerProfile.uid) return;
    setErrorMsg('');
    setLoading(true);
    try {
      await transferOwnership(currentOwnerProfile.uid, selectedUserUid);
      setSuccessMsg(
        isBn
          ? `সফলভাবে ওনারশিপ হস্তান্তরিত হয়েছে: ${selectedTargetUser?.email}`
          : `Ownership transferred successfully to ${selectedTargetUser?.email}`
      );
      setShowConfirmModal(false);
      onOwnershipTransferred();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(isBn ? 'ওনারশিপ ট্রান্সফার ব্যর্থ হয়েছে।' : 'Failed to transfer ownership.');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = usersList.filter(
    (u) =>
      u.uid !== currentOwnerProfile.uid &&
      (u.displayName.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-5 select-none max-w-4xl">
      {/* Module Title Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/40 flex items-center justify-center shrink-0">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'অ্যাপ্লিকেশন ওনারশিপ ম্যানেজমেন্ট' : 'Platform Ownership Governance & Transfer'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isBn
                ? 'সিস্টেমের প্রধান মালিকানা অন্য নিবন্ধিত ব্যবহারকারীর কাছে নিরাপদে হস্তান্তর করুন।'
                : 'Safely assign primary application owner role to another registered user account.'}
            </p>
          </div>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-500" />
          <span>Current Owner: {currentOwnerProfile.email}</span>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Invite New User Card */}
      {onOpenInviteModal && (
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 border border-indigo-700/50 rounded-2xl p-5 shadow-sm text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="font-bold text-xs uppercase tracking-wider text-indigo-300">
                {isBn ? 'ইনভিটেশন শর্ট লিংক জেনারেটর' : 'Invite User via Short Link'}
              </h3>
            </div>
            <p className="text-xs text-indigo-100/80">
              {isBn
                ? 'অনুপস্থিত বা নতুন ইউজারকে প্ল্যাটফর্মে যোগ দিতে শর্ট লিংক বা QR কোড পাঠান।'
                : 'Generate short invitation links or QR codes to invite new users or prospective co-owners.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenInviteModal}
            className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs transition flex items-center gap-2 shrink-0 cursor-pointer shadow-sm"
          >
            <Link2 className="w-4 h-4" />
            <span>{isBn ? 'শর্ট লিংক তৈরি করুন' : 'Create Short Invite Link'}</span>
          </button>
        </div>
      )}

      {/* Target User Selector Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <Users className="w-4 h-4 text-indigo-500" />
          <span>{isBn ? 'নতুন ওনার হিসেবে নিবন্ধিত ইউজার নির্বাচন করুন' : 'Select Registered User for Ownership Transfer'}</span>
        </h2>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isBn ? 'নাম বা ইমেইল দিয়ে সার্চ করুন...' : 'Search users by name or email...'}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* User List Radio Selection */}
        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
          {filteredUsers.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500 italic">
              {isBn ? 'অন্য কোনো নিবন্ধিত ইউজার পাওয়া যায়নি।' : 'No other registered user accounts found.'}
            </div>
          ) : (
            filteredUsers.map((u) => (
              <label
                key={u.uid}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                  selectedUserUid === u.uid
                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="targetUser"
                    checked={selectedUserUid === u.uid}
                    onChange={() => setSelectedUserUid(u.uid)}
                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <p className="font-bold text-xs">{u.displayName}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{u.email}</p>
                  </div>
                </div>

                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                  UID: {u.uid.substring(0, 8)}...
                </span>
              </label>
            ))
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            disabled={!selectedUserUid || loading}
            onClick={() => setShowConfirmModal(true)}
            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>{isBn ? 'ওনারশিপ ট্রান্সফার নিশ্চিতকরণ প্রস্তুত করুন' : 'Initiate Ownership Transfer'}</span>
          </button>
        </div>
      </div>

      {/* CONFIRMATION DIALOG */}
      {showConfirmModal && selectedTargetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-800 dark:text-slate-100 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
              <ShieldAlert className="w-7 h-7 shrink-0" />
              <h3 className="font-bold text-base">
                {isBn ? 'ওনারশিপ ট্রান্সফার নিশ্চিত করুন' : 'Confirm Ownership Transfer'}
              </h3>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {isBn
                ? `আপনি কি নিশ্চিত যে অ্যাপ্লিকেশন এর সকল ওনারশিপ ক্ষমতা ${selectedTargetUser.email} ইউজারকে প্রদান করতে চান? ট্রান্সফার সম্পন্ন হওয়ার পর আপনার অ্যাকাউন্ট সাধারণ ইউজারে পরিণত হবে।`
                : `Are you certain you want to assign full platform owner permissions to ${selectedTargetUser.email}? Your current account role will automatically revert to a standard User.`}
            </p>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">New Owner Name:</span>
                <span className="font-bold">{selectedTargetUser.displayName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">New Owner Email:</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{selectedTargetUser.email}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleExecuteTransfer}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs transition flex items-center gap-2 cursor-pointer shadow-sm"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{isBn ? 'হ্যাঁ, ট্রান্সফার সম্পন্ন করুন' : 'Confirm & Transfer Now'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
