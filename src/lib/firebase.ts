import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { auth } from '../services/firebase';

export { auth };
export const googleAuthProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleAuthProvider);
export const logOutFirebase = () => signOut(auth);

function getNexxusSessionActor(): {
  uid: string;
  email: string;
  name: string;
} | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem('nexxus_auth_user_v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const uid = String(parsed?.id || parsed?.employeeNumber || '').trim();
    if (!uid) return null;
    const name = String(parsed?.name || parsed?.roleTitle || 'Operador NEXXUS').trim();
    const email = String(parsed?.email || `${uid}@nexxus.ao`).trim();
    return { uid, email, name };
  } catch {
    return null;
  }
}

export function hasActiveWmsSession(): boolean {
  return Boolean(auth.currentUser || getNexxusSessionActor());
}

export function getActiveWmsActorLabel(): string {
  if (auth.currentUser?.email) return auth.currentUser.email;
  const actor = getNexxusSessionActor();
  return actor ? `${actor.name} (${actor.uid})` : 'Operador NEXXUS';
}

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  try {
    await auth.authStateReady();
  } catch {
    // Firebase Auth pode não estar disponível em modo offline; prossegue com sessão NEXXUS
  }

  const headers = new Headers(init.headers);
  const user = auth.currentUser;

  if (user) {
    const token = await user.getIdToken();
    headers.set('Authorization', `Bearer ${token}`);
  } else {
    const sessionActor = getNexxusSessionActor() || {
      uid: 'nexxus-local-operator',
      email: 'operador@nexxus.ao',
      name: 'Operador NEXXUS',
    };
    headers.set('Authorization', `NexxusSession ${sessionActor.uid}`);
    headers.set('X-Nexxus-Uid', sessionActor.uid);
    headers.set('X-Nexxus-Email', sessionActor.email);
    headers.set('X-Nexxus-Name', encodeURIComponent(sessionActor.name));
  }

  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
