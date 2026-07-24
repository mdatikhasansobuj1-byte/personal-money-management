import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfigJson from '../../firebase-applet-config.json';
import { AppConfigData, UserProfileData, UserRole } from '../types';
import {
  getTransactions,
  saveTransactions,
  getAccounts,
  saveAccounts,
  getRawCategories,
  saveRawCategories,
  getAppSettings,
  saveAppSettings,
} from './storage';
import { addAuditLog } from './ownerService';

export const INITIAL_OWNER_EMAIL = 'mdatikhasansobuj1@gmail.com';

const app = !getApps().length ? initializeApp(firebaseConfigJson) : getApp();
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfigJson.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

// Ensure Google Provider asks for account selection
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// --- FIRESTORE ERROR HANDLING & CONNECTION TEST ---
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  try {
    const testRef = doc(db, 'app_config', 'connection_test');
    await getDoc(testRef);
  } catch (error) {
    console.warn('Firestore offline or unreachable:', error);
  }
}

// --- APP CONFIGURATION & OWNER MANAGEMENT ---
export const getAppConfig = async (): Promise<AppConfigData | null> => {
  try {
    const configRef = doc(db, 'app_config', 'settings');
    const snap = await getDoc(configRef);
    if (snap.exists()) {
      return snap.data() as AppConfigData;
    }
    return null;
  } catch (err) {
    console.error('Error fetching app config settings:', err);
    return null;
  }
};

export const updateAppConfig = async (partialConfig: Partial<AppConfigData>): Promise<void> => {
  try {
    const configRef = doc(db, 'app_config', 'settings');
    await setDoc(configRef, { ...partialConfig, updatedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.error('Error updating app config settings:', err);
    throw err;
  }
};

/**
 * Ensures app_config/settings exists and sets ownerUid on first login if empty.
 */
export const getAppConfigAndEnsureOwner = async (user?: FirebaseUser | null): Promise<AppConfigData> => {
  const configRef = doc(db, 'app_config', 'settings');
  const snap = await getDoc(configRef);

  let currentConfig: AppConfigData;

  if (!snap.exists()) {
    const isInitialUser = user?.email?.toLowerCase() === INITIAL_OWNER_EMAIL.toLowerCase();
    currentConfig = {
      ownerUid: isInitialUser && user ? user.uid : '',
      appName: 'My Wealth Hub',
      appVersion: '1.0.0',
      maintenanceMode: false,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(configRef, currentConfig);
  } else {
    currentConfig = snap.data() as AppConfigData;

    // On first login using initial Google account, automatically save UID as ownerUid if empty
    if ((!currentConfig.ownerUid || currentConfig.ownerUid.trim() === '') && user) {
      if (user.email?.toLowerCase() === INITIAL_OWNER_EMAIL.toLowerCase()) {
        currentConfig.ownerUid = user.uid;
        currentConfig.updatedAt = new Date().toISOString();
        await setDoc(configRef, { ownerUid: user.uid, updatedAt: currentConfig.updatedAt }, { merge: true });
      }
    }
  }

  return currentConfig;
};

export function detectDeviceAndBrowser() {
  if (typeof window === 'undefined' || !navigator) {
    return { browser: 'Chrome', device: 'Desktop', country: 'Global', timezone: 'Asia/Dhaka' };
  }
  const ua = navigator.userAgent;
  let browser = 'Chrome';
  if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Edg/')) browser = 'Edge';
  else if (ua.includes('OPR/') || ua.includes('Opera')) browser = 'Opera';
  else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';

  let device = 'Desktop';
  if (/Android/i.test(ua)) device = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) device = 'iPhone/iPad';
  else if (/Macintosh/i.test(ua)) device = 'Mac';
  else if (/Windows/i.test(ua)) device = 'Windows';
  else if (/Linux/i.test(ua)) device = 'Linux';

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Dhaka';
  let country = 'Bangladesh';
  if (timezone.includes('America')) country = 'United States';
  else if (timezone.includes('Europe')) country = 'Europe';
  else if (timezone.includes('Tokyo') || timezone.includes('Japan')) country = 'Japan';
  else if (timezone.includes('London')) country = 'United Kingdom';

  return { browser, device, country, timezone };
}

// --- USER PROFILE & ROLE SYNC ---
export const syncUserProfile = async (user: FirebaseUser): Promise<UserProfileData> => {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  const { browser, device, country, timezone } = detectDeviceAndBrowser();
  const isOwnerEmail = user.email?.toLowerCase() === INITIAL_OWNER_EMAIL.toLowerCase();

  // Fetch app_config/settings to compare auth.currentUser.uid with ownerUid
  const appConfig = await getAppConfigAndEnsureOwner(user);
  const isOwner = isOwnerEmail || user.uid === appConfig.ownerUid;
  const determinedRole: UserRole = isOwner ? 'owner' : 'user';

  const nowIso = new Date().toISOString();

  if (userSnap.exists()) {
    const existing = userSnap.data() as UserProfileData;
    
    // Always enforce owner role if email matches owner email
    const finalRole: UserRole = isOwnerEmail ? 'owner' : (existing.role === 'owner' && isOwner ? 'owner' : determinedRole);

    const updatedProfile: UserProfileData = {
      ...existing,
      uid: user.uid,
      displayName: user.displayName || existing.displayName || 'User',
      email: user.email || existing.email || '',
      photoURL: user.photoURL || existing.photoURL || '',
      role: finalRole,
      country: existing.country || country,
      device: device,
      browser: browser,
      timezone: existing.timezone || timezone,
      updatedAt: nowIso,
      lastLogin: nowIso,
    };

    await updateDoc(userRef, {
      displayName: updatedProfile.displayName,
      email: updatedProfile.email,
      photoURL: updatedProfile.photoURL,
      role: updatedProfile.role,
      country: updatedProfile.country,
      device: updatedProfile.device,
      browser: updatedProfile.browser,
      timezone: updatedProfile.timezone,
      updatedAt: updatedProfile.updatedAt,
      lastLogin: updatedProfile.lastLogin,
    });

    return updatedProfile;
  } else {
    // New user profile initialization
    const newProfile: UserProfileData = {
      uid: user.uid,
      displayName: user.displayName || 'User',
      email: user.email || '',
      photoURL: user.photoURL || '',
      role: determinedRole,
      country: country,
      device: device,
      browser: browser,
      preferredLanguage: 'en',
      preferredCurrency: 'BDT',
      timezone: timezone,
      createdAt: nowIso,
      updatedAt: nowIso,
      lastLogin: nowIso,
    };

    await setDoc(userRef, newProfile);
    return newProfile;
  }
};

export const getUserProfile = async (uid: string): Promise<UserProfileData | null> => {
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfileData;
    }
    return null;
  } catch (err) {
    console.error('Error fetching user profile:', err);
    return null;
  }
};

// --- AUTH ACTIONS ---
export const loginWithGoogle = async (): Promise<FirebaseUser> => {
  try {
    const res = await signInWithPopup(auth, googleProvider);
    await syncUserProfile(res.user);
    return res.user;
  } catch (error: any) {
    console.error('Google Sign in failed:', error);
    throw error;
  }
};

export const loginWithEmail = async (email: string, pass: string): Promise<FirebaseUser> => {
  const res = await signInWithEmailAndPassword(auth, email, pass);
  await syncUserProfile(res.user);
  return res.user;
};

export const registerWithEmail = async (
  email: string,
  pass: string,
  name: string
): Promise<FirebaseUser> => {
  const res = await createUserWithEmailAndPassword(auth, email, pass);
  if (res.user) {
    await updateProfile(res.user, { displayName: name });
  }
  await syncUserProfile(res.user);
  return res.user;
};

export const resetPassword = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email);
};

export const logoutUser = async (): Promise<void> => {
  await signOut(auth);
};

// --- OWNERSHIP TRANSFER ---
export const fetchAllUsersList = async (): Promise<UserProfileData[]> => {
  try {
    const usersCol = collection(db, 'users');
    const snap = await getDocs(usersCol);
    const list: UserProfileData[] = [];
    snap.forEach((docSnap) => {
      list.push(docSnap.data() as UserProfileData);
    });
    return list;
  } catch (err) {
    console.error('Error fetching all users for ownership transfer:', err);
    return [];
  }
};

export const transferOwnership = async (
  currentOwnerUid: string,
  targetUserUid: string
): Promise<boolean> => {
  try {
    const configRef = doc(db, 'app_config', 'settings');
    const currentRef = doc(db, 'users', currentOwnerUid);
    const targetRef = doc(db, 'users', targetUserUid);

    // Update app_config settings ownerUid
    await setDoc(configRef, { ownerUid: targetUserUid, updatedAt: new Date().toISOString() }, { merge: true });

    // Update user role documents
    await updateDoc(currentRef, { role: 'user', updatedAt: new Date().toISOString() });
    await updateDoc(targetRef, { role: 'owner', updatedAt: new Date().toISOString() });

    addAuditLog('TRANSFER_OWNERSHIP', `Owner role transferred from ${currentOwnerUid} to ${targetUserUid}`);
    return true;
  } catch (err) {
    console.error('Error transferring ownership:', err);
    throw err;
  }
};

// --- CLOUD FIRESTORE DATA SYNC & LOCAL GUEST MIGRATION ---
export const syncCloudDataToLocal = async (uid: string) => {
  try {
    // Sync Accounts
    const accsCol = collection(db, 'accounts');
    const accsQ = query(accsCol, where('userId', '==', uid));
    const accsSnap = await getDocs(accsQ);
    if (!accsSnap.empty) {
      const accsList = accsSnap.docs.map((d) => d.data());
      saveAccounts(accsList as any);
    }

    // Sync Categories
    const catsCol = collection(db, 'categories');
    const catsQ = query(catsCol, where('userId', '==', uid));
    const catsSnap = await getDocs(catsQ);
    if (!catsSnap.empty) {
      const catsList = catsSnap.docs.map((d) => d.data());
      saveRawCategories(catsList as any);
    }

    // Sync Transactions
    const txCol = collection(db, 'transactions');
    const txQ = query(txCol, where('userId', '==', uid));
    const txSnap = await getDocs(txQ);
    if (!txSnap.empty) {
      const txList = txSnap.docs.map((d) => d.data());
      saveTransactions(txList as any);
    }
  } catch (err) {
    console.error('Error syncing cloud data to local:', err);
  }
};

export const migrateLocalGuestDataToCloud = async (uid: string) => {
  try {
    const localAccounts = getAccounts();
    const localCategories = getRawCategories();
    const localTransactions = getTransactions();

    // Push Accounts with userId
    for (const acc of localAccounts) {
      const ref = doc(db, 'accounts', `${uid}_${acc.id}`);
      await setDoc(ref, { ...acc, userId: uid }, { merge: true });
    }

    // Push Categories with userId
    for (const cat of localCategories) {
      const ref = doc(db, 'categories', `${uid}_${cat.id}`);
      await setDoc(ref, { ...cat, userId: uid }, { merge: true });
    }

    // Push Transactions with userId
    for (const tx of localTransactions) {
      const ref = doc(db, 'transactions', `${uid}_${tx.id}`);
      await setDoc(ref, { ...tx, userId: uid }, { merge: true });
    }

    addAuditLog('MIGRATE_GUEST_DATA', `Guest local data migrated to cloud UID: ${uid}`);
    return true;
  } catch (err) {
    console.error('Migration error:', err);
    throw err;
  }
};
