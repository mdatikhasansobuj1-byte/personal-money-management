import { doc, setDoc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from './firebase';
import { addAuditLog } from './ownerService';
import { Invitation, UserRole } from '../types';

const LOCAL_INVITES_KEY = 'wealthhub_local_invitations_v1';

export function generateShortCode(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `INV-${rand}`;
}

export function getBaseAppUrl(): string {
  if (typeof window !== 'undefined') {
    let origin = window.location.origin;
    let pathname = window.location.pathname;

    // Sanitize when running inside AI Studio preview iframe/wrapper
    if (origin.includes('aistudio.google.com') || window.location.href.includes('aistudio.google.com')) {
      if (window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0) {
        for (let i = 0; i < window.location.ancestorOrigins.length; i++) {
          const anc = window.location.ancestorOrigins[i];
          if (!anc.includes('aistudio.google.com') && !anc.includes('google.com')) {
            origin = anc;
            break;
          }
        }
      }

      if (origin.includes('aistudio.google.com')) {
        const host = window.location.host;
        if (host && !host.includes('google.com')) {
          origin = `${window.location.protocol}//${host}`;
        }
      }
    }

    // Strip Google internal studio paths
    if (pathname.startsWith('/a/') || pathname.startsWith('/app/')) {
      pathname = '/';
    }

    return `${origin}${pathname}`;
  }
  return 'https://wealthhub.app/';
}

export function buildShortInviteUrl(code: string, customDomain?: string): string {
  const baseUrl = customDomain && customDomain.trim().length > 0 ? customDomain.trim() : getBaseAppUrl();
  const cleanBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  return `${cleanBase}?invite=${code}`;
}

// Local Storage Helpers
function getLocalInvitations(): Invitation[] {
  try {
    const raw = localStorage.getItem(LOCAL_INVITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveLocalInvitations(invites: Invitation[]) {
  try {
    localStorage.setItem(LOCAL_INVITES_KEY, JSON.stringify(invites));
  } catch (e) {
    console.error('Failed to save local invitations:', e);
  }
}

export async function createInvitation(params: {
  inviterUid: string;
  inviterName: string;
  inviterEmail: string;
  targetRole: UserRole;
  note?: string;
  expiryDays?: number; // 1, 7, 30, or -1 for never
  maxUses?: number; // 1, 5, 10, or -1 for unlimited
}): Promise<Invitation> {
  const code = generateShortCode();
  const now = new Date();
  let expiresAt: string | null = null;

  if (params.expiryDays && params.expiryDays > 0) {
    const expDate = new Date(now.getTime() + params.expiryDays * 24 * 60 * 60 * 1000);
    expiresAt = expDate.toISOString();
  }

  const invitation: Invitation = {
    id: code,
    code,
    inviterUid: params.inviterUid || 'guest_owner',
    inviterName: params.inviterName || 'System Admin',
    inviterEmail: params.inviterEmail || 'admin@wealthhub.app',
    targetRole: params.targetRole || 'user',
    note: params.note || '',
    createdAt: now.toISOString(),
    expiresAt,
    maxUses: params.maxUses ?? 1,
    usedCount: 0,
    status: 'active',
  };

  // 1. Store in Firestore if online
  try {
    const invRef = doc(db, 'invitations', code);
    await setDoc(invRef, invitation);
    addAuditLog('CREATE_INVITATION', `Short invitation link ${code} created for role ${invitation.targetRole}`);
  } catch (err) {
    console.warn('Firestore offline, saving invitation locally:', err);
  }

  // 2. Always store in local storage backup
  const locals = getLocalInvitations();
  locals.unshift(invitation);
  saveLocalInvitations(locals);

  return invitation;
}

export async function getInvitationByCode(code: string): Promise<Invitation | null> {
  if (!code) return null;
  const cleanCode = code.trim().toUpperCase();

  // 1. Try Firestore
  try {
    const invRef = doc(db, 'invitations', cleanCode);
    const snap = await getDoc(invRef);
    if (snap.exists()) {
      const inv = snap.data() as Invitation;
      return checkAndValidateInviteStatus(inv);
    }
  } catch (err) {
    console.warn('Firestore fetch invite failed, checking local storage:', err);
  }

  // 2. Fallback to LocalStorage
  const locals = getLocalInvitations();
  const found = locals.find((i) => i.code === cleanCode || i.id === cleanCode);
  if (found) {
    return checkAndValidateInviteStatus(found);
  }

  return null;
}

function checkAndValidateInviteStatus(invite: Invitation): Invitation {
  // Check Expiration
  if (invite.status === 'active' && invite.expiresAt) {
    if (new Date(invite.expiresAt).getTime() < Date.now()) {
      invite.status = 'expired';
    }
  }
  // Check Usage Count
  if (invite.status === 'active' && invite.maxUses > 0 && invite.usedCount >= invite.maxUses) {
    invite.status = 'expired';
  }
  return invite;
}

export async function redeemInvitation(code: string, userUid: string): Promise<Invitation | null> {
  const invite = await getInvitationByCode(code);
  if (!invite || invite.status !== 'active') return null;

  const newUsedCount = invite.usedCount + 1;
  const newStatus = (invite.maxUses > 0 && newUsedCount >= invite.maxUses) ? 'expired' : 'active';

  const updatedInvite: Invitation = {
    ...invite,
    usedCount: newUsedCount,
    status: newStatus,
  };

  // Update Firestore
  try {
    const invRef = doc(db, 'invitations', invite.code);
    await updateDoc(invRef, {
      usedCount: newUsedCount,
      status: newStatus,
      lastUsedBy: userUid,
      lastUsedAt: new Date().toISOString(),
    });
    addAuditLog('REDEEM_INVITATION', `Invitation link ${invite.code} redeemed by user ${userUid}`);
  } catch (err) {
    console.warn('Firestore update invite failed:', err);
  }

  // Update Local Storage
  const locals = getLocalInvitations();
  const idx = locals.findIndex((i) => i.code === invite.code);
  if (idx !== -1) {
    locals[idx].usedCount = newUsedCount;
    locals[idx].status = newStatus;
    saveLocalInvitations(locals);
  }

  return updatedInvite;
}

export async function revokeInvitation(code: string): Promise<boolean> {
  try {
    const invRef = doc(db, 'invitations', code);
    await updateDoc(invRef, { status: 'revoked' });
  } catch (err) {
    console.warn('Firestore revoke invite failed:', err);
  }

  const locals = getLocalInvitations();
  const idx = locals.findIndex((i) => i.code === code);
  if (idx !== -1) {
    locals[idx].status = 'revoked';
    saveLocalInvitations(locals);
  }

  return true;
}

export async function getUserInvitations(inviterUid?: string): Promise<Invitation[]> {
  const allInvitations: Invitation[] = [];

  try {
    const invCol = collection(db, 'invitations');
    let q = query(invCol);
    if (inviterUid) {
      q = query(invCol, where('inviterUid', '==', inviterUid));
    }
    const snap = await getDocs(q);
    snap.forEach((d) => {
      allInvitations.push(checkAndValidateInviteStatus(d.data() as Invitation));
    });
  } catch (err) {
    console.warn('Firestore get user invitations error:', err);
  }

  // Merge with Local Storage
  const locals = getLocalInvitations();
  for (const loc of locals) {
    if (!allInvitations.some((a) => a.code === loc.code)) {
      if (!inviterUid || loc.inviterUid === inviterUid) {
        allInvitations.push(checkAndValidateInviteStatus(loc));
      }
    }
  }

  return allInvitations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
