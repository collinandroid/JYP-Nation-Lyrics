import { AlertTriangle, Loader2, Mail, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import {
  isSupabaseConfigured,
  signInWithEmailPassword,
  signInWithGoogleOAuth,
  signUpWithEmailPassword,
} from '../lib/supabase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [googleBusy, setGoogleBusy] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleGoogleRedirect = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setGoogleBusy(true);
    try {
      await signInWithGoogleOAuth();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
      setGoogleBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }
    if (mode === 'signup' && password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setEmailBusy(true);
    try {
      if (mode === 'signin') {
        await signInWithEmailPassword(cleanEmail, password);
        onSuccess?.();
        onClose();
      } else {
        const res = await signUpWithEmailPassword(cleanEmail, password, displayName);
        if (res.needsEmailConfirmation) {
          setInfoMsg('Check your email inbox to confirm your account, then sign in.');
        } else {
          onSuccess?.();
          onClose();
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setEmailBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#121216] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#FF7A00]">
              JYP-NATION ARCHIVE
            </p>
            <h2
              id="auth-modal-title"
              className="mt-1 font-display text-2xl font-extrabold uppercase tracking-tight text-white"
            >
              {mode === 'signin' ? 'Sign In to Contribute' : 'Create Contributor Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-xs text-zinc-400 leading-relaxed">
          Sign in to submit songs, propose line-distribution edits, earn XP, and appear on the live leaderboard.
        </p>

        {!isSupabaseConfigured && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#FACC15]/30 bg-[#FACC15]/10 px-3.5 py-3 text-xs text-[#FEF08A]">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#FACC15]" />
            <div>
              Supabase environment variables are not configured yet. Set{' '}
              <span className="font-mono-tabular font-semibold">VITE_SUPABASE_URL</span> and{' '}
              <span className="font-mono-tabular font-semibold">VITE_SUPABASE_ANON_KEY</span> in
              Vercel / your environment to enable sign-in and cloud lyric persistence.
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="mt-4 rounded-lg border border-[#4ADE80]/35 bg-[#4ADE80]/10 px-3.5 py-2.5 text-xs text-[#BBF7D0]">
            {infoMsg}
          </div>
        )}

        {/* Primary: Redirect-only Google OAuth (Zero Popups) */}
        <div className="mt-5">
          <button
            type="button"
            disabled={!isSupabaseConfigured || googleBusy || emailBusy}
            onClick={handleGoogleRedirect}
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {googleBusy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
            )}
            <span>{googleBusy ? 'Redirecting to Google...' : 'Continue with Google'}</span>
          </button>
          <p className="mt-1.5 text-center text-[11px] text-zinc-500">
            Uses full-page redirect — works smoothly without popup blockers.
          </p>
        </div>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Or Email &amp; Password
          </span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-3">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. StayOnceArchive"
                maxLength={60}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#FF7A00] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#FF7A00] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!isSupabaseConfigured || emailBusy || googleBusy}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF7A00] px-4 py-2.5 text-sm font-semibold text-[#0B0B0D] hover:bg-[#ff8c1a] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {emailBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            <span>{mode === 'signin' ? 'Sign In with Email' : 'Create Account'}</span>
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
          <button
            type="button"
            onClick={() => {
              setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className="text-[#38BDF8] hover:underline cursor-pointer"
          >
            {mode === 'signin' ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
          </button>
          <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#4ADE80]" />
            Supabase Auth
          </span>
        </div>
      </div>
    </div>
  );
}
