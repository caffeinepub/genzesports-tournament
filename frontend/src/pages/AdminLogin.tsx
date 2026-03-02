import React, { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../contexts/AuthContext';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Eye, EyeOff, Shield, Loader2, LogIn } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'credentials' | 'identity'>('credentials');

  const { login, isAuthenticated } = useAuth();
  const { login: iiLogin, loginStatus, identity, isInitializing } = useInternetIdentity();
  const navigate = useNavigate();

  // If already fully authenticated (both email/pass + II), redirect to admin
  useEffect(() => {
    if (isAuthenticated && identity) {
      navigate({ to: '/admin' });
    }
  }, [isAuthenticated, identity, navigate]);

  // When II login succeeds while on step 2, navigate to admin
  useEffect(() => {
    if (step === 'identity' && identity && isAuthenticated) {
      navigate({ to: '/admin' });
    }
  }, [identity, step, isAuthenticated, navigate]);

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const success = login(email, password);
      if (success) {
        setStep('identity');
      } else {
        setError('Invalid credentials. Access denied.');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleIILogin = async () => {
    setError('');
    try {
      await iiLogin();
    } catch (err: any) {
      if (err?.message !== 'User is already authenticated') {
        setError('Identity login failed. Please try again.');
      }
    }
  };

  const isIILoggingIn = loginStatus === 'logging-in';

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-neon-green/10 border border-neon-green/30 mb-4">
            <Shield className="w-8 h-8 text-neon-green" />
          </div>
          <h1 className="font-orbitron text-2xl font-bold text-white mb-2">
            ADMIN ACCESS
          </h1>
          <p className="text-gray-400 text-sm">
            {step === 'credentials'
              ? 'Enter your admin credentials to continue'
              : 'Verify your identity to complete login'}
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className={`flex items-center gap-2 text-xs font-rajdhani font-semibold ${step === 'credentials' ? 'text-neon-green' : 'text-gray-500'}`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${step === 'credentials' ? 'border-neon-green bg-neon-green/20 text-neon-green' : 'border-gray-600 bg-gray-700 text-gray-400'}`}>
              1
            </div>
            Credentials
          </div>
          <div className="w-8 h-px bg-dark-border" />
          <div className={`flex items-center gap-2 text-xs font-rajdhani font-semibold ${step === 'identity' ? 'text-neon-green' : 'text-gray-500'}`}>
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${step === 'identity' ? 'border-neon-green bg-neon-green/20 text-neon-green' : 'border-gray-600 bg-gray-700 text-gray-400'}`}>
              2
            </div>
            Identity
          </div>
        </div>

        {/* Card */}
        <div className="bg-dark-card border border-dark-border rounded-lg p-8">
          {step === 'credentials' ? (
            <form onSubmit={handleCredentialsSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-rajdhani font-semibold text-gray-300 mb-2">
                  EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                  className="w-full bg-dark-bg border border-dark-border rounded px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-neon-green/50 focus:ring-1 focus:ring-neon-green/30 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-rajdhani font-semibold text-gray-300 mb-2">
                  PASSWORD
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full bg-dark-bg border border-dark-border rounded px-4 py-3 pr-12 text-white placeholder-gray-600 focus:outline-none focus:border-neon-green/50 focus:ring-1 focus:ring-neon-green/30 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded px-4 py-3 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-neon-green text-dark-bg font-orbitron font-bold py-3 rounded hover:bg-neon-green/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</>
                ) : (
                  'CONTINUE'
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-neon-green/10 border border-neon-green/30 mb-3">
                  <LogIn className="w-6 h-6 text-neon-green" />
                </div>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Credentials verified! Now log in with your Internet Identity to activate admin permissions on the blockchain.
                </p>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded px-4 py-3 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={handleIILogin}
                disabled={isIILoggingIn || isInitializing}
                className="w-full bg-neon-green text-dark-bg font-orbitron font-bold py-3 rounded hover:bg-neon-green/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isIILoggingIn || isInitializing ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Connecting...</>
                ) : (
                  'LOGIN WITH INTERNET IDENTITY'
                )}
              </button>

              <button
                onClick={() => { setStep('credentials'); setError(''); }}
                className="w-full text-gray-500 hover:text-gray-300 text-sm transition-colors py-2"
              >
                ← Back to credentials
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          Unauthorized access attempts are logged and monitored.
        </p>
      </div>
    </div>
  );
}
