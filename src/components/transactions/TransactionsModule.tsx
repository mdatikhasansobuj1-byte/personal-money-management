import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType } from '../../types';
import {
  getTransactions,
  addTransaction,
  deleteTransaction,
  getAccounts,
  getRawCategories,
  getPaymentMethods,
  getVendors,
  getTags,
  subscribeToStorage,
} from '../../services/storage';
import { Plus, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Trash2, Search, Filter, Calendar, Tag as TagIcon, X } from 'lucide-react';

interface TransactionsModuleProps {
  language?: 'en' | 'bn';
}

export const TransactionsModule: React.FC<TransactionsModuleProps> = ({ language = 'en' }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');

  // Form States
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [paymentMethodId, setPaymentMethodId] = useState('');
  const [vendorName, setVendorName] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const accounts = getAccounts();
  const rawCategories = getRawCategories();
  const paymentMethods = getPaymentMethods();
  const vendors = getVendors();
  const tagsList = getTags();
  const isBn = language === 'bn';

  const reload = () => {
    setTransactions(getTransactions());
  };

  useEffect(() => {
    reload();
    return subscribeToStorage(reload);
  }, []);

  const openModal = () => {
    setType('expense');
    setAmount('');
    setAccountId(accounts[0]?.id || '');
    setToAccountId(accounts[1]?.id || '');
    setCategoryId(rawCategories.find((c) => c.type === 'expense')?.id || '');
    setPaymentMethodId(paymentMethods[0]?.id || '');
    setVendorName('');
    setTagsInput('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || !accountId) return;

    const tagsArr = tagsInput
      ? tagsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    addTransaction({
      date: new Date(date).toISOString(),
      amount: numAmount,
      type,
      accountId,
      toAccountId: type === 'transfer' ? toAccountId : undefined,
      categoryId: type === 'transfer' ? '' : categoryId,
      paymentMethodId,
      vendorName,
      tags: tagsArr,
      description,
    });

    setIsModalOpen(false);
  };

  // Filter logic
  const filteredTransactions = transactions.filter((tx) => {
    if (selectedType !== 'all' && tx.type !== selectedType) return false;
    if (selectedAccountId !== 'all' && tx.accountId !== selectedAccountId && tx.toAccountId !== selectedAccountId) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const descMatch = tx.description.toLowerCase().includes(q);
      const vendorMatch = tx.vendorName?.toLowerCase().includes(q);
      const amountMatch = tx.amount.toString().includes(q);
      return descMatch || vendorMatch || amountMatch;
    }
    return true;
  });

  const getCategoryName = (id: string) => {
    const cat = rawCategories.find((c) => c.id === id);
    if (!cat) return isBn ? 'সাধারণ' : 'General';
    return isBn && cat.banglaName ? cat.banglaName : cat.name;
  };

  const getAccountName = (id: string) => {
    const acc = accounts.find((a) => a.id === id);
    if (!acc) return '';
    return isBn && acc.banglaName ? acc.banglaName : acc.name;
  };

  return (
    <div className="space-y-6">
      {/* Title & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'লেনদেনের তালিকা ও এন্ট্রি' : 'Transactions & Cash Flow'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {isBn
              ? 'আয়, ব্যয় এবং ফান্ড স্থানান্তরের নিখুঁত ট্র্যাকিং'
              : 'Record income, expense and transfers with category tree tagging'}
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>{isBn ? 'নতুন লেনদেন' : 'Add Transaction'}</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isBn ? 'বিবরণ বা টাকার অঙ্ক খুঁজুন...' : 'Search by description or amount...'}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
        </div>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
        >
          <option value="all">{isBn ? 'সব ধরনের লেনদেন' : 'All Types'}</option>
          <option value="expense">{isBn ? 'ব্যয় (Expense)' : 'Expense'}</option>
          <option value="income">{isBn ? 'আয় (Income)' : 'Income'}</option>
          <option value="transfer">{isBn ? 'ট্রান্সফার (Transfer)' : 'Transfer'}</option>
        </select>

        <select
          value={selectedAccountId}
          onChange={(e) => setSelectedAccountId(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
        >
          <option value="all">{isBn ? 'সব অ্যাকাউন্ট' : 'All Accounts'}</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {isBn && a.banglaName ? a.banglaName : a.name}
            </option>
          ))}
        </select>
      </div>

      {/* Transactions Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-xs font-semibold">
              <tr>
                <th className="px-5 py-3.5">{isBn ? 'তারিখ' : 'Date'}</th>
                <th className="px-5 py-3.5">{isBn ? 'বিবরণ ও ক্যাটাগরি' : 'Details & Category'}</th>
                <th className="px-5 py-3.5">{isBn ? 'অ্যাকাউন্ট' : 'Account'}</th>
                <th className="px-5 py-3.5 text-right">{isBn ? 'পরিমাণ' : 'Amount'}</th>
                <th className="px-5 py-3.5 text-center">{isBn ? 'অ্যাকশন' : 'Action'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                    {new Date(tx.date).toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          tx.type === 'income'
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400'
                            : tx.type === 'expense'
                            ? 'bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400'
                            : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400'
                        }`}
                      >
                        {tx.type === 'income' ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : tx.type === 'expense' ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowLeftRight className="w-4 h-4" />
                        )}
                      </div>

                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {tx.description || getCategoryName(tx.categoryId)}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
                          <span>{getCategoryName(tx.categoryId)}</span>
                          {tx.vendorName && <span>• {tx.vendorName}</span>}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300 font-medium">
                    {tx.type === 'transfer' ? (
                      <span>
                        {getAccountName(tx.accountId)} ➔ {getAccountName(tx.toAccountId || '')}
                      </span>
                    ) : (
                      getAccountName(tx.accountId)
                    )}
                  </td>

                  <td className={`px-5 py-4 whitespace-nowrap text-right font-bold text-sm ${
                    tx.type === 'income'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : tx.type === 'expense'
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-indigo-600 dark:text-indigo-400'
                  }`}>
                    {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}৳ {tx.amount.toLocaleString('en-IN')}
                  </td>

                  <td className="px-5 py-4 whitespace-nowrap text-center">
                    <button
                      type="button"
                      onClick={() => deleteTransaction(tx.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? 'নতুন লেনদেন লিখুন' : 'New Transaction Entry'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Type Switcher */}
              <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`py-2 text-xs font-bold rounded-lg ${
                    type === 'expense' ? 'bg-white text-rose-600 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  {isBn ? 'ব্যয় (Expense)' : 'Expense'}
                </button>
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`py-2 text-xs font-bold rounded-lg ${
                    type === 'income' ? 'bg-white text-emerald-600 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  {isBn ? 'আয় (Income)' : 'Income'}
                </button>
                <button
                  type="button"
                  onClick={() => setType('transfer')}
                  className={`py-2 text-xs font-bold rounded-lg ${
                    type === 'transfer' ? 'bg-white text-indigo-600 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  {isBn ? 'ট্রান্সফার' : 'Transfer'}
                </button>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                  {isBn ? 'পরিমাণ (টাকা)' : 'Amount (BDT)'} *
                </label>
                <input
                  type="number"
                  required
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-lg font-bold"
                />
              </div>

              {/* Account selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                    {type === 'transfer' ? (isBn ? 'যে অ্যাকাউন্ট থেকে' : 'From Account') : isBn ? 'অ্যাকাউন্ট' : 'Account'} *
                  </label>
                  <select
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {isBn && a.banglaName ? a.banglaName : a.name} (৳{a.balance})
                      </option>
                    ))}
                  </select>
                </div>

                {type === 'transfer' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                      {isBn ? 'যে অ্যাকাউন্টে' : 'To Account'} *
                    </label>
                    <select
                      value={toAccountId}
                      onChange={(e) => setToAccountId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                    >
                      {accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {isBn && a.banglaName ? a.banglaName : a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Category selector for Income/Expense */}
              {type !== 'transfer' && (
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                    {isBn ? 'ক্যাটাগরি' : 'Category Tree Node'}
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    {rawCategories
                      .filter((c) => c.type === type)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.parentId ? '↳ ' : ''} {isBn && c.banglaName ? c.banglaName : c.name}
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* Description & Vendor */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                    {isBn ? 'বিবরণ' : 'Description'}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Electricity bill or Salary"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 uppercase mb-1">
                    {isBn ? 'তারিখ' : 'Date'}
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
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
                  className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-sm"
                >
                  {isBn ? 'সংরক্ষণ করুন' : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
