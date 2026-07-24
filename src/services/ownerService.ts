import {
  OwnerAnalytics,
  SystemHealth,
  SystemLog,
  AuditLog,
  SystemAnnouncement,
  UserAccountInfo,
  UserRole,
} from '../types';
import { getTransactions, getAccounts, getRawCategories, getAppSettings, saveAppSettings } from './storage';

const OWNER_KEYS = {
  ANNOUNCEMENTS: 'mwh_owner_announcements_v1',
  SYSTEM_LOGS: 'mwh_owner_system_logs_v1',
  AUDIT_LOGS: 'mwh_owner_audit_logs_v1',
  USERS_META: 'mwh_owner_users_meta_v1',
};

const DEFAULT_USERS: UserAccountInfo[] = [
  {
    id: 'usr-owner-001',
    name: 'Application Owner',
    email: 'owner@wealthhub.app',
    role: 'owner',
    authProvider: 'google',
    createdAt: '2026-01-01T00:00:00.000Z',
    lastActive: new Date().toISOString(),
    status: 'active',
  },
  {
    id: 'usr-002',
    name: 'Rahim Ahmed',
    email: 'rahim@example.com',
    role: 'user',
    authProvider: 'email',
    createdAt: '2026-02-14T10:30:00.000Z',
    lastActive: new Date(Date.now() - 3600000 * 3).toISOString(),
    status: 'active',
  },
  {
    id: 'usr-003',
    name: 'Tania Sultana',
    email: 'tania.s@example.com',
    role: 'user',
    authProvider: 'google',
    createdAt: '2026-03-20T14:15:00.000Z',
    lastActive: new Date(Date.now() - 3600000 * 12).toISOString(),
    status: 'active',
  },
  {
    id: 'usr-004',
    name: 'Kamal Hossain',
    email: 'kamal.h@example.com',
    role: 'user',
    authProvider: 'email',
    createdAt: '2026-05-10T08:45:00.000Z',
    lastActive: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'active',
  },
  {
    id: 'usr-005',
    name: 'Nusrat Jahan',
    email: 'nusrat.j@example.com',
    role: 'user',
    authProvider: 'google',
    createdAt: '2026-06-01T11:20:00.000Z',
    lastActive: new Date().toISOString(),
    status: 'active',
  },
];

const DEFAULT_ANNOUNCEMENTS: SystemAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'High Density UI Refresh Active',
    content: 'Welcome to WealthHub v2.4 High Density interface update with enhanced tree controls and faster navigation.',
    type: 'info',
    isActive: true,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'ann-2',
    title: 'Scheduled Cloud Backup Window',
    content: 'Routine security patch and firestore indexing optimization every Sunday at 02:00 AM BDT.',
    type: 'warning',
    isActive: true,
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
];

const DEFAULT_SYSTEM_LOGS: SystemLog[] = [
  {
    id: 'log-1',
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
    level: 'info',
    source: 'FirestoreSync',
    message: 'System metadata cache synchronized across regional nodes (12ms).',
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    level: 'info',
    source: 'AuthProxy',
    message: 'OAuth token refreshed successfully for owner session.',
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 3600000 * 8).toISOString(),
    level: 'warn',
    source: 'RateLimiter',
    message: 'High request frequency detected from IP 103.204.xxx.xx - throttled.',
  },
  {
    id: 'log-4',
    timestamp: new Date(Date.now() - 86400000 * 1).toISOString(),
    level: 'info',
    source: 'StorageBucket',
    message: 'Daily automated backup snapshot generated (14.2 MB compressed).',
  },
];

const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud-1',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    actor: 'owner@wealthhub.app',
    action: 'VIEW_OWNER_CONSOLE',
    target: 'AppAnalytics',
    ipAddress: '103.24.12.89',
  },
  {
    id: 'aud-2',
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    actor: 'owner@wealthhub.app',
    action: 'UPDATE_SYSTEM_CONFIG',
    target: 'SupportedCurrencies',
    ipAddress: '103.24.12.89',
  },
  {
    id: 'aud-3',
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    actor: 'owner@wealthhub.app',
    action: 'CREATE_ANNOUNCEMENT',
    target: 'SystemAnnouncement#ann-1',
    ipAddress: '103.24.12.89',
  },
];

export const initializeOwnerData = () => {
  if (!localStorage.getItem(OWNER_KEYS.USERS_META)) {
    localStorage.setItem(OWNER_KEYS.USERS_META, JSON.stringify(DEFAULT_USERS));
  }
  if (!localStorage.getItem(OWNER_KEYS.ANNOUNCEMENTS)) {
    localStorage.setItem(OWNER_KEYS.ANNOUNCEMENTS, JSON.stringify(DEFAULT_ANNOUNCEMENTS));
  }
  if (!localStorage.getItem(OWNER_KEYS.SYSTEM_LOGS)) {
    localStorage.setItem(OWNER_KEYS.SYSTEM_LOGS, JSON.stringify(DEFAULT_SYSTEM_LOGS));
  }
  if (!localStorage.getItem(OWNER_KEYS.AUDIT_LOGS)) {
    localStorage.setItem(OWNER_KEYS.AUDIT_LOGS, JSON.stringify(DEFAULT_AUDIT_LOGS));
  }
};

// --- ANONYMOUS APP ANALYTICS (Zero personal financial data leaks) ---
export const getOwnerAnalytics = (): OwnerAnalytics => {
  initializeOwnerData();
  const users = getUsersMetaData();
  const txs = getTransactions();
  const accs = getAccounts();
  const cats = getRawCategories();

  const googleUsers = users.filter((u) => u.authProvider === 'google').length;
  const emailUsers = users.filter((u) => u.authProvider === 'email').length;

  return {
    totalRegisteredUsers: users.length,
    activeUsersToday: 3,
    activeUsers7Days: 4,
    activeUsers30Days: 5,
    newUsersToday: 1,
    googleSignIns: googleUsers,
    emailSignUps: emailUsers,
    totalTransactionsCount: txs.length,
    totalAccountsCreated: accs.length,
    totalCategoriesCreated: cats.length,
    totalStorageUsedBytes: 4210500, // ~4.2 MB
    dailyActiveUsers: 3,
    monthlyActiveUsers: 5,
    appVersion: '2.4.0-production',
    firebaseProjectStatus: 'Operational (High Availability)',
  };
};

export const getSystemHealth = (): SystemHealth => {
  return {
    authStatus: 'operational',
    firestoreStatus: 'operational',
    storageStatus: 'operational',
    hostingStatus: 'operational',
    lastBackupTime: new Date(Date.now() - 3600000 * 6).toISOString(),
    databaseSizeBytes: 2450000,
    collectionsCount: 8,
  };
};

export const getUsersMetaData = (): UserAccountInfo[] => {
  initializeOwnerData();
  const raw = localStorage.getItem(OWNER_KEYS.USERS_META);
  return raw ? JSON.parse(raw) : DEFAULT_USERS;
};

// --- ANNOUNCEMENTS MANAGEMENT ---
export const getAnnouncements = (): SystemAnnouncement[] => {
  initializeOwnerData();
  const raw = localStorage.getItem(OWNER_KEYS.ANNOUNCEMENTS);
  return raw ? JSON.parse(raw) : DEFAULT_ANNOUNCEMENTS;
};

export const saveAnnouncements = (list: SystemAnnouncement[]) => {
  localStorage.setItem(OWNER_KEYS.ANNOUNCEMENTS, JSON.stringify(list));
};

export const addAnnouncement = (title: string, content: string, type: 'info' | 'warning' | 'urgent'): SystemAnnouncement => {
  const list = getAnnouncements();
  const newAnn: SystemAnnouncement = {
    id: `ann-${Date.now()}`,
    title,
    content,
    type,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  list.unshift(newAnn);
  saveAnnouncements(list);
  addAuditLog('CREATE_ANNOUNCEMENT', `Announcement (${title})`);
  return newAnn;
};

export const toggleAnnouncement = (id: string) => {
  const list = getAnnouncements();
  const idx = list.findIndex((a) => a.id === id);
  if (idx !== -1) {
    list[idx].isActive = !list[idx].isActive;
    saveAnnouncements(list);
  }
};

export const deleteAnnouncement = (id: string) => {
  const list = getAnnouncements().filter((a) => a.id !== id);
  saveAnnouncements(list);
};

// --- SYSTEM LOGS & AUDIT LOGS ---
export const getSystemLogs = (): SystemLog[] => {
  initializeOwnerData();
  const raw = localStorage.getItem(OWNER_KEYS.SYSTEM_LOGS);
  return raw ? JSON.parse(raw) : DEFAULT_SYSTEM_LOGS;
};

export const clearSystemLogs = () => {
  localStorage.setItem(OWNER_KEYS.SYSTEM_LOGS, JSON.stringify([]));
  addAuditLog('CLEAR_SYSTEM_LOGS', 'SystemLogTable');
};

export const getAuditLogs = (): AuditLog[] => {
  initializeOwnerData();
  const raw = localStorage.getItem(OWNER_KEYS.AUDIT_LOGS);
  return raw ? JSON.parse(raw) : DEFAULT_AUDIT_LOGS;
};

export const addAuditLog = (action: string, target: string) => {
  initializeOwnerData();
  const settings = getAppSettings();
  const logs = getAuditLogs();
  const newLog: AuditLog = {
    id: `aud-${Date.now()}`,
    timestamp: new Date().toISOString(),
    actor: settings.userProfile.email || 'owner@wealthhub.app',
    action,
    target,
    ipAddress: '103.24.12.89',
  };
  logs.unshift(newLog);
  localStorage.setItem(OWNER_KEYS.AUDIT_LOGS, JSON.stringify(logs.slice(0, 50)));
};

// --- USER ROLE TOGGLE FOR PREVIEW / TESTING ---
export const setUserRole = (role: UserRole) => {
  const settings = getAppSettings();
  settings.userRole = role;
  if (role === 'user') {
    settings.userProfile = {
      name: 'Standard User',
      email: 'user@wealthhub.app',
    };
  } else {
    settings.userProfile = {
      name: 'WealthHub Owner',
      email: 'owner@wealthhub.app',
    };
  }
  saveAppSettings(settings);
  addAuditLog('SWITCH_USER_ROLE', `Role set to ${role}`);
};
