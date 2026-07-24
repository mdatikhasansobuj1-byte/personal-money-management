import React, { useState, useEffect } from 'react';
import { Account, AccountType } from '../../types';
import { getAccounts, addAccount, updateAccount, archiveAccount, subscribeToStorage } from '../../services/storage';
import { DynamicIcon } from '../common/DynamicIcon';
import { Wallet, Plus, Smartphone, Building2, CreditCard, PiggyBank, Edit2, Archive, X } from 'lucide-react';

interface AccountsModuleProps {
  language?: 'en' | 'bn';
}

export const AccountsModule: React.FC<AccountsModuleProps> = ({ language = 'en' }) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState<Account | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [banglaName, setBanglaName] = useState('');
  const [type, setType] = useState<AccountType>('cash');
  const [provider, setProvider] = useState('bkash');
  const [accountNumber, setAccountNumber] = useState('');
  const [balance, setBalance] = useState('0');
  const [color, setColor] = useState('#10B981');
  const [notes, setNotes] = useState('');

  const isBn = language === 'bn';

  const reload = () => {
    setAccounts(getAccounts());
  };

  useEffect(() => {
    reload();
    return subscribeToStorage(reload);
  }, []);

  const openAddModal = () => {
    setAccountToEdit(null);
    setName('');
    setBanglaName('');
    setType('cash');
    setProvider('bkash');
    setAccountNumber('');
    setBalance('0');
    setColor('#10B981');
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (acc: Account) => {
    setAccountToEdit(acc);
    setName(acc.name);
    setBanglaName(acc.banglaName || '');
    setType(acc.type);
    setProvider(acc.provider || 'bkash');
    setAccountNumber(acc.accountNumber || '');
    setBalance(acc.balance.toString());
    setColor(acc.color || '#10B981');
    setNotes(acc.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numBalance = parseFloat(balance) || 0;

    let icon = 'Wallet';
    if (type === 'mobile_banking') icon = 'Smartphone';
    else if (type === 'bank') icon = 'Building2';
    else if (type === 'card') icon = 'CreditCard';
    else if (type === 'investment') icon = 'PiggyBank';

    if (accountToEdit) {
      updateAccount(accountToEdit.id, {
        name,
        banglaName: banglaName || undefined,
        type,
        provider,
        accountNumber: accountNumber || undefined,
        balance: numBalance,
        color,
        icon,
        notes: notes || undefined,
      });
    } else {
      addAccount({
        name,
        banglaName: banglaName || undefined,
        type,
        provider,
        accountNumber: accountNumber || undefined,
        balance: numBalance,
        initialBalance: numBalance,
        currency: 'BDT',
        color,
        icon,
        notes: notes || undefined,
      });
    }

    setIsModalOpen(false);
  };

  const totalBalance = accounts.filter((a) => !a.isArchived).reduce((acc, cur) => acc + cur.balance, 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'অ্যাকাউন্ট ও ব্যাংক ওয়ালেট' : 'Accounts & Wallets'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isBn
                  ? 'বিকাশ, নগদ, রকেট, ক্যাশ ও ব্যাংক অ্যাকাউন্টের সম্পূর্ণ ব্যালেন্স ট্র্যাকিং'
                  : 'Manage Cash, bKash, Nagad, Rocket & Bank accounts'}
              </p>
            </div>
          </div>
        </div>

        {/* Total Net Balance & Add Button */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-medium">
              {isBn ? 'মোট ব্যালেন্স' : 'Total Net Worth'}
            </p>
            <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              ৳ {totalBalance.toLocaleString('en-IN')}
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>{isBn ? 'নতুন অ্যাকাউন্ট' : 'Add Account'}</span>
          </button>
        </div>
      </div>

      {/* Account Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((acc) => (
          <div
            key={acc.id}
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-md transition relative flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-xs"
                    style={{ backgroundColor: acc.color }}
                  >
                    <DynamicIcon name={acc.icon} className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {isBn && acc.banglaName ? acc.banglaName : acc.name}
                    </h3>
                    {acc.accountNumber && (
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                        {acc.accountNumber}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(acc)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => archiveAccount(acc.id, !acc.isArchived)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950 transition"
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Provider Badge */}
              <div className="mt-4 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 capitalize">
                  {acc.type.replace('_', ' ')}
                </span>
                {acc.provider && (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 uppercase">
                    {acc.provider}
                  </span>
                )}
              </div>
            </div>

            {/* Current Balance Display */}
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between">
              <span className="text-xs text-slate-400">{isBn ? 'বর্তমান স্থিতি' : 'Current Balance'}</span>
              <span className="text-xl font-bold text-slate-900 dark:text-slate-100">
                ৳ {acc.balance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Account Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {accountToEdit
                  ? isBn
                    ? 'অ্যাকাউন্ট সম্পাদনা'
                    : 'Edit Account'
                  : isBn
                  ? 'নতুন অ্যাকাউন্ট যোগ করুন'
                  : 'Add New Account'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                  {isBn ? 'অ্যাকাউন্টের নাম' : 'Account Name'} *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. bKash Personal or BRAC Bank"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                  {isBn ? 'টাইপ' : 'Account Type'}
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as AccountType)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  <option value="cash">Cash (নগদ)</option>
                  <option value="mobile_banking">Mobile Banking (bKash / Nagad / Rocket)</option>
                  <option value="bank">Bank Account</option>
                  <option value="card">Card (Debit/Credit)</option>
                  <option value="investment">Investment</option>
                </select>
              </div>

              {type === 'mobile_banking' && (
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                    {isBn ? 'এমএফএস প্রোভাইডার' : 'Mobile Banking Provider'}
                  </label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="bkash">bKash (বিকাশ)</option>
                    <option value="nagad">Nagad (নগদ)</option>
                    <option value="rocket">Rocket (রকেট)</option>
                    <option value="upay">Upay (উপায়)</option>
                  </select>
                </div>
              )}

              {type === 'bank' && (
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                    {isBn ? 'ব্যাংক টেমপ্লেট' : 'Bank Provider'}
                  </label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="dutch_bangla">Dutch-Bangla Bank (DBBL)</option>
                    <option value="brac">BRAC Bank</option>
                    <option value="city_bank">City Bank</option>
                    <option value="sonali_bank">Sonali Bank</option>
                    <option value="ebl">Eastern Bank (EBL)</option>
                    <option value="islami_bank">Islami Bank Bangladesh</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                  {isBn ? 'অ্যাকাউন্ট নম্বর (ঐচ্ছিক)' : 'Account Number (Optional)'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. 01712345678 or 115.120.***"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                  {isBn ? 'ব্যালেন্স (টাকায়)' : 'Current Balance (BDT)'}
                </label>
                <input
                  type="number"
                  required
                  value={balance}
                  onChange={(e) => setBalance(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600"
                >
                  {isBn ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition shadow-sm"
                >
                  {isBn ? 'সংরক্ষণ' : 'Save Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
