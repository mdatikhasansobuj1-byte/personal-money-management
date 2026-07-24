export type TransactionType = 'income' | 'expense' | 'transfer';
export type AccountType = 'cash' | 'mobile_banking' | 'bank' | 'card' | 'investment';
export type MobileBankingProvider = 'bkash' | 'nagad' | 'rocket' | 'upay' | 'other';
export type BankProvider = 'brac' | 'dutch_bangla' | 'city_bank' | 'sonali_bank' | 'ebl' | 'islami_bank' | 'other';

export interface CategoryItem {
  id: string;
  name: string;
  banglaName?: string;
  type: 'income' | 'expense';
  parentId: string | null;
  icon: string;
  color: string;
  isArchived: boolean;
  order: number;
  transactionCount?: number;
  children?: CategoryItem[];
}

export interface Account {
  id: string;
  name: string;
  banglaName?: string;
  type: AccountType;
  provider?: MobileBankingProvider | BankProvider | string;
  accountNumber?: string;
  balance: number;
  initialBalance: number;
  currency: string;
  color: string;
  icon: string;
  isArchived: boolean;
  notes?: string;
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  banglaName?: string;
  exchangeRateToDefault: number; // 1 for BDT
  isDefault: boolean;
  isArchived: boolean;
}

export interface Transaction {
  id: string;
  date: string; // ISO date string
  amount: number;
  type: TransactionType;
  accountId: string;
  toAccountId?: string; // For transfers
  categoryId: string; // Refers to CategoryItem
  subcategoryId?: string;
  item?: string;
  paymentMethodId?: string;
  vendorId?: string;
  vendorName?: string;
  tags: string[];
  description: string;
  attachment?: string;
  location?: string;
  createdAt: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  banglaName?: string;
  icon: string;
  isArchived: boolean;
}

export interface Vendor {
  id: string;
  name: string;
  banglaName?: string;
  isArchived: boolean;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export type AppLanguage = 'en' | 'bn';
export type AppTheme = 'light' | 'dark' | 'system';

export type UserRole = 'owner' | 'user';
export type AuthSessionMode = 'authenticated' | 'guest' | 'unauthenticated';

export interface AppConfigData {
  ownerUid: string;
  appName: string;
  appVersion: string;
  maintenanceMode: boolean;
  updatedAt?: string;
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  country?: string;
  device?: string;
  browser?: string;
  preferredLanguage: AppLanguage;
  preferredCurrency: string;
  timezone?: string;
  createdAt: string;
  updatedAt: string;
  lastLogin?: string;
}

export interface UserAccountInfo {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  authProvider: 'google' | 'email';
  createdAt: string;
  lastActive: string;
  status: 'active' | 'suspended';
}

export interface OwnerAnalytics {
  totalRegisteredUsers: number;
  activeUsersToday: number;
  activeUsers7Days: number;
  activeUsers30Days: number;
  newUsersToday: number;
  googleSignIns: number;
  emailSignUps: number;
  totalTransactionsCount: number;
  totalAccountsCreated: number;
  totalCategoriesCreated: number;
  totalStorageUsedBytes: number;
  dailyActiveUsers: number;
  monthlyActiveUsers: number;
  appVersion: string;
  firebaseProjectStatus: string;
}

export interface SystemHealth {
  authStatus: 'operational' | 'degraded' | 'offline';
  firestoreStatus: 'operational' | 'degraded' | 'offline';
  storageStatus: 'operational' | 'degraded' | 'offline';
  hostingStatus: 'operational' | 'degraded' | 'offline';
  lastBackupTime: string;
  databaseSizeBytes: number;
  collectionsCount: number;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  source: string;
  message: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  ipAddress: string;
}

export interface SystemAnnouncement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'urgent';
  isActive: boolean;
  createdAt: string;
  expiresAt?: string;
}

export interface AppSettings {
  defaultCurrency: string;
  language: AppLanguage;
  theme: AppTheme;
  userRole: UserRole;
  currentUserId: string;
  userProfile: {
    name: string;
    email: string;
    avatar?: string;
  };
  isConfigured: boolean;
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
}

export interface Invitation {
  id: string; // e.g. INV-9F3B2A
  code: string; // e.g. INV-9F3B2A
  inviterUid: string;
  inviterName: string;
  inviterEmail: string;
  targetRole: UserRole;
  note?: string;
  createdAt: string;
  expiresAt?: string | null;
  maxUses: number; // -1 for unlimited
  usedCount: number;
  status: 'active' | 'revoked' | 'expired';
}

