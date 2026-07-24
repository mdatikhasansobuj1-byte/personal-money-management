import React, { useState } from 'react';
import { CategoryItem } from '../../types';
import { DynamicIcon } from '../common/DynamicIcon';
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Edit2,
  Trash2,
  Archive,
  RefreshCw,
  GripVertical,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CategoryNodeItemProps {
  node: CategoryItem;
  level?: number;
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  onAddChild: (node: CategoryItem) => void;
  onEdit: (node: CategoryItem) => void;
  onArchive: (id: string, archive: boolean) => void;
  onDelete: (id: string) => void;
  onDropNode: (draggedId: string, targetId: string | null) => void;
  language?: 'en' | 'bn';
}

export const CategoryNodeItem: React.FC<CategoryNodeItemProps> = ({
  node,
  level = 0,
  expandedIds,
  onToggleExpand,
  onAddChild,
  onEdit,
  onArchive,
  onDelete,
  onDropNode,
  language = 'en',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expandedIds.has(node.id);
  const isBn = language === 'bn';

  // HTML5 Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', node.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const draggedId = e.dataTransfer.getData('text/plain');
    if (draggedId && draggedId !== node.id) {
      onDropNode(draggedId, node.id);
    }
  };

  return (
    <div className="select-none">
      {/* Category Node Row */}
      <div
        draggable
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`group relative flex items-center justify-between py-2.5 px-3 my-0.5 rounded-xl transition-all duration-150 ${
          isDragOver
            ? 'bg-indigo-50 dark:bg-indigo-950/50 border-2 border-dashed border-indigo-500'
            : 'hover:bg-slate-100/80 dark:hover:bg-slate-800/60 border border-transparent'
        }`}
        style={{ paddingLeft: `${level * 18 + 12}px` }}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {/* Drag Handle */}
          <span className="cursor-grab active:cursor-grabbing text-slate-300 dark:text-slate-600 group-hover:text-slate-400 dark:group-hover:text-slate-500 hover:text-slate-600 transition">
            <GripVertical className="w-4 h-4" />
          </span>

          {/* Expand / Collapse Chevron */}
          {hasChildren ? (
            <button
              type="button"
              onClick={() => onToggleExpand(node.id)}
              className="p-1 rounded-md text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          ) : (
            <span className="w-6 h-6 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </span>
          )}

          {/* Category Icon Badge */}
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-xs"
            style={{ backgroundColor: `${node.color}18`, color: node.color }}
          >
            <DynamicIcon name={node.icon} size={18} color={node.color} />
          </div>

          {/* Category Name & Bangla Name */}
          <div className="min-w-0 flex-1 flex items-baseline gap-2">
            <span className={`text-sm font-medium truncate ${node.isArchived ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
              {isBn && node.banglaName ? node.banglaName : node.name}
            </span>
            {node.banglaName && !isBn && (
              <span className="text-xs text-slate-400 dark:text-slate-500 truncate hidden sm:inline">
                ({node.banglaName})
              </span>
            )}
          </div>

          {/* Transaction Count Badge */}
          {node.transactionCount !== undefined && node.transactionCount > 0 && (
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 shrink-0">
              {node.transactionCount} {isBn ? 'টি লেনদেন' : 'txs'}
            </span>
          )}
        </div>

        {/* Action Toolbar (Visible on Hover) */}
        <div className={`flex items-center gap-1 transition-opacity ${isHovered ? 'opacity-100' : 'opacity-0 sm:opacity-0'}`}>
          {/* Add Subcategory */}
          <button
            type="button"
            onClick={() => onAddChild(node)}
            title={isBn ? 'সাব-ক্যাটাগরি যোগ করুন' : 'Add Subcategory'}
            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 transition"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          {/* Edit Category */}
          <button
            type="button"
            onClick={() => onEdit(node)}
            title={isBn ? 'সম্পাদনা' : 'Edit Category'}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/40 transition"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>

          {/* Archive / Restore */}
          <button
            type="button"
            onClick={() => onArchive(node.id, !node.isArchived)}
            title={node.isArchived ? (isBn ? 'পুনরুদ্ধার' : 'Restore') : isBn ? 'আর্কাইভ' : 'Archive'}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/40 transition"
          >
            {node.isArchived ? <RefreshCw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={() => onDelete(node.id)}
            title={isBn ? 'মুছে ফেলুন' : 'Delete Category'}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/40 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Recursive Render of Children with Motion Animation */}
      <AnimatePresence>
        {hasChildren && isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden border-l border-slate-200 dark:border-slate-800 ml-5"
          >
            {node.children?.map((child) => (
              <CategoryNodeItem
                key={child.id}
                node={child}
                level={level + 1}
                expandedIds={expandedIds}
                onToggleExpand={onToggleExpand}
                onAddChild={onAddChild}
                onEdit={onEdit}
                onArchive={onArchive}
                onDelete={onDelete}
                onDropNode={onDropNode}
                language={language}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
