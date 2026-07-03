import React, { useState } from 'react';
import { X, Mail, Lock, User, AlertCircle, ArrowRight, Check, RefreshCw, Github, HelpCircle, ChevronDown, ChevronUp, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../lib/supabase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (userEmail: string) => void;
  message?: string | null;
}

export default function AuthModal({ isOpen, onClose, onSuccess, message }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Developer Help Section State
  const [showDevHint, setShowDevHint] = useState(false);

  // Missing Table Auto-Creation States
  const [missingTableError, setMissingTableError] = useState(false);
  const [dbPasswordInput, setDbPasswordInput] = useState(() => localStorage.getItem('walkin_supabase_db_password') || '');
  const [migratingInline, setMigratingInline] = useState(false);

  if (!isOpen) return null;

  const handleSocialLogin = async (provider: 'google' | 'github') => {
    setError(null);
    setLoading(true);
    setSuccess(null);

    try {
      const redirectUri = window.location.origin;
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUri,
        },
      });

      if (oauthError) throw oauthError;
      
      // Since it's a redirect, window location will change. If not, inform user.
      setSuccess(`Redirecting to ${provider === 'google' ? 'Google' : 'GitHub'} secure sign-on...`);
    } catch (err: any) {
      console.error(`OAuth connection failure for ${provider}:`, err);
      setError(
        `Failed to initialize ${provider === 'google' ? 'Google' : 'GitHub'} login: ${
          err.message || 'Connection timeout.'
        }. Ensure ${provider === 'google' ? 'Google' : 'GitHub'} Auth Provider is active in your Supabase project dashboard.`
      );
      setLoading(false);
    }
  };

  const handleAuthSubmit = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);

    // Form Validations
    if (!email || !password) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      setLoading(false);
      return;
    }

    // Retrieve existing users database
    const users = JSON.parse(localStorage.getItem('walkin_users') || '[]');

    if (mode === 'signup') {
      if (!name) {
        setError('Please enter your full name.');
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        setLoading(false);
        return;
      }

      // Check if user exists locally
      const userExistsLocal = users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
      if (userExistsLocal) {
        setError('This email is already registered locally.');
        setLoading(false);
        return;
      }

      let supabaseSuccess = false;
      try {
        // 1. Check if user already exists in Supabase
        const { data: existingUser, error: checkError } = await supabase
          .from('walkin_users')
          .select('email')
          .eq('email', email.toLowerCase())
          .maybeSingle();

        if (checkError) {
          console.warn('Supabase walkin_users check failed:', checkError.message);
          if (checkError.message?.toLowerCase().includes('relation') && checkError.message?.toLowerCase().includes('does not exist')) {
            setMissingTableError(true);
            setError('The "walkin_users" table does not exist in your Supabase database. Enter your database password below to automatically create and provision all tables.');
            setLoading(false);
            return;
          }
        } else if (existingUser) {
          setError('This email is already registered in the cloud database.');
          setLoading(false);
          return;
        } else {
          // 2. Insert into Supabase
          const { error: insertError } = await supabase
            .from('walkin_users')
            .insert({
              email: email.toLowerCase(),
              name: name,
              password: password
            });

          if (insertError) {
            console.warn('Supabase walkin_users insert failed:', insertError.message);
            if (insertError.message?.toLowerCase().includes('relation') && insertError.message?.toLowerCase().includes('does not exist')) {
              setMissingTableError(true);
              setError('The "walkin_users" table does not exist in your Supabase database. Enter your database password below to automatically create and provision all tables.');
              setLoading(false);
              return;
            }
          } else {
            supabaseSuccess = true;
          }
        }
      } catch (err) {
        console.error('Supabase exception during sign up:', err);
      }

      // Register new user locally
      const newUser = { name, email: email.toLowerCase(), password, synced: supabaseSuccess };
      users.push(newUser);
      localStorage.setItem('walkin_users', JSON.stringify(users));

      setSuccess(supabaseSuccess ? 'Account created and secured in Supabase!' : 'Account created successfully!');
      setTimeout(() => {
        setLoading(false);
        onSuccess(email.toLowerCase());
        onClose();
        resetForm();
      }, 1000);
    } else {
      // Sign In Flow
      let authenticated = false;
      let userName = '';

      try {
        const { data, error: fetchError } = await supabase
          .from('walkin_users')
          .select('*')
          .eq('email', email.toLowerCase())
          .eq('password', password)
          .maybeSingle();

        if (fetchError) {
          console.warn('Supabase sign-in query failed:', fetchError.message);
          if (fetchError.message?.toLowerCase().includes('relation') && fetchError.message?.toLowerCase().includes('does not exist')) {
            setMissingTableError(true);
            setError('The "walkin_users" table does not exist in your Supabase database. Enter your database password below to automatically create and provision all tables.');
            setLoading(false);
            return;
          }
        } else if (data) {
          authenticated = true;
          userName = data.name;
        }
      } catch (err) {
        console.error('Supabase signin exception:', err);
      }

      if (authenticated) {
        // Sync to local
        const userExists = users.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
        if (!userExists) {
          users.push({ name: userName, email: email.toLowerCase(), password, synced: true });
          localStorage.setItem('walkin_users', JSON.stringify(users));
        }

        setSuccess('Signed in successfully via Supabase!');
        setTimeout(() => {
          setLoading(false);
          onSuccess(email.toLowerCase());
          onClose();
          resetForm();
        }, 1000);
        return;
      }

      // Find registered user locally
      const user = users.find(
        (u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (!user) {
        // Provide a default credential for trial ease
        if (email.toLowerCase() === 'test@example.com' && password === 'password') {
          // Auto-create test account locally
          const testUser = { name: 'Test User', email: 'test@example.com', password: 'password' };
          users.push(testUser);
          localStorage.setItem('walkin_users', JSON.stringify(users));

          // Try saving to Supabase if connection exists
          try {
            await supabase.from('walkin_users').insert({
              email: 'test@example.com',
              name: 'Test User',
              password: 'password'
            });
          } catch (e) {}

          setSuccess('Signed in successfully with trial account!');
          setTimeout(() => {
            setLoading(false);
            onSuccess('test@example.com');
            onClose();
            resetForm();
          }, 1000);
          return;
        }

        setError('Invalid email or password combination. Try test@example.com with "password".');
        setLoading(false);
        return;
      }

      // If local user is found, try syncing to Supabase for the future
      try {
        await supabase.from('walkin_users').insert({
          email: user.email,
          name: user.name,
          password: user.password
        });
      } catch (e) {}

      setSuccess('Signed in successfully (local session)!');
      setTimeout(() => {
        setLoading(false);
        onSuccess(user.email);
        onClose();
        resetForm();
      }, 1000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleAuthSubmit();
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setError(null);
    setSuccess(null);
    setMissingTableError(false);
    setDbPasswordInput('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      
      {/* Backdrop overlay */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-[#0a0d14]/70 backdrop-blur-md transition-opacity duration-300" 
        aria-hidden="true" 
      />

      {/* Modal Container */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }}
        className="relative bg-white rounded-3xl text-left shadow-2xl overflow-hidden max-w-md w-full border border-slate-100/80 z-10 font-sans"
      >
        
        {/* Close button */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 p-2 bg-[#f1f3f7] hover:bg-[#e2e8f0] text-[#555a64] hover:text-[#0a0d14] rounded-full transition-all duration-200 z-20"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Content Wrapper */}
        <div className="p-6 sm:p-8">
          
          {/* Logo and Brand Header */}
          <div className="text-center mb-6">
            <span className="font-display text-2xl font-bold tracking-tight text-[#0a0d14] inline-flex items-center select-none mb-1">
              WALKIN<span className="text-[#5848ff] font-sans font-black text-3xl leading-none ml-0.5">.</span>
            </span>
            <p className="text-xs text-[#8e95a5] font-medium leading-relaxed max-w-[280px] mx-auto">
              {mode === 'signin' 
                ? 'Access your digital gateway to checkout & live tracking' 
                : 'Create an account to safeguard your order catalog'}
            </p>
          </div>

          {/* Prompt Messages */}
          <AnimatePresence mode="wait">
            {message && !error && !success && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 bg-indigo-50/80 text-indigo-700 text-xs font-semibold py-3 px-4 rounded-2xl border border-indigo-100 flex items-start gap-2.5 leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-indigo-500" />
                <span>{message}</span>
              </motion.div>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 bg-red-50 text-red-700 text-xs font-semibold py-3.5 px-4 rounded-2xl border border-red-100/80 flex items-start gap-2.5 leading-relaxed shadow-sm"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
                <span>{error}</span>
              </motion.div>
            )}

            {success && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 bg-emerald-50 text-emerald-800 text-xs font-semibold py-3.5 px-4 rounded-2xl border border-emerald-100 flex items-start gap-2.5 shadow-sm"
              >
                <Check className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" />
                <span>{success}</span>
              </motion.div>
            )}

            {missingTableError && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 bg-amber-50/90 border border-amber-200/60 p-4 rounded-2xl text-xs space-y-3 shadow-sm text-left"
              >
                <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
                  <Database className="w-4 h-4 text-amber-600 animate-pulse" />
                  <span>Auto-Create Database Tables</span>
                </div>
                <p className="text-amber-700/90 leading-relaxed text-[11px] font-medium">
                  We detected that your Supabase tables do not exist. Enter your Supabase database password below to automatically create and seed all tables:
                </p>
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-amber-900/80 uppercase tracking-wider">
                    Supabase DB Password
                  </label>
                  <input
                    type="password"
                    placeholder="Enter your database password..."
                    value={dbPasswordInput}
                    onChange={(e) => setDbPasswordInput(e.target.value)}
                    className="w-full bg-white border border-amber-200 text-amber-950 placeholder-amber-400/80 text-xs rounded-xl py-2 px-3 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-sans"
                  />
                </div>
                 <button
                  type="button"
                  disabled={migratingInline || !dbPasswordInput}
                  onClick={async () => {
                    setMigratingInline(true);
                    setError(null);
                    setSuccess(null);
                    try {
                      const dbUri = `postgresql://postgres.ovoufoucevlamkgzbskc:${encodeURIComponent(dbPasswordInput)}@aws-1-ap-south-1.pooler.supabase.com:6543/postgres`;
                      const response = await fetch('/api/supabase/migrate', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                          connectionUri: dbUri,
                        }),
                      });

                      const data = await response.json();
                      if (!response.ok) {
                        throw new Error(data.error || 'Failed to execute query schema.');
                      }

                      // Save to localStorage for seamless auto-creation in future sessions
                      localStorage.setItem('walkin_supabase_db_password', dbPasswordInput);

                      setSuccess('All tables created and seeded successfully in Supabase! Storing user login information...');
                      setMissingTableError(false);
                      setError(null);

                      // Automatically proceed and submit registration details to Supabase table
                      setTimeout(() => {
                        handleAuthSubmit();
                      }, 1200);
                    } catch (err: any) {
                      setError('Failed to create tables: ' + (err.message || 'Check database password.'));
                    } finally {
                      setMigratingInline(false);
                    }
                  }}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {migratingInline ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating Tables...</span>
                    </>
                  ) : (
                    <>
                      <Database className="w-3.5 h-3.5" />
                      <span>Create Tables now</span>
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Social Logins - Google & GitHub */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => handleSocialLogin('google')}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-3 border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 active:scale-98 transition-all duration-200 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
            >
              {/* Google Brand SVG Logo */}
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.87-4.53-5.84-4.53z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleSocialLogin('github')}
              disabled={loading}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-[#1e293b] hover:bg-[#0f172a] active:scale-98 transition-all duration-200 rounded-xl text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              <Github className="w-4 h-4 fill-current" />
              <span>GitHub</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative flex py-2.5 items-center mb-5">
            <div className="flex-grow border-t border-[#eef1f6]"></div>
            <span className="flex-shrink mx-4 text-[9px] text-[#8e95a5] font-bold uppercase tracking-wider">
              Or standard email
            </span>
            <div className="flex-grow border-t border-[#eef1f6]"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Full Name (Sign Up only) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-[10px] font-bold text-[#0a0d14] uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bibidh Thapa"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#f1f3f7] text-[#0a0d14] placeholder-slate-400 text-sm rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#5848ff]/20 border border-transparent focus:bg-white focus:border-[#5848ff]/30 transition-all font-sans"
                  />
                  <User className="absolute left-4 top-3.5 w-4 h-4 text-[#8e95a5]" />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-[10px] font-bold text-[#0a0d14] uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="e.g. client@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#f1f3f7] text-[#0a0d14] placeholder-slate-400 text-sm rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#5848ff]/20 border border-transparent focus:bg-white focus:border-[#5848ff]/30 transition-all font-sans"
                />
                <Mail className="absolute left-4 top-3.5 w-4 h-4 text-[#8e95a5]" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[10px] font-bold text-[#0a0d14] uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#f1f3f7] text-[#0a0d14] placeholder-slate-400 text-sm rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#5848ff]/20 border border-transparent focus:bg-white focus:border-[#5848ff]/30 transition-all font-sans"
                />
                <Lock className="absolute left-4 top-3.5 w-4 h-4 text-[#8e95a5]" />
              </div>
            </div>

            {/* Confirm Password (Sign Up only) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-[10px] font-bold text-[#0a0d14] uppercase tracking-wider mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-[#f1f3f7] text-[#0a0d14] placeholder-slate-400 text-sm rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#5848ff]/20 border border-transparent focus:bg-white focus:border-[#5848ff]/30 transition-all font-sans"
                  />
                  <Lock className="absolute left-4 top-3.5 w-4 h-4 text-[#8e95a5]" />
                </div>
              </div>
            )}

            {/* Form Actions */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-[#5848ff] hover:bg-[#4737eb] text-white font-semibold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-indigo-500/20 active:scale-98 transition-all duration-200 mt-6 text-sm cursor-pointer ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Toggle Signin/Signup */}
            <div className="text-center mt-4 text-xs text-[#8e95a5] font-medium">
              {mode === 'signin' ? (
                <>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setError(null);
                      setSuccess(null);
                    }}
                    className="text-[#5848ff] font-bold hover:underline cursor-pointer"
                  >
                    Create one
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setError(null);
                      setSuccess(null);
                    }}
                    className="text-[#5848ff] font-bold hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>

            {/* Trial Credentials Info & Config Tooltips */}
            <div className="mt-5 pt-4 border-t border-[#f1f3f7] flex flex-col gap-2.5">
              
              {mode === 'signin' && (
                <div className="text-center">
                  <span className="text-[10px] text-[#8e95a5] font-semibold bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-full inline-block">
                    💡 Tip: Enter <span className="font-mono text-[#0a0d14] font-bold">test@example.com</span> / <span className="font-mono text-[#0a0d14] font-bold">password</span>
                  </span>
                </div>
              )}

              {/* Collapsible Supabase Auth Developer Hint */}
              <div className="border border-[#e2e8f0]/60 rounded-2xl bg-slate-50 overflow-hidden transition-all duration-200">
                <button
                  type="button"
                  onClick={() => setShowDevHint(!showDevHint)}
                  className="w-full flex items-center justify-between px-4 py-2.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider hover:bg-slate-100/50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                    Supabase OAuth Integration Guide
                  </span>
                  {showDevHint ? (
                    <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>

                {showDevHint && (
                  <div className="p-4 pt-1.5 border-t border-[#e2e8f0]/40 text-xs text-slate-600 leading-relaxed space-y-3 font-sans">
                    <p className="text-[11px]">
                      To enable functional social logins, activate them in your <a href="https://supabase.com/dashboard/project/ovoufoucevlamkgzbskc/auth/providers" target="_blank" rel="noopener noreferrer" className="text-[#5848ff] font-bold hover:underline">Supabase Authentication Providers</a> dashboard and add this Redirect URL:
                    </p>
                    <div className="flex items-center gap-1.5">
                      <code className="bg-white border border-slate-200 px-2 py-1.5 rounded text-[10px] font-mono text-slate-700 select-all block truncate flex-1 shadow-sm">
                        {window.location.origin}
                      </code>
                    </div>
                    <div className="text-[10px] text-slate-400 leading-snug">
                      • <strong className="text-slate-500">Google:</strong> Set Client ID & Client Secret from GCP credentials console.<br />
                      • <strong className="text-slate-500">GitHub:</strong> Set Client ID & Client Secret from GitHub Developer OAuth apps page.
                    </div>
                  </div>
                )}
              </div>

            </div>

          </form>

        </div>

      </motion.div>

    </div>
  );
}
