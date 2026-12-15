import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase.js';

export default function SignIn() {
  const [error, setError] = useState('');
  async function go() {
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      if (e.code !== 'auth/popup-closed-by-user') setError(e.message);
    }
  }
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-8 text-center">
      <img src="/icon.svg" alt="" className="w-20 h-20" />
      <h1 className="text-3xl font-bold">Nutrition</h1>
      <p className="text-white/70">Track what you eat. Free, no ads.</p>
      <button onClick={go} className="bg-white text-black font-semibold rounded-full px-8 h-14 w-full max-w-xs">
        Sign in with Google
      </button>
      {error && <p className="text-red-400 text-sm">{error}</p>}
    </div>
  );
}
