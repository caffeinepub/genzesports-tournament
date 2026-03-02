import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Shield, Mail, Lock, AlertCircle, Gamepad2, Eye, EyeOff } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate a brief loading state
    await new Promise(resolve => setTimeout(resolve, 600));

    if (email !== 'genZeSports2026@gmail.com') {
      setError('Access Denied. This email is not authorized to access the admin panel.');
      setIsLoading(false);
      return;
    }

    const success = login(email, password);
    if (success) {
      navigate({ to: '/admin' });
    } else {
      setError('Invalid credentials. Please check your email and password.');
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4 py-12">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-neon-green/3 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-gold/3 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-dark-card border border-neon-green/30 mb-4 animate-pulse-glow">
            <Shield className="w-8 h-8 text-neon-green" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-1">
            <Gamepad2 className="w-5 h-5 text-neon-green" />
            <h1 className="font-orbitron font-bold text-xl text-neon-green">
              GenZ<span className="text-gold">esports</span>
            </h1>
          </div>
          <p className="font-rajdhani text-muted-foreground uppercase tracking-widest text-sm">
            Admin Portal
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-dark-card border border-dark-border rounded-lg p-8 shadow-2xl">
          <div className="mb-6">
            <h2 className="font-orbitron font-bold text-lg text-foreground mb-1">Admin Login</h2>
            <p className="font-inter text-sm text-muted-foreground">
              Restricted access — authorized personnel only
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label className="font-rajdhani font-600 text-foreground/80 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-neon-green" />
                Email Address
              </Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
                autoComplete="email"
                className="bg-dark-bg border-dark-border focus:border-neon-green focus:ring-neon-green/20 font-inter"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="font-rajdhani font-600 text-foreground/80 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-neon-green" />
                Password
              </Label>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="bg-dark-bg border-dark-border focus:border-neon-green focus:ring-neon-green/20 font-inter pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 rounded bg-destructive/10 border border-destructive/30 text-destructive text-sm font-inter">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-neon-green text-dark-bg hover:bg-neon-green/90 hover:shadow-neon-green font-rajdhani font-700 uppercase tracking-wider text-sm h-11 transition-all"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-dark-bg/30 border-t-dark-bg rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Access Admin Panel
                </span>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-dark-border">
            <p className="text-xs text-muted-foreground/50 font-inter text-center">
              Unauthorized access attempts are logged and monitored.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
