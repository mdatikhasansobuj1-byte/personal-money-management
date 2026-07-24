import React, { useState, useEffect } from 'react';
import {
  getAccounts,
  getTransactions,
  getRawCategories,
  subscribeToStorage,
} from '../../services/storage';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  FolderTree,
  Plus,
  Zap,
  Filter,
  HeartPulse,
  PieChart,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
} from 'lucide-react';

interface DashboardModuleProps {
  onNavigate: (module: string) => void;
  language?: 'en' | 'bn';
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({ onNavigate, language = 'en' }) => {
  const [, setVersion] = useState(0);
  const isBn = language === 'bn';

  useEffect(() => {
    return subscribeToStorage(() => setVersion((v) => v + 1));
  }, []);

  const accounts = getAccounts().filter((a) => !a.isArchived);
  const transactions = getTransactions();
  const rawCategories = getRawCategories();

  const totalBalance = accounts.reduce((acc, cur) => acc + cur.balance, 0);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, cur) => acc + cur.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, cur) => acc + cur.amount, 0);

  const netSavings = totalIncome - totalExpense;

  // Financial Health Calculation
  const savingsRatio = totalIncome > 0 ? Math.max(0, Math.round((netSavings / totalIncome) * 100)) : 0;
  const expenseRatio = totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : 0;

  let healthScore = 70; // baseline
  if (totalIncome > 0) {
    if (savingsRatio >= 30) healthScore = 95;
    else if (savingsRatio >= 20) healthScore = 85;
    else if (savingsRatio >= 10) healthScore = 75;
    else if (savingsRatio >= 0) healthScore = 60;
    else healthScore = 40;
  } else if (totalBalance > 0) {
    healthScore = 75;
  }

  const getHealthStatus = () => {
    if (healthScore >= 85) return { text: isBn ? 'চমৎকার' : 'Excellent', color: 'emerald', bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' };
    if (healthScore >= 70) return { text: isBn ? 'ভালো ও স্থিতিশীল' : 'Good & Stable', color: 'indigo', bg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30' };
    if (healthScore >= 55) return { text: isBn ? 'মাঝারি' : 'Moderate', color: 'amber', bg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30' };
    return { text: isBn ? 'সতর্কতা প্রয়োজন' : 'Needs Attention', color: 'rose', bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30' };
  };

  const healthStatus = getHealthStatus();

  const getCategoryName = (id: string) => {
    const cat = rawCategories.find((c) => c.id === id);
    if (!cat) return isBn ? 'সাধারণ' : 'General';
    return isBn && cat.banglaName ? cat.banglaName : cat.name;
  };

  const getAccountName = (id: string) => {
    const acc = accounts.find((a) => a.id === id);
    if (!acc) return isBn ? 'ক্যাশ' : 'Cash';
    return isBn && acc.banglaName ? acc.banglaName : acc.name;
  };

  return (
    <div className="space-y-6">
      {/* Financial Health Overview Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 sm:p-6 rounded-2xl border border-indigo-900/50 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${healthStatus.bg}`}>
                {healthStatus.text}
              </span>
              <span className="text-slate-400 text-xs font-semibold flex items-center gap-1">
                <HeartPulse className="w-3.5 h-3.5 text-indigo-400" />
                <span>{isBn ? 'ফিন্যান্সিয়াল হেলথ স্কোর' : 'Financial Health Index'}</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>{isBn ? 'আপনার অর্থনৈতিক স্বাস্থ্য সমীকরণ' : 'Financial Health Summary'}</span>
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isBn
                ? `আপনার মোট সঞ্চয়ের হার ${savingsRatio}%। ${expenseRatio > 80 ? 'খরচের পরিমাণ তুলনামূলক বেশি, কিছুটা সঞ্চয় বাড়ানোর পরামর্শ দেওয়া হচ্ছে।' : 'আপনার খরচের পরিমাণ নিয়ন্ত্রণে রয়েছে।'}`
                : `Your net savings rate is currently ${savingsRatio}%. ${expenseRatio > 80 ? 'Expenses are relatively high against income; consider reviewing discretionary spending.' : 'Your financial cash flow is well managed.'}`}
            </p>
          </div>

          {/* Health Score Metric Wheel / Badge */}
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-xl shrink-0 self-start lg:self-auto">
            <div className="text-center px-2">
              <div className="text-3xl font-extrabold text-amber-400">{healthScore}<span className="text-xs text-slate-400 font-normal">/100</span></div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">{isBn ? 'স্বাস্থ্য স্কোর' : 'Health Score'}</div>
            </div>
            <div className="h-10 w-px bg-white/10" />
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isBn ? `${accounts.length} টি সচল অ্যাকাউন্ট` : `${accounts.length} Active Accounts`}</span>
              </div>
              <div className="flex items-center gap-2 text-indigo-300 font-semibold text-[11px]">
                <Zap className="w-3.5 h-3.5" />
                <span>{isBn ? `সঞ্চয়ের হার ${savingsRatio}%` : `${savingsRatio}% Savings Rate`}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* High Density Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Balance */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>{isBn ? 'মোট ব্যালেন্স' : 'Total Balance'}</span>
            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-slate-100">
            ৳ {totalBalance.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>{accounts.length} {isBn ? 'টি সচল অ্যাকাউন্ট' : 'active accounts connected'}</span>
          </div>
        </div>

        {/* Income */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>{isBn ? 'মোট আয় (Income)' : 'Income'}</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            ৳ {totalIncome.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            {transactions.filter((t) => t.type === 'income').length} {isBn ? 'টি ইনকাম এন্ট্রি' : 'income entries'}
          </div>
        </div>

        {/* Expense */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>{isBn ? 'মোট খরচ (Expense)' : 'Expense'}</span>
            <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            ৳ {totalExpense.toLocaleString('en-IN')}
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 mt-2 rounded-full overflow-hidden">
            <div
              className="bg-rose-500 h-full rounded-full transition-all duration-500"
              style={{
                width: `${totalIncome > 0 ? Math.min(100, Math.round((totalExpense / totalIncome) * 100)) : 50}%`,
              }}
            />
          </div>
        </div>

        {/* Net Savings */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>{isBn ? 'নিট সঞ্চয় (Net Savings)' : 'Net Savings'}</span>
            <div className="p-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div
            className={`text-2xl font-extrabold ${
              netSavings >= 0 ? 'text-indigo-600 dark:text-indigo-400' : 'text-rose-600'
            }`}
          >
            ৳ {netSavings.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] font-semibold mt-1 uppercase text-slate-400">
            {netSavings >= 0 ? (isBn ? 'উদ্বৃত্ত তহবিল' : 'Positive Surplus') : isBn ? 'ঘাটতি' : 'Net Deficit'}
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Account Balances Quick View */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col h-[480px]">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/40">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-indigo-500" />
              <span>{isBn ? 'অ্যাকাউন্ট সারসংক্ষেপ' : 'Account Balances'}</span>
            </h2>
            <button
              onClick={() => onNavigate('accounts')}
              className="text-[10px] bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 px-2 py-0.5 rounded font-bold text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              {isBn ? 'ম্যানেজ' : 'MANAGE'}
            </button>
          </div>

          <div className="p-3 space-y-2 text-xs overflow-y-auto flex-1">
            {accounts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400 space-y-2">
                <CreditCard className="w-8 h-8 stroke-1 text-slate-300 dark:text-slate-700" />
                <p className="text-xs">{isBn ? 'কোন অ্যাকাউন্ট পাওয়া যায়নি' : 'No active accounts found'}</p>
              </div>
            ) : (
              accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between hover:border-indigo-300 dark:hover:border-indigo-700 transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                      style={{ backgroundColor: acc.color }}
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                        {isBn && acc.banglaName ? acc.banglaName : acc.name}
                      </p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-tight">
                        {acc.type.replace('_', ' ')}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-extrabold text-slate-900 dark:text-slate-100">
                      ৳ {acc.balance.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[9px] text-slate-400 font-mono">{acc.currency}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60">
            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="w-full py-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>{isBn ? 'ক্যাটাগরি হায়ারার্কি ব্রাউজ করুন' : 'View Category Hierarchy'}</span>
            </button>
          </div>
        </div>

        {/* High Density Transaction Table */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col h-[480px]">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/40">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-500" />
              <span>{isBn ? 'সাম্প্রতিক ফিন্যান্সিয়াল অ্যাক্টিভিটি' : 'Recent Transactions'}</span>
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onNavigate('transactions')}
                className="px-2.5 py-1 text-[10px] font-bold border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer transition"
              >
                <Filter className="w-3 h-3" />
                <span>{isBn ? 'ফিল্টার' : 'Filter'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('transactions')}
                className="px-2.5 py-1 text-[10px] font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 flex items-center gap-1 cursor-pointer transition shadow-2xs"
              >
                <Plus className="w-3 h-3" />
                <span>{isBn ? 'নতুন' : 'Add'}</span>
              </button>
            </div>
          </div>

          <div className="overflow-auto flex-1">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[9px] font-bold border-b border-slate-100 dark:border-slate-800">
                  <th className="px-4 py-2.5">{isBn ? 'তারিখ' : 'Date'}</th>
                  <th className="px-4 py-2.5">{isBn ? 'অ্যাকাউন্ট' : 'Account'}</th>
                  <th className="px-4 py-2.5">{isBn ? 'ক্যাটাগরি' : 'Category'}</th>
                  <th className="px-4 py-2.5">{isBn ? 'বিবরণ' : 'Description'}</th>
                  <th className="px-4 py-2.5 text-right">{isBn ? 'পরিমাণ' : 'Amount'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      <p className="text-xs">{isBn ? 'কোন সাম্প্রতিক লেনদেন পাওয়া যায়নি' : 'No recent transactions found'}</p>
                    </td>
                  </tr>
                ) : (
                  transactions.slice(0, 8).map((tx) => (
                    <tr
                      key={tx.id}
                      onClick={() => onNavigate('transactions')}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition cursor-pointer"
                    >
                      <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">
                        {new Date(tx.date).toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {getAccountName(tx.accountId)}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                            tx.type === 'income'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                          }`}
                        >
                          {getCategoryName(tx.categoryId)}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {tx.description || '-'}
                      </td>
                      <td
                        className={`px-4 py-2.5 text-right font-extrabold whitespace-nowrap ${
                          tx.type === 'income'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}৳ {tx.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 text-[10px] text-slate-500 flex justify-between items-center">
            <span>
              {isBn
                ? `মোট ${transactions.length} টি লেনদেনের মধ্যে সাম্প্রতিক প্রদর্শিত`
                : `Showing ${Math.min(8, transactions.length)} of ${transactions.length} transactions`}
            </span>
            <button
              onClick={() => onNavigate('transactions')}
              className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              {isBn ? 'সকল লেনদেন দেখুন »' : 'View All Transactions »'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

