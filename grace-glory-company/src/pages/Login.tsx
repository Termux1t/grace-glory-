import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase/client';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (loginError) {
      // Show error message to user — do not expose raw Supabase error
      setError('Invalid email or password. Please try again.');
      setLoading(false);
      return;
    }

    if (data.user) {
      // Get user role from profiles table
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, email')
        .eq('id', data.user.id)
        .single();

      // Redirect based on role and email
      if (profile?.email === 'jarabaniditiro@gmail.com') {
        navigate('/owner');
      } else if (profile?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-bg relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-brand/20 rounded-full blur-[120px] pointer-events-none opacity-20" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-brand/10 rounded-full blur-[100px] pointer-events-none opacity-10" />
      <div className="noise-overlay" />

      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-12">
          <Link to="/" className="flex items-center justify-center gap-1 mb-8">
            <span className="text-4xl font-display font-bold text-brand">Grace</span>
            <span className="text-4xl font-display font-bold text-text-primary">Glory</span>
          </Link>
          <h2 className="text-4xl font-display font-bold mb-4">Welcome Back</h2>
          <p className="text-text-muted font-body">Sign in to your account</p>
        </div>

        <div className="card-public p-12 border-white/10 shadow-2xl">
          {error && (
            <div className="p-4 bg-error/10 border border-error/20 rounded-[14px] text-error text-sm mb-8 text-center font-body">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Email Address</label>
              <input 
                required 
                type="email" 
                className="input-field" 
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-2 relative">
              <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Password</label>
              <input 
                required 
                type={showPassword ? 'text' : 'password'} 
                className="input-field pr-12" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-[42px] text-text-subtle hover:text-brand transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" title="Forgot password?" className="text-xs text-brand font-bold uppercase tracking-widest hover:underline font-display">
                Forgot password?
              </Link>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-primary py-5 flex items-center justify-center gap-3"
            >
              {loading ? 'Signing In...' : 'Sign In'} <ArrowRight size={20} />
            </button>
          </form>

          <div className="mt-12 text-center">
            <p className="text-text-muted text-sm font-body">
              Don't have an account?{' '}
              <Link to="/signup" className="text-brand font-bold hover:underline">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
