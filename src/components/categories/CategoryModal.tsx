import React, { useState, useEffect } from 'react';
import { CategoryItem } from '../../types';
import { getRawCategories, addCategory, updateCategory } from '../../services/storage';
import { DynamicIcon, AVAILABLE_ICONS } from '../common/DynamicIcon';
import { X, Check } from 'lucide-react';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  categoryToEdit?: CategoryItem | null;
  defaultParentId?: string | null;
  defaultType?: 'income' | 'expense';
  language?: 'en' | 'bn';
}

const PRESET_COLORS = [
  '#3B82F6', // Blue
  '#2563EB', // Dark Blue
  '#10B981', // Emerald
  '#059669', // Dark Emerald
  '#EF4444', // Red
  '#DC2626', // Dark Red
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#6366F1', // Indigo
  '#64748B', // Slate
];

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  categoryToEdit,
  defaultParentId = null,
  defaultType = 'expense',
  language = 'en',
}) => {
  const [name, setName] = useState('');
  const [banglaName, setBanglaName] = useState('');
  const [type, setType] = useState<'income' | 'expense'>(defaultType);
  const [parentId, setParentId] = useState<string | null>(defaultParentId);
  const [icon, setIcon] = useState('Folder');
  const [color, setColor] = useState('#3B82F6');
  const [showIconPicker, setShowIconPicker] = useState(false);

  const rawCategories = getRawCategories();

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name || '');
      setBanglaName(categoryToEdit.banglaName || '');
      setType(categoryToEdit.type || 'expense');
      setParentId(categoryToEdit.parentId || null);
      setIcon(categoryToEdit.icon || 'Folder');
      setColor(categoryToEdit.color || '#3B82F6');
    } else {
      setName('');
      setBanglaName('');
      setType(defaultType);
      setParentId(defaultParentId);
      setIcon(defaultType === 'income' ? 'TrendingUp' : 'Folder');
      setColor(defaultType === 'income' ? '#10B981' : '#3B82F6');
    }
  }, [categoryToEdit, defaultParentId, defaultType, isOpen]);

  if (!isOpen) return null;

  // Available parent options (excluding current category and its children if editing)
  const parentOptions = rawCategories.filter((c) => {
    if (c.type !== type) return false;
    if (categoryToEdit && c.id === categoryToEdit.id) return false;
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (categoryToEdit) {
      updateCategory(categoryToEdit.id, {
        name: name.trim(),
        banglaName: banglaName.trim() || undefined,
        type,
        parentId,
        icon,
        color,
      });
    } else {
      addCategory({
        name: name.trim(),
        banglaName: banglaName.trim() || undefined,
        type,
        parentId,
        icon,
        color,
      });
    }

    onClose();
  };

  const isBn = language === 'bn';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {categoryToEdit
              ? isBn
                ? 'ক্যাটাগরি সম্পাদনা করুন'
                : 'Edit Category'
              : isBn
              ? 'নতুন ক্যাটাগরি যোগ করুন'
              : 'Add New Category'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Category Type */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
              {isBn ? 'ক্যাটাগরির ধরন' : 'Category Type'}
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
              <button
                type="button"
                onClick={() => setType('expense')}
                className={`py-2 text-sm font-medium rounded-lg transition-all ${
                  type === 'expense'
                    ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {isBn ? 'ব্যয় (Expense)' : 'Expense'}
              </button>
              <button
                type="button"
                onClick={() => setType('income')}
                className={`py-2 text-sm font-medium rounded-lg transition-all ${
                  type === 'income'
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {isBn ? 'আয় (Income)' : 'Income'}
              </button>
            </div>
          </div>

          {/* Name in English */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              {isBn ? 'ক্যাটাগরির নাম (English)' : 'Category Name'} *
            </label>
            <input
              type="text"
              required
              placeholder={isBn ? 'যেমন: House Rent' : 'e.g. House Rent'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
            />
          </div>

          {/* Name in Bangla */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              {isBn ? 'বাংলা নাম (ঐচ্ছিক)' : 'Bangla Name (Optional)'}
            </label>
            <input
              type="text"
              placeholder={isBn ? 'যেমন: বাড়ি ভাড়া' : 'e.g. বাড়ি ভাড়া'}
              value={banglaName}
              onChange={(e) => setBanglaName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
            />
          </div>

          {/* Parent Category Selection (Hierarchy) */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              {isBn ? 'প্যারেন্ট ক্যাটাগরি' : 'Parent Category'}
            </label>
            <select
              value={parentId || ''}
              onChange={(e) => setParentId(e.target.value ? e.target.value : null)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
            >
              <option value="">{isBn ? 'মূল ক্যাটাগরি (Root Level)' : 'Root Category (Top Level)'}</option>
              {parentOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.parentId ? '↳ ' : ''}
                  {isBn && p.banglaName ? p.banglaName : p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Icon & Color Selector */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            {/* Icon Picker Trigger */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
                {isBn ? 'আইকন' : 'Icon'}
              </label>
              <button
                type="button"
                onClick={() => setShowIconPicker(!showIconPicker)}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition text-sm"
              >
                <div className="flex items-center gap-2">
                  <DynamicIcon name={icon} color={color} className="w-5 h-5" />
                  <span className="text-slate-800 dark:text-slate-200 font-medium truncate">{icon}</span>
                </div>
                <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                  {showIconPicker ? (isBn ? 'বন্ধ' : 'Close') : isBn ? 'বাছাই' : 'Change'}
                </span>
              </button>
            </div>

            {/* Color Palette */}
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
                {isBn ? 'কালার' : 'Color'}
              </label>
              <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent p-0"
                />
                <div className="flex gap-1 overflow-x-auto no-scrollbar">
                  {PRESET_COLORS.slice(0, 5).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className="w-6 h-6 rounded-full shrink-0 transition transform hover:scale-110 flex items-center justify-center"
                      style={{ backgroundColor: c }}
                    >
                      {color === c && <Check className="w-3 h-3 text-white" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Icon Palette Grid */}
          {showIconPicker && (
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 max-h-40 overflow-y-auto grid grid-cols-6 gap-2">
              {AVAILABLE_ICONS.map((iconName) => (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => {
                    setIcon(iconName);
                    setShowIconPicker(false);
                  }}
                  className={`p-2 rounded-lg flex items-center justify-center transition ${
                    icon === iconName
                      ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 ring-2 ring-indigo-500'
                      : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                  title={iconName}
                >
                  <DynamicIcon name={iconName} className="w-5 h-5" />
                </button>
              ))}
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {isBn ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-sm"
            >
              {categoryToEdit ? (isBn ? 'আপডেট করুন' : 'Update') : isBn ? 'সংরক্ষণ করুন' : 'Save Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
