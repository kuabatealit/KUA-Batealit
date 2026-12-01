import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, BOOTSTRAP_ADMIN_EMAIL, db, googleProvider } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';
import { buildIllustrativeSchedules } from '../lib/demo-seed';
import { DESA_BATEALIT, getDefaultDesaProfile } from '../data/wilayah';
import type { DesaProfile, JadwalPublik, UserProfile } from '../types/kua';
import { toTitleCase } from '../utils/formatters';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  isVerified: boolean;
  jadwalList: JadwalPublik[];
  isUsingIllustrativeJadwal: boolean;
  jadwalLoading: boolean;
  desaProfiles: Record<string, DesaProfile>;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (nama: string, email: string, password: string) => Promise<{ needsVerification: boolean }>;
  resendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
  refreshAuthUser: () => Promise<void>;
  updateOwnDesaProfile: (updates: {
    nama?: string;
    namaDesa?: string;
    namaPetinggi?: string;
    alamatKantorDesa?: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [liveJadwal, setLiveJadwal] = useState<JadwalPublik[]>([]);
  const [jadwalLoading, setJadwalLoading] = useState(true);

  const [desaProfiles, setDesaProfiles] = useState<Record<string, DesaProfile>>(() => {
    const initial: Record<string, DesaProfile> = {};
    for (const d of DESA_BATEALIT) {
      initial[d.desaId] = getDefaultDesaProfile(d.desaId);
    }
    return initial;
  });

  // Subscribe to public wedding schedules (real-time, publicly readable, zero PII)
  useEffect(() => {
    const path = 'jadwal_publik';
    const q = query(collection(db, path), orderBy('tanggalAkad', 'asc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: JadwalPublik[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<JadwalPublik, 'id'>),
        }));
        setLiveJadwal(items);
        setJadwalLoading(false);
      },
      (error) => {
        setJadwalLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // Graceful fallback if offline or rules initializing
        }
      },
    );
    return unsubscribe;
  }, []);

  // Subscribe to official 11-village profiles (public non-PII Kop Surat & Petinggi)
  useEffect(() => {
    const path = 'desa_profiles';
    const unsubscribe = onSnapshot(
      collection(db, path),
      (snapshot) => {
        if (snapshot.empty) return;
        setDesaProfiles((prev) => {
          const next = { ...prev };
          for (const d of snapshot.docs) {
            const data = d.data() as DesaProfile;
            next[d.id] = { ...getDefaultDesaProfile(d.id), ...data, desaId: d.id };
          }
          return next;
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // Fallback to local default village directory
        }
      },
    );
    return unsubscribe;
  }, []);

  // Subscribe to Firebase Auth & users/{uid} profile
  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setFirebaseUser(user);

      if (!user) {
        setProfile(null);
        setAuthLoading(false);
        return;
      }

      const isBootstrapAdmin =
        user.emailVerified &&
        user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

      const userPath = `users/${user.uid}`;
      const userRef = doc(db, 'users', user.uid);

      unsubscribeProfile = onSnapshot(
        userRef,
        async (snap) => {
          if (snap.exists()) {
            const data = snap.data() as Omit<UserProfile, 'uid'>;
            setProfile({
              uid: user.uid,
              ...data,
              role: isBootstrapAdmin ? 'admin_kua' : data.role,
            });
            setAuthLoading(false);
          } else if (user.emailVerified && user.email) {
            // Auto-provision verified user profile document
            const newProfilePayload = {
              email: user.email,
              nama: toTitleCase(user.displayName || user.email.split('@')[0] || 'Pengguna'),
              role: isBootstrapAdmin ? 'admin_kua' : 'umum',
              desaId: '',
              namaDesa: '',
              namaPetinggi: '',
              alamatKantorDesa: '',
              aktif: true,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };
            try {
              await setDoc(userRef, newProfilePayload);
            } catch (err) {
              try {
                handleFirestoreError(err, OperationType.CREATE, userPath);
              } catch {
                // Keep minimal in-memory fallback if write denied
              }
              setProfile({
                uid: user.uid,
                email: user.email,
                nama: newProfilePayload.nama,
                role: isBootstrapAdmin ? 'admin_kua' : 'umum',
                aktif: true,
              });
              setAuthLoading(false);
            }
          } else {
            // Unverified Email/Password user — read-only temporary profile until email verified
            setProfile({
              uid: user.uid,
              email: user.email || '',
              nama: toTitleCase(user.displayName || user.email?.split('@')[0] || 'Pengguna'),
              role: 'umum',
              aktif: true,
            });
            setAuthLoading(false);
          }
        },
        (err) => {
          setAuthLoading(false);
          try {
            handleFirestoreError(err, OperationType.GET, userPath);
          } catch {
            // Avoid unhandled crash on initial login transition
          }
        },
      );
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const illustrativeSchedules = useMemo(() => buildIllustrativeSchedules(), []);
  const isUsingIllustrativeJadwal = !jadwalLoading && liveJadwal.length === 0;
  const jadwalList = isUsingIllustrativeJadwal ? illustrativeSchedules : liveJadwal;

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const registerWithEmail = async (nama: string, email: string, password: string) => {
    const cleanName = toTitleCase(nama.trim());
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: cleanName });
    if (!cred.user.emailVerified) {
      await sendEmailVerification(cred.user);
      return { needsVerification: true };
    }
    return { needsVerification: false };
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const refreshAuthUser = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setFirebaseUser({ ...auth.currentUser });
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateOwnDesaProfile = async (updates: {
    nama?: string;
    namaDesa?: string;
    namaPetinggi?: string;
    alamatKantorDesa?: string;
  }) => {
    if (!firebaseUser) return;
    const path = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const value: AuthContextValue = {
    firebaseUser,
    profile,
    authLoading,
    isVerified: Boolean(firebaseUser?.emailVerified),
    jadwalList,
    isUsingIllustrativeJadwal,
    jadwalLoading,
    desaProfiles,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    resendVerificationEmail,
    logout,
    refreshAuthUser,
    updateOwnDesaProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}
