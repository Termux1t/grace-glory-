import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase/client';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';

export const Signup: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    const { data, error: signupError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
        },
      },
    });

    if (signupError) {
      setError(signupError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      setSuccess(true);
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-bg relative overflow-hidden">
        <div className="max-w-md w-full relative z-10 text-center">
          <div className="card-public p-12 border-white/10 shadow-2xl">
            <h2 className="text-4xl font-display font-bold mb-6">Check Your Email</h2>
            <p className="text-text-muted text-lg font-body mb-8">
              We have sent a verification link to <span className="text-brand font-bold">{email}</span>. Please confirm your email to continue.
            </p>
            <button 
              onClick={() => navigate('/login')}
              className="btn-primary w-full"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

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
          <h2 className="text-4xl font-display font-bold mb-4">Create Account</h2>
          <p className="text-text-muted font-body">Join Grace Glory Company</p>
        </div>

        <div className="card-public p-12 border-white/10 shadow-2xl">
          {error && (
            <div className="p-4 bg-error/10 border border-error/20 rounded-[14px] text-error text-sm mb-8 text-center font-body">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Full Name</label>
              <input 
                required 
                type="text" 
                className="input-field" 
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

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

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Phone Number</label>
              <input 
                required 
                type="tel" 
                className="input-field" 
                placeholder="+267 76 000 000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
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

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Confirm Password</label>
              <input 
                required 
                type={showPassword ? 'text' : 'password'} 
                className="input-field" 
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full btn-primary py-5 flex items-center justify-center gap-3"
            >
              {loading ? 'Creating Account...' : 'Create Account'} <ArrowRight size={20} />
            </button>
          </form>

          <div className="mt-12 text-center">
            <p className="text-text-muted text-sm font-body">
              Already have an account?{' '}
              <Link to="/login" className="text-brand font-bold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
