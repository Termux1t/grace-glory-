import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase/client';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';

export const ResetPassword: React.FC = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    // On page load, Supabase automatically reads the token from the URL hash
    // Just call updateUser when the form is submitted
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      setError('Could not update password. The reset link may have expired. Please request a new one.');
      setLoading(false);
      return;
    }

    navigate('/login');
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
          <h2 className="text-4xl font-display font-bold mb-4">Set New Password</h2>
          <p className="text-text-muted font-body">Enter your new secure password</p>
        </div>

        <div className="card-public p-12 border-white/10 shadow-2xl">
          {error && (
            <div className="p-4 bg-error/10 border border-error/20 rounded-[14px] text-error text-sm mb-8 text-center font-body">
              {error}
            </div>
          )}

          <form onSubmit={handleResetPassword} className="space-y-6">
            <div className="space-y-2 relative">
              <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">New Password</label>
              <input 
                required 
                type={showPassword ? 'text' : 'password'} 
                className="input-field pr-12" 
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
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
              <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Confirm New Password</label>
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
              {loading ? 'Updating...' : 'Update Password'} <ArrowRight size={20} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
