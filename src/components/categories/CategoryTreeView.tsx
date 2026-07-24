import React, { useState, useEffect, useMemo } from 'react';
import { CategoryItem } from '../../types';
import {
  buildCategoryTree,
  archiveCategory,
  deleteCategory,
  moveCategoryParent,
  subscribeToStorage,
  getRawCategories,
} from '../../services/storage';
import { CategoryNodeItem } from './CategoryNodeItem';
import { CategoryModal } from './CategoryModal';
import {
  Plus,
  Search,
  ChevronsDown,
  ChevronsUp,
  SlidersHorizontal,
  FolderTree,
  ArrowDownLeft,
  ArrowUpRight,
  Archive,
} from 'lucide-react';

interface CategoryTreeViewProps {
  language?: 'en' | 'bn';
}

export const CategoryTreeView: React.FC<CategoryTreeViewProps> = ({ language = 'en' }) => {
  const [activeType, setActiveType] = useState<'expense' | 'income'>('expense');
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [version, setVersion] = useState(0);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<CategoryItem | null>(null);
  const [defaultParentId, setDefaultParentId] = useState<string | null>(null);

  // Re-render whenever storage changes
  useEffect(() => {
    const unsubscribe = subscribeToStorage(() => {
      setVersion((v) => v + 1);
    });
    return unsubscribe;
  }, []);

  // Fetch category tree
  const treeNodes = useMemo(() => {
    return buildCategoryTree(activeType, showArchived);
  }, [activeType, showArchived, version]);

  // Expand all root nodes by default on first load
  useEffect(() => {
    const initialExpanded = new Set<string>();
    treeNodes.forEach((node) => initialExpanded.add(node.id));
    setExpandedIds(initialExpanded);
  }, [treeNodes.length, activeType]);

  // Automatically expand matches when searching
  useEffect(() => {
    if (searchQuery.trim()) {
      const allRaw = getRawCategories();
      const matchingIds = new Set<string>();
      const query = searchQuery.toLowerCase();

      allRaw.forEach((cat) => {
        if (
          cat.name.toLowerCase().includes(query) ||
          (cat.banglaName && cat.banglaName.toLowerCase().includes(query))
        ) {
          // Add parent IDs up to root
          let currParent = cat.parentId;
          while (currParent) {
            matchingIds.add(currParent);
            const parentObj = allRaw.find((p) => p.id === currParent);
            currParent = parentObj ? parentObj.parentId : null;
          }
        }
      });

      setExpandedIds((prev) => new Set([...prev, ...matchingIds]));
    }
  }, [searchQuery]);

  // Filter nodes based on search
  const filterTree = (nodes: CategoryItem[]): CategoryItem[] => {
    if (!searchQuery.trim()) return nodes;
    const query = searchQuery.toLowerCase();

    return nodes.reduce<CategoryItem[]>((acc, node) => {
      const matchesSelf =
        node.name.toLowerCase().includes(query) ||
        (node.banglaName && node.banglaName.toLowerCase().includes(query));

      const filteredChildren = node.children ? filterTree(node.children) : [];

      if (matchesSelf || filteredChildren.length > 0) {
        acc.push({
          ...node,
          children: filteredChildren,
        });
      }
      return acc;
    }, []);
  };

  const displayedNodes = useMemo(() => filterTree(treeNodes), [treeNodes, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    const allIds = new Set<string>();
    const collectIds = (nodes: CategoryItem[]) => {
      nodes.forEach((n) => {
        allIds.add(n.id);
        if (n.children) collectIds(n.children);
      });
    };
    collectIds(treeNodes);
    setExpandedIds(allIds);
  };

  const handleCollapseAll = () => {
    setExpandedIds(new Set());
  };

  const handleAddRoot = () => {
    setCategoryToEdit(null);
    setDefaultParentId(null);
    setIsModalOpen(true);
  };

  const handleAddChild = (parent: CategoryItem) => {
    setCategoryToEdit(null);
    setDefaultParentId(parent.id);
    setIsModalOpen(true);
  };

  const handleEdit = (node: CategoryItem) => {
    setCategoryToEdit(node);
    setDefaultParentId(node.parentId);
    setIsModalOpen(true);
  };

  const handleArchive = (id: string, isArchived: boolean) => {
    archiveCategory(id, isArchived);
  };

  const handleDelete = (id: string) => {
    const confirmText = language === 'bn' 
      ? 'আপনি কি নিশ্চিত যে এই ক্যাটাগরি এবং এর সব সাব-ক্যাটাগরি মুছে ফেলতে চান?' 
      : 'Are you sure you want to delete this category and all its subcategories?';
    if (window.confirm(confirmText)) {
      deleteCategory(id);
    }
  };

  const handleDropNode = (draggedId: string, targetId: string | null) => {
    moveCategoryParent(draggedId, targetId);
  };

  const isBn = language === 'bn';

  // Stats
  const totalCategories = getRawCategories().filter((c) => c.type === activeType).length;

  return (
    <div className="space-y-6">
      {/* Top Title & Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <FolderTree className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'ক্যাটাগরি ও সাব-ক্যাটাগরি ট্রি' : 'Category Tree & Hierarchy'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isBn
                  ? 'আনলিমিটেড লেভেল সহ পেশাদার ড্র্যাগ অ্যান্ড ড্রপ ক্যাটাগরি স্ট্রাকচার'
                  : 'Professional unlimited-level tree hierarchy with drag & drop support'}
              </p>
            </div>
          </div>
        </div>

        {/* Add Category Button */}
        <button
          type="button"
          onClick={handleAddRoot}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{isBn ? 'নতুন মূল ক্যাটাগরি' : 'Add Root Category'}</span>
        </button>
      </div>

      {/* Main Filter & Navigation Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Income vs Expense Segmented Tabs */}
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveType('expense')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeType === 'expense'
                  ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>{isBn ? 'ব্যয় ক্যাটাগরি' : 'Expense Categories'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveType('income')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeType === 'income'
                  ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>{isBn ? 'আয় ক্যাটাগরি' : 'Income Categories'}</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isBn ? 'ক্যাটাগরি বা সাব-ক্যাটাগরি খুঁজুন...' : 'Search category or subcategory...'
              }
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          {/* Tree View Control Toolbar */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExpandAll}
              title={isBn ? 'সব প্রসারিত করুন' : 'Expand All'}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition text-xs flex items-center gap-1 font-medium"
            >
              <ChevronsDown className="w-4 h-4" />
              <span className="hidden sm:inline">{isBn ? 'সব খুলুন' : 'Expand All'}</span>
            </button>
            <button
              type="button"
              onClick={handleCollapseAll}
              title={isBn ? 'সব সংকুচিত করুন' : 'Collapse All'}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition text-xs flex items-center gap-1 font-medium"
            >
              <ChevronsUp className="w-4 h-4" />
              <span className="hidden sm:inline">{isBn ? 'সব গুটিয়ে নিন' : 'Collapse'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowArchived(!showArchived)}
              className={`p-2 rounded-xl border transition text-xs flex items-center gap-1 font-medium ${
                showArchived
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Archive className="w-4 h-4" />
              <span className="hidden sm:inline">{isBn ? 'আর্কাইভ দেখান' : 'Archived'}</span>
            </button>
          </div>
        </div>

        {/* Drag to Top Level Drop Bar */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onDrop={(e) => {
            e.preventDefault();
            const id = e.dataTransfer.getData('text/plain');
            if (id) handleDropNode(id, null);
          }}
          className="p-3 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-center text-xs text-slate-400 dark:text-slate-500 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 transition cursor-default"
        >
          {isBn
            ? '💡 যেকোনো ক্যাটাগরিকে এখানে ড্র্যাগ করে মূল ক্যাটাগরিতে (Root Level) রূপান্তর করুন'
            : '💡 Drag & drop any item here to make it a Root-Level category'}
        </div>

        {/* Tree Container */}
        <div className="pt-2">
          {displayedNodes.length > 0 ? (
            <div className="space-y-1">
              {displayedNodes.map((node) => (
                <CategoryNodeItem
                  key={node.id}
                  node={node}
                  expandedIds={expandedIds}
                  onToggleExpand={toggleExpand}
                  onAddChild={handleAddChild}
                  onEdit={handleEdit}
                  onArchive={handleArchive}
                  onDelete={handleDelete}
                  onDropNode={handleDropNode}
                  language={language}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-400">
                <SlidersHorizontal className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {isBn ? 'কোনো ক্যাটাগরি পাওয়া যায়নি' : 'No categories found'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {searchQuery
                  ? isBn
                    ? 'আপনার অনুসন্ধানের সাথে কোনো ক্যাটাগরি মেলেনি'
                    : 'Try adjusting your search keywords'
                  : isBn
                  ? 'নতুন ক্যাটাগরি যোগ করতে ওপরের বোতামে চাপুন'
                  : 'Click "Add Root Category" to start building your financial hierarchy'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Integration */}
      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        categoryToEdit={categoryToEdit}
        defaultParentId={defaultParentId}
        defaultType={activeType}
        language={language}
      />
    </div>
  );
};
