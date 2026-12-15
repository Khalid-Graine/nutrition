import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  addDoc, collection, deleteDoc, doc, getDoc, onSnapshot, query,
  serverTimestamp, setDoc, updateDoc, where,
} from 'firebase/firestore';
import { auth, db } from './firebase.js';
import { DEFAULT_TARGETS } from './nutrients.js';

export const MEALS = [
  { key: 'breakfast', name: 'Breakfast' },
  { key: 'lunch', name: 'Lunch' },
  { key: 'dinner', name: 'Dinner' },
  { key: 'snacks', name: 'Snacks' },
  { key: 'other', name: 'Other' },
];

// --- who is signed in -------------------------------------------------

const AuthContext = createContext({ user: undefined });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = still checking
  useEffect(() => onAuthStateChanged(auth, (u) => setUser(u)), []);
  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

// --- Firestore paths --------------------------------------------------
// nutrition_users/{uid}                -> { targets }
// nutrition_users/{uid}/entries/{id}   -> one food eaten on one day

const userDoc = (uid) => doc(db, 'nutrition_users', uid);
const entriesCol = (uid) => collection(db, 'nutrition_users', uid, 'entries');

export function useTargets() {
  const { user } = useAuth();
  const [targets, setTargets] = useState(DEFAULT_TARGETS);
  useEffect(() => {
    if (!user) return;
    return onSnapshot(userDoc(user.uid), (snap) => {
      setTargets({ ...DEFAULT_TARGETS, ...(snap.data()?.targets || {}) });
    });
  }, [user]);
  return targets;
}

export function saveTargets(uid, targets) {
  return setDoc(userDoc(uid), { targets }, { merge: true });
}

export function useEntries(date) {
  const { user } = useAuth();
  const [entries, setEntries] = useState(null);
  useEffect(() => {
    if (!user) return;
    setEntries(null);
    const q = query(entriesCol(user.uid), where('date', '==', date));
    return onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (a.createdAt?.seconds ?? Infinity) - (b.createdAt?.seconds ?? Infinity));
      setEntries(list);
    });
  }, [user, date]);
  return entries;
}

export async function getEntry(uid, id) {
  const snap = await getDoc(doc(entriesCol(uid), id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// Writes go to the local cache right away and sync when online,
// so we don't wait for the server before going back to the diary.
export function addEntry(uid, entry) {
  addDoc(entriesCol(uid), { ...entry, createdAt: serverTimestamp() }).catch(console.error);
}

export function updateEntry(uid, id, changes) {
  updateDoc(doc(entriesCol(uid), id), changes).catch(console.error);
}

export function deleteEntry(uid, id) {
  deleteDoc(doc(entriesCol(uid), id)).catch(console.error);
}
