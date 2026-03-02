import { Link, useRouter } from '@tanstack/react-router';
import { useAuth } from '../contexts/AuthContext';
import { Gamepad2, Trophy, Shield, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.navigate({ to: '/' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-dark-bg">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-dark-border bg-dark-bg/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="relative">
                <Gamepad2 className="w-8 h-8 text-neon-green group-hover:drop-shadow-[0_0_8px_oklch(0.82_0.18_145)] transition-all" />
              </div>
              <div>
                <span className="font-orbitron font-bold text-lg text-neon-green tracking-wider leading-none block">
                  GenZ<span className="text-gold">esports</span>
                </span>
                <span className="font-rajdhani text-xs text-muted-foreground tracking-widest uppercase">
                  Tournament
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-6">
              <Link
                to="/"
                className="font-rajdhani font-600 text-sm uppercase tracking-wider text-foreground/70 hover:text-neon-green transition-colors"
                activeProps={{ className: 'text-neon-green' }}
              >
                Tournaments
              </Link>
              {isAuthenticated ? (
                <>
                  <Link
                    to="/admin"
                    className="font-rajdhani font-600 text-sm uppercase tracking-wider text-foreground/70 hover:text-neon-green transition-colors"
                    activeProps={{ className: 'text-neon-green' }}
                  >
                    Admin Panel
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 font-rajdhani font-700 text-sm uppercase tracking-wider text-destructive hover:text-destructive/80 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/admin/login"
                  className="flex items-center gap-1.5 btn-neon px-4 py-1.5 rounded text-sm"
                >
                  <Shield className="w-4 h-4" />
                  Admin
                </Link>
              )}
            </nav>

            {/* Mobile menu button */}
            <button
              className="md:hidden text-foreground/70 hover:text-neon-green transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-dark-border bg-dark-card px-4 py-4 flex flex-col gap-4">
            <Link
              to="/"
              className="font-rajdhani font-600 text-sm uppercase tracking-wider text-foreground/70 hover:text-neon-green transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Tournaments
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to="/admin"
                  className="font-rajdhani font-600 text-sm uppercase tracking-wider text-foreground/70 hover:text-neon-green transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  Admin Panel
                </Link>
                <button
                  onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="flex items-center gap-1.5 font-rajdhani font-700 text-sm uppercase tracking-wider text-destructive hover:text-destructive/80 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/admin/login"
                className="flex items-center gap-1.5 btn-neon px-4 py-1.5 rounded text-sm w-fit"
                onClick={() => setMobileOpen(false)}
              >
                <Shield className="w-4 h-4" />
                Admin
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-dark-border bg-dark-card mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-neon-green" />
              <span className="font-orbitron font-bold text-sm text-neon-green">
                GenZ<span className="text-gold">esports</span>
              </span>
              <span className="font-rajdhani text-xs text-muted-foreground ml-1">Tournament</span>
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground font-inter">
              <Trophy className="w-4 h-4 text-gold" />
              <span>© {new Date().getFullYear()} GenZesports. All rights reserved.</span>
            </div>
            <div className="text-sm text-muted-foreground font-inter">
              Built with{' '}
              <span className="text-destructive">♥</span>{' '}
              using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== 'undefined' ? window.location.hostname : 'genZesports-tournament')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-neon-green hover:underline"
              >
                caffeine.ai
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
