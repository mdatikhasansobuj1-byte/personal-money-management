import React, { useState, useEffect } from 'react';
import { Currency } from '../../types';
import { getCurrencies, saveCurrencies, subscribeToStorage } from '../../services/storage';
import { Coins, Check, Star } from 'lucide-react';

interface CurrenciesModuleProps {
  language?: 'en' | 'bn';
}

export const CurrenciesModule: React.FC<CurrenciesModuleProps> = ({ language = 'en' }) => {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const isBn = language === 'bn';

  const reload = () => setCurrencies(getCurrencies());

  useEffect(() => {
    reload();
    return subscribeToStorage(reload);
  }, []);

  const setDefaultCurrency = (code: string) => {
    const updated = currencies.map((c) => ({
      ...c,
      isDefault: c.code === code,
    }));
    saveCurrencies(updated);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'মুদ্রা ব্যবস্থাপনা (Currencies)' : 'Currencies & Exchange Rates'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isBn ? 'ডিফল্ট মুদ্রা হিসেবে BDT (৳) সেট করা আছে' : 'Default Currency is set to BDT (৳)'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {currencies.map((curr) => (
          <div
            key={curr.code}
            className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border shadow-2xs transition relative flex flex-col justify-between ${
              curr.isDefault
                ? 'border-amber-500 ring-2 ring-amber-500/20'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">{curr.symbol}</span>
                {curr.isDefault ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {isBn ? 'ডিফল্ট' : 'Default'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDefaultCurrency(curr.code)}
                    className="text-xs text-slate-500 hover:text-amber-600 font-medium underline"
                  >
                    {isBn ? 'ডিফল্ট করুন' : 'Set Default'}
                  </button>
                )}
              </div>

              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-3">
                {isBn && curr.banglaName ? curr.banglaName : curr.name} ({curr.code})
              </h3>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
              {isBn ? 'বিনিময় হার (BDT এর সাপেক্ষে):' : 'Rate to BDT:'} 1 {curr.code} = ৳{curr.exchangeRateToDefault}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
