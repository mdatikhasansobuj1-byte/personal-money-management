import React from 'react';
import { AppLanguage, UserRole } from '../../types';
import {
  LayoutDashboard,
  FolderTree,
  Wallet,
  ArrowLeftRight,
  Coins,
  Settings,
  X,
  Wallet2,
  ShieldCheck,
  Activity,
  Lock,
  Link2,
  Share2,
} from 'lucide-react';

interface SidebarProps {
  activeModule: string;
  onSelectModule: (module: string) => void;
  language: AppLanguage;
  isMobileOpen: boolean;
  onMobileClose: () => void;
  userRole: UserRole;
  onRoleToggle?: () => void;
  onOpenInviteModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  language,
  isMobileOpen,
  onMobileClose,
  userRole,
  onRoleToggle,
  onOpenInviteModal,
}) => {

  const isBn = language === 'bn';
  const isOwner = userRole === 'owner';

  const financeMenuItems = [
    {
      id: 'dashboard',
      label: isBn ? 'মাই ফাইন্যান্স ড্যাশবোর্ড' : 'My Finance Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'categories',
      label: isBn ? 'ক্যাটাগরি হায়ারার্কি' : 'Category Hierarchy',
      badge: 'TREE',
      icon: FolderTree,
    },
    {
      id: 'accounts',
      label: isBn ? 'অ্যাকাউন্টস ও ওয়ালেট' : 'Accounts & Master',
      icon: Wallet,
    },
    {
      id: 'transactions',
      label: isBn ? 'লেনদেন কার্যক্রম' : 'Transactions',
      icon: ArrowLeftRight,
    },
    {
      id: 'currencies',
      label: isBn ? 'মুদ্রা ও বিনিময়' : 'Currencies',
      icon: Coins,
    },
    {
      id: 'settings',
      label: isBn ? 'সিস্টেম সেটিংস' : 'Settings',
      icon: Settings,
    },
  ];

  const sidebarContent = (
    <div className="w-64 bg-slate-900 flex flex-col shrink-0 text-slate-300 h-full border-r border-slate-800 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded bg-indigo-600 flex items-center justify-center shrink-0">
            <Wallet2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white tracking-tight text-base">WealthHub</h1>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">High Density OS</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onMobileClose}
          className="lg:hidden p-1 rounded text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role Badge Bar */}
      <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className={`w-3.5 h-3.5 ${isOwner ? 'text-amber-400' : 'text-slate-400'}`} />
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
            {isOwner ? 'Role: Owner' : 'Role: Normal User'}
          </span>
        </div>
        {onRoleToggle && (
          <button
            type="button"
            onClick={onRoleToggle}
            className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition"
            title="Toggle user role between Owner and Normal User"
          >
            SWITCH
          </button>
        )}
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-3 space-y-4 text-sm overflow-y-auto">
        {/* OWNER DASHBOARD SECTION (Visible ONLY if Role = OWNER) */}
        {isOwner && (
          <div>
            <div className="px-2 pb-1.5 text-[9px] font-black uppercase tracking-widest text-amber-400/90 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-amber-400" />
              <span>{isBn ? 'ওনার অ্যাডমিন কনসোল' : 'OWNER DASHBOARD'}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectModule('owner-dashboard');
                onMobileClose();
              }}
              className={`w-full flex items-center justify-between p-2.5 rounded transition-colors text-left cursor-pointer ${
                activeModule === 'owner-dashboard'
                  ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 font-bold'
                  : 'text-amber-300/80 hover:bg-slate-800 hover:text-amber-200'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Activity className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-xs font-bold">{isBn ? 'ওনার অ্যানালিটিক্স ও হেলথ' : 'Owner Dashboard'}</span>
              </div>
              <span className="text-[8px] font-black px-1 py-0.5 rounded bg-amber-400 text-slate-950">
                ADMIN
              </span>
            </button>
          </div>
        )}

        {/* MY FINANCE SECTION (PERSONAL FINANCE DASHBOARD) */}
        <div>
          <div className="px-2 pb-1.5 text-[9px] font-black uppercase tracking-widest text-slate-500">
            {isBn ? 'মাই ফাইন্যান্স (ব্যক্তিগত ড্যাশবোর্ড)' : 'MY FINANCE DASHBOARD'}
          </div>

          <div className="space-y-1">
            {financeMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectModule(item.id);
                    onMobileClose();
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded transition-colors text-left cursor-pointer ${
                    isActive
                      ? 'bg-slate-800 text-white font-medium shadow-2xs'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                    <span className="text-xs font-semibold">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className="text-[9px] font-bold bg-indigo-900/80 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-700/50">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Short Invitation Link Sidebar Button */}
            {onOpenInviteModal && (
              <button
                type="button"
                onClick={() => {
                  onOpenInviteModal();
                  onMobileClose();
                }}
                className="w-full flex items-center justify-between p-2 rounded text-indigo-400 hover:bg-indigo-950/60 hover:text-indigo-300 transition-colors text-left cursor-pointer mt-2 border border-indigo-900/40 bg-indigo-950/30"
              >
                <div className="flex items-center gap-3">
                  <Link2 className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="text-xs font-bold">{isBn ? 'ইনভাইট লিংক তৈরি করুন' : 'Invite Users'}</span>
                </div>
                <span className="text-[9px] font-bold bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-500/30">
                  LINK
                </span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Security & Sync Footer */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/60 text-[10px] space-y-1">
        <div className="flex items-center gap-1.5 font-bold text-slate-400">
          <Lock className="w-3 h-3 text-emerald-400" />
          <span>PRIVACY GUARANTEED</span>
        </div>
        <p className="text-[9px] text-slate-500 leading-tight">
          {isOwner
            ? 'Owner console has zero access to personal user finances.'
            : 'Personal financial data is encrypted and private.'}
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" onClick={onMobileClose} />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
