import { LogOut, Menu, Moon, Shield, Sun, User as UserIcon, X } from 'lucide-react';
import { useState } from 'react';
import { getLevelInfo } from '../lib/constants';
import type { AppView, UserProfile } from '../types';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  userProfile: UserProfile | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  pendingCount: number;
  siteName?: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function Header({
  activeView,
  onNavigate,
  userProfile,
  authLoading,
  onSignIn,
  onSignOut,
  pendingCount,
  siteName = 'JYP-NATION ARCHIVE',
  theme,
  onToggleTheme,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStaff = userProfile?.role === 'admin' || userProfile?.role === 'moderator';
  const levelInfo = userProfile ? getLevelInfo(userProfile.xp) : null;

  const navItems: { id: AppView; label: string }[] = [
    { id: 'home', label: 'Discography' },
    { id: 'submit', label: 'Submit' },
    { id: 'queue', label: isStaff && pendingCount > 0 ? `Queue (${pendingCount})` : 'Queue' },
    { id: 'leaderboard', label: 'Leaderboard' },
  ];

  if (isStaff) {
    navItems.push({
      id: 'admin',
      label: userProfile?.role === 'admin' ? 'Admin' : 'Mod Panel',
    });
  }

  const handleNav = (id: AppView) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0D]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          onClick={() => handleNav('home')}
          className="font-display text-2xl font-extrabold tracking-tight text-white uppercase whitespace-nowrap shrink-0 cursor-pointer hover:text-[#FF7A00] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] rounded"
        >
          {siteName}
        </button>

        {/* Zone 2: 4-5 Concise Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const isActive =
              activeView === item.id || (activeView === 'song' && item.id === 'home');
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 cursor-pointer transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] rounded-t ${
                  isActive
                    ? 'border-[#FF7A00] text-white'
                    : 'border-transparent text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle + Primary Action / Auth Control */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to soft light mode' : 'Switch to soft dark mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#FACC15]" />
            ) : (
              <Moon className="h-4 w-4 text-zinc-300" />
            )}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          {authLoading ? (
            <div className="h-9 w-24 rounded-md bg-white/5 animate-pulse" />
          ) : userProfile ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2.5 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
              >
                {userProfile.photoURL ? (
                  <img
                    src={userProfile.photoURL}
                    alt={userProfile.displayName}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <UserIcon className="h-4 w-4 text-zinc-300" />
                )}
                <span className="max-w-[120px] truncate font-medium">
                  {userProfile.displayName}
                </span>
                <span className="font-mono-tabular text-xs text-zinc-400">
                  Lv.{levelInfo?.level ?? 0}
                </span>
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-2 z-50 w-64 rounded-lg border border-white/15 bg-[#141418] p-4 shadow-2xl">
                    <div className="pb-3 border-b border-white/10">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-white truncate">
                          {userProfile.displayName}
                        </p>
                        <span className="text-xs font-medium uppercase tracking-wider text-[#FACC15]">
                          {userProfile.role}
                        </span>
                      </div>
                      <p className="mt-1 font-mono-tabular text-xs text-zinc-400">
                        Lv.{levelInfo?.level ?? 0} · {levelInfo?.tier} · {(userProfile.xp || 0).toLocaleString()} XP
                      </p>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${levelInfo?.progressPct ?? 0}%`,
                            backgroundColor: levelInfo?.tierColor || '#FF7A00',
                          }}
                        />
                      </div>
                    </div>
                    <div className="mt-3 flex flex-col gap-1">
                      {isStaff && (
                        <>
                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              handleNav('admin');
                            }}
                            className="flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-zinc-200 hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <Shield className="h-4 w-4 text-[#FF7A00]" />
                            {userProfile?.role === 'admin' ? 'Admin Console' : 'Moderator Panel'}
                          </button>
                          <button
                            onClick={() => {
                              setMenuOpen(false);
                              handleNav('queue');
                            }}
                            className="flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-zinc-200 hover:bg-white/10 transition-colors cursor-pointer"
                          >
                            <Shield className="h-4 w-4 text-[#FACC15]" />
                            Moderation Queue ({pendingCount})
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          onSignOut();
                        }}
                        className="flex items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-zinc-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={onSignIn}
              className="rounded-md bg-[#FF7A00] px-4 py-2 text-sm font-semibold text-[#0B0B0D] hover:bg-[#ff8c1a] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Sign In
            </button>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden rounded-md p-2 text-zinc-300 hover:bg-white/10 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0F0F13] px-4 py-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`rounded-md px-3 py-2.5 text-left text-sm font-medium cursor-pointer ${
                activeView === item.id ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
