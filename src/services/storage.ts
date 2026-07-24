import {
  CategoryItem,
  Account,
  Currency,
  Transaction,
  PaymentMethod,
  Vendor,
  Tag,
  AppSettings,
} from '../types';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_ACCOUNTS,
  DEFAULT_CURRENCIES,
  DEFAULT_TRANSACTIONS,
  DEFAULT_PAYMENT_METHODS,
  DEFAULT_VENDORS,
  DEFAULT_TAGS,
  DEFAULT_SETTINGS,
} from '../data/defaultData';

const KEYS = {
  CATEGORIES: 'mwh_categories_v2',
  ACCOUNTS: 'mwh_accounts_v2',
  CURRENCIES: 'mwh_currencies_v2',
  TRANSACTIONS: 'mwh_transactions_v2',
  PAYMENT_METHODS: 'mwh_payment_methods_v2',
  VENDORS: 'mwh_vendors_v2',
  TAGS: 'mwh_tags_v2',
  SETTINGS: 'mwh_settings_v2',
};

// Event emitter for local state sync across tabs and components
type StorageListener = () => void;
const listeners: Set<StorageListener> = new Set();

export const subscribeToStorage = (listener: StorageListener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const notifyListeners = () => {
  listeners.forEach((listener) => listener());
};

// Seed default data if missing or empty
export const initializeMasterData = (): void => {
  if (!localStorage.getItem(KEYS.CATEGORIES)) {
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
  }
  if (!localStorage.getItem(KEYS.ACCOUNTS)) {
    localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(DEFAULT_ACCOUNTS));
  }
  if (!localStorage.getItem(KEYS.CURRENCIES)) {
    localStorage.setItem(KEYS.CURRENCIES, JSON.stringify(DEFAULT_CURRENCIES));
  }
  if (!localStorage.getItem(KEYS.TRANSACTIONS)) {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(DEFAULT_TRANSACTIONS));
  }
  if (!localStorage.getItem(KEYS.PAYMENT_METHODS)) {
    localStorage.setItem(KEYS.PAYMENT_METHODS, JSON.stringify(DEFAULT_PAYMENT_METHODS));
  }
  if (!localStorage.getItem(KEYS.VENDORS)) {
    localStorage.setItem(KEYS.VENDORS, JSON.stringify(DEFAULT_VENDORS));
  }
  if (!localStorage.getItem(KEYS.TAGS)) {
    localStorage.setItem(KEYS.TAGS, JSON.stringify(DEFAULT_TAGS));
  }
  if (!localStorage.getItem(KEYS.SETTINGS)) {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
  }
};

export const resetMasterDataToDefault = (): void => {
  localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
  localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(DEFAULT_ACCOUNTS));
  localStorage.setItem(KEYS.CURRENCIES, JSON.stringify(DEFAULT_CURRENCIES));
  localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(DEFAULT_TRANSACTIONS));
  localStorage.setItem(KEYS.PAYMENT_METHODS, JSON.stringify(DEFAULT_PAYMENT_METHODS));
  localStorage.setItem(KEYS.VENDORS, JSON.stringify(DEFAULT_VENDORS));
  localStorage.setItem(KEYS.TAGS, JSON.stringify(DEFAULT_TAGS));
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
  notifyListeners();
};

// --- CATEGORIES TREE LOGIC ---
export const getRawCategories = (): CategoryItem[] => {
  initializeMasterData();
  const raw = localStorage.getItem(KEYS.CATEGORIES);
  return raw ? JSON.parse(raw) : DEFAULT_CATEGORIES;
};

export const saveRawCategories = (categories: CategoryItem[]): void => {
  localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
  notifyListeners();
};

/**
 * Builds a hierarchical tree from flat categories list.
 */
export const buildCategoryTree = (
  type?: 'income' | 'expense',
  includeArchived: boolean = false
): CategoryItem[] => {
  const allCategories = getRawCategories();
  const transactions = getTransactions();

  // Calculate transaction count per category (including direct and descendant)
  const countMap: Record<string, number> = {};
  transactions.forEach((tx) => {
    if (tx.categoryId) {
      countMap[tx.categoryId] = (countMap[tx.categoryId] || 0) + 1;
    }
    if (tx.subcategoryId) {
      countMap[tx.subcategoryId] = (countMap[tx.subcategoryId] || 0) + 1;
    }
  });

  const filtered = allCategories.filter((cat) => {
    if (!includeArchived && cat.isArchived) return false;
    if (type && cat.type !== type) return false;
    return true;
  });

  // Map each category to an object with empty children
  const map: Record<string, CategoryItem & { children: CategoryItem[] }> = {};
  filtered.forEach((cat) => {
    map[cat.id] = {
      ...cat,
      transactionCount: countMap[cat.id] || 0,
      children: [],
    };
  });

  const roots: CategoryItem[] = [];

  filtered.forEach((cat) => {
    const item = map[cat.id];
    if (cat.parentId && map[cat.parentId]) {
      map[cat.parentId].children.push(item);
    } else {
      roots.push(item);
    }
  });

  // Sort by order
  const sortNodes = (nodes: CategoryItem[]) => {
    nodes.sort((a, b) => a.order - b.order);
    nodes.forEach((node) => {
      if (node.children && node.children.length > 0) {
        sortNodes(node.children);
      }
    });
  };

  sortNodes(roots);
  return roots;
};

export const addCategory = (category: Omit<CategoryItem, 'id' | 'order' | 'isArchived'>): CategoryItem => {
  const categories = getRawCategories();
  const siblings = categories.filter((c) => c.parentId === category.parentId && c.type === category.type);
  const newCat: CategoryItem = {
    ...category,
    id: `cat-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    isArchived: false,
    order: siblings.length + 1,
  };
  categories.push(newCat);
  saveRawCategories(categories);
  return newCat;
};

export const updateCategory = (id: string, updates: Partial<CategoryItem>): void => {
  const categories = getRawCategories();
  const index = categories.findIndex((c) => c.id === id);
  if (index !== -1) {
    categories[index] = { ...categories[index], ...updates };
    saveRawCategories(categories);
  }
};

export const archiveCategory = (id: string, isArchived: boolean = true): void => {
  updateCategory(id, { isArchived });
};

export const deleteCategory = (id: string): void => {
  let categories = getRawCategories();
  // Find all descendant category IDs recursively
  const getDescendantIds = (parentId: string): string[] => {
    const children = categories.filter((c) => c.parentId === parentId);
    let ids: string[] = [];
    children.forEach((c) => {
      ids.push(c.id);
      ids = ids.concat(getDescendantIds(c.id));
    });
    return ids;
  };

  const toRemove = [id, ...getDescendantIds(id)];
  categories = categories.filter((c) => !toRemove.includes(c.id));
  saveRawCategories(categories);
};

export const moveCategoryParent = (id: string, newParentId: string | null): void => {
  const categories = getRawCategories();
  // Prevent moving a node into itself or its own descendants
  if (newParentId) {
    let curr: string | null = newParentId;
    while (curr) {
      if (curr === id) return; // invalid cycle
      const parentNode = categories.find((c) => c.id === curr);
      curr = parentNode ? parentNode.parentId : null;
    }
  }

  const cat = categories.find((c) => c.id === id);
  if (cat) {
    cat.parentId = newParentId;
    saveRawCategories(categories);
  }
};

export const reorderCategories = (orderedIds: string[], parentId: string | null): void => {
  const categories = getRawCategories();
  orderedIds.forEach((id, idx) => {
    const item = categories.find((c) => c.id === id);
    if (item) {
      item.order = idx + 1;
      item.parentId = parentId;
    }
  });
  saveRawCategories(categories);
};

// --- ACCOUNTS LOGIC ---
export const getAccounts = (): Account[] => {
  initializeMasterData();
  const raw = localStorage.getItem(KEYS.ACCOUNTS);
  return raw ? JSON.parse(raw) : DEFAULT_ACCOUNTS;
};

export const saveAccounts = (accounts: Account[]): void => {
  localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(accounts));
  notifyListeners();
};

export const addAccount = (account: Omit<Account, 'id' | 'isArchived'>): Account => {
  const accounts = getAccounts();
  const newAcc: Account = {
    ...account,
    id: `acc-${Date.now()}`,
    isArchived: false,
  };
  accounts.push(newAcc);
  saveAccounts(accounts);
  return newAcc;
};

export const updateAccount = (id: string, updates: Partial<Account>): void => {
  const accounts = getAccounts();
  const idx = accounts.findIndex((a) => a.id === id);
  if (idx !== -1) {
    accounts[idx] = { ...accounts[idx], ...updates };
    saveAccounts(accounts);
  }
};

export const archiveAccount = (id: string, isArchived: boolean = true): void => {
  updateAccount(id, { isArchived });
};

// --- CURRENCIES LOGIC ---
export const getCurrencies = (): Currency[] => {
  initializeMasterData();
  const raw = localStorage.getItem(KEYS.CURRENCIES);
  return raw ? JSON.parse(raw) : DEFAULT_CURRENCIES;
};

export const saveCurrencies = (currencies: Currency[]): void => {
  localStorage.setItem(KEYS.CURRENCIES, JSON.stringify(currencies));
  notifyListeners();
};

// --- TRANSACTIONS LOGIC ---
export const getTransactions = (): Transaction[] => {
  initializeMasterData();
  const raw = localStorage.getItem(KEYS.TRANSACTIONS);
  return raw ? JSON.parse(raw) : DEFAULT_TRANSACTIONS;
};

export const saveTransactions = (transactions: Transaction[]): void => {
  localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
  notifyListeners();
};

export const addTransaction = (tx: Omit<Transaction, 'id' | 'createdAt'>): Transaction => {
  const transactions = getTransactions();
  const newTx: Transaction = {
    ...tx,
    id: `tx-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  transactions.unshift(newTx);
  saveTransactions(transactions);

  // Automatically update account balance
  const accounts = getAccounts();
  const accIndex = accounts.findIndex((a) => a.id === tx.accountId);
  if (accIndex !== -1) {
    if (tx.type === 'income') {
      accounts[accIndex].balance += tx.amount;
    } else if (tx.type === 'expense') {
      accounts[accIndex].balance -= tx.amount;
    } else if (tx.type === 'transfer' && tx.toAccountId) {
      accounts[accIndex].balance -= tx.amount;
      const toAccIdx = accounts.findIndex((a) => a.id === tx.toAccountId);
      if (toAccIdx !== -1) {
        accounts[toAccIdx].balance += tx.amount;
      }
    }
    saveAccounts(accounts);
  }

  return newTx;
};

export const deleteTransaction = (id: string): void => {
  const transactions = getTransactions();
  const tx = transactions.find((t) => t.id === id);
  if (tx) {
    // Reverse account balance adjustment
    const accounts = getAccounts();
    const accIdx = accounts.findIndex((a) => a.id === tx.accountId);
    if (accIdx !== -1) {
      if (tx.type === 'income') {
        accounts[accIdx].balance -= tx.amount;
      } else if (tx.type === 'expense') {
        accounts[accIdx].balance += tx.amount;
      } else if (tx.type === 'transfer' && tx.toAccountId) {
        accounts[accIdx].balance += tx.amount;
        const toAccIdx = accounts.findIndex((a) => a.id === tx.toAccountId);
        if (toAccIdx !== -1) {
          accounts[toAccIdx].balance -= tx.amount;
        }
      }
      saveAccounts(accounts);
    }
  }

  const updated = transactions.filter((t) => t.id !== id);
  saveTransactions(updated);
};

// --- SETTINGS LOGIC ---
export const getAppSettings = (): AppSettings => {
  initializeMasterData();
  const raw = localStorage.getItem(KEYS.SETTINGS);
  return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
};

export const saveAppSettings = (settings: AppSettings): void => {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  notifyListeners();
};

// --- OTHER MASTER DATA ---
export const getPaymentMethods = (): PaymentMethod[] => {
  initializeMasterData();
  const raw = localStorage.getItem(KEYS.PAYMENT_METHODS);
  return raw ? JSON.parse(raw) : DEFAULT_PAYMENT_METHODS;
};

export const getVendors = (): Vendor[] => {
  initializeMasterData();
  const raw = localStorage.getItem(KEYS.VENDORS);
  return raw ? JSON.parse(raw) : DEFAULT_VENDORS;
};

export const getTags = (): Tag[] => {
  initializeMasterData();
  const raw = localStorage.getItem(KEYS.TAGS);
  return raw ? JSON.parse(raw) : DEFAULT_TAGS;
};
