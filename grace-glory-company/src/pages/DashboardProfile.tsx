import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase/client';
import { User, Mail, Phone, Shield, Trash2 } from 'lucide-react';

export const DashboardProfile: React.FC = () => {
  const { profile, loading: authLoading } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    setLoading(true);
    setMessage(null);

    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, phone: phone })
      .eq('id', profile.id);

    if (error) {
      setMessage({ type: 'error', text: error.message });
    } else {
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    }
    setLoading(false);
  };

  if (authLoading) return <div className="p-12 text-center text-text-muted">Loading profile...</div>;

  return (
    <div className="p-12">
      <div className="mb-12">
        <h1 className="text-5xl font-display font-bold mb-4">Profile Settings</h1>
        <p className="text-text-muted text-lg font-body">Manage your personal information and account security.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div className="card-public p-8 border-white/5">
            <h3 className="text-2xl font-display font-bold mb-8 flex items-center gap-4">
              <User className="text-brand" size={24} /> Personal Information
            </h3>
            
            {message && (
              <div className={`p-4 rounded-[14px] text-sm mb-8 text-center font-body ${
                message.type === 'success' ? 'bg-success/10 border border-success/20 text-success' : 'bg-error/10 border border-error/20 text-error'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Full Name</label>
                <input 
                  required 
                  type="text" 
                  className="input-field" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Email Address</label>
                <input 
                  disabled 
                  type="email" 
                  className="input-field opacity-50 cursor-not-allowed" 
                  value={profile?.email || ''}
                />
                <span className="text-[10px] text-text-subtle font-body italic">Email cannot be changed.</span>
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Phone Number</label>
                <input 
                  required 
                  type="tel" 
                  className="input-field" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary w-full py-4 text-sm"
              >
                {loading ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>

        <div className="space-y-8">
          <div className="card-public p-8 border-white/5">
            <h3 className="text-2xl font-display font-bold mb-8 flex items-center gap-4">
              <Shield className="text-brand" size={24} /> Security
            </h3>
            <p className="text-text-muted text-sm mb-8 font-body">
              To update your password, we will send a reset link to your registered email address.
            </p>
            <button className="btn-outline w-full py-4 text-sm">Send Reset Link</button>
          </div>

          <div className="card-public p-8 border-error/20 bg-error/5">
            <h3 className="text-2xl font-display font-bold mb-8 flex items-center gap-4 text-error">
              <Trash2 size={24} /> Danger Zone
            </h3>
            <p className="text-text-muted text-sm mb-8 font-body">
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <button className="w-full px-8 py-4 border border-error/20 text-error font-display font-bold rounded-full transition-all hover:bg-error hover:text-white">
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
