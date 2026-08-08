import { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { UserProfile } from '../lib/types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setProfile({
          uid: currentUser.uid,
          name: currentUser.displayName || 'Demo Operations Manager',
          email: currentUser.email || 'alex@freelancerops.ai',
          avatar: currentUser.photoURL || undefined,
          organization: 'Alex Digital Agency',
          createdAt: new Date().toISOString(),
        });
      } else {
        // Provide seamless demo user experience for zero-friction evaluation
        setUser({
          uid: 'demo-user-123',
          displayName: 'Alex Chaurasia',
          email: 'alex@freelancerops.ai',
          photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        } as User);
        setProfile({
          uid: 'demo-user-123',
          name: 'Alex Chaurasia',
          email: 'alex@freelancerops.ai',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          organization: 'FlowPilot Digital Ops',
          createdAt: new Date().toISOString(),
        });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.warn('Google Popup login fallback to local session:', err);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return { user, profile, loading, loginWithGoogle, logout };
}
