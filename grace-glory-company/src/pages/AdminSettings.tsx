import React, { useState } from 'react';
import { Settings, Shield, Bell, Database, Globe, Save } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  };

  return (
    <div className="p-12">
      <div className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-display font-bold mb-4">System Settings</h1>
          <p className="text-text-muted text-lg font-body">Configure global application parameters and security.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={loading}
          className="btn-primary !px-8 !py-4 flex items-center gap-3"
        >
          {loading ? 'Saving...' : 'Save All Changes'} <Save size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <div className="card-public p-8 border-white/5">
            <h3 className="text-2xl font-display font-bold mb-8 flex items-center gap-4">
              <Globe className="text-brand" size={24} /> General Configuration
            </h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Site Name</label>
                <input type="text" className="input-field" defaultValue="Grace Glory Company" />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Support Email</label>
                <input type="email" className="input-field" defaultValue="support@graceglory.co.bw" />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Maintenance Mode</label>
                <div className="flex items-center gap-4 p-4 bg-surface-3 rounded-[12px] border border-white/5">
                  <input type="checkbox" className="w-6 h-6 rounded bg-bg border-white/10 text-brand focus:ring-brand" />
                  <span className="text-sm font-body">Enable maintenance mode (site will be offline)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card-public p-8 border-white/5">
            <h3 className="text-2xl font-display font-bold mb-8 flex items-center gap-4">
              <Bell className="text-brand" size={24} /> Notifications
            </h3>
            <div className="space-y-4">
              {[
                "Email on new enquiry",
                "Email on new loan application",
                "WhatsApp alert for urgent messages",
                "System health alerts"
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-surface-3 rounded-[12px] border border-white/5">
                  <span className="text-sm font-body">{item}</span>
                  <input type="checkbox" defaultChecked className="w-6 h-6 rounded bg-bg border-white/10 text-brand focus:ring-brand" />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="card-public p-8 border-white/5">
            <h3 className="text-2xl font-display font-bold mb-8 flex items-center gap-4">
              <Shield className="text-brand" size={24} /> Security & Auth
            </h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Session Timeout (Minutes)</label>
                <input type="number" className="input-field" defaultValue="60" />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-text-muted font-bold font-display">Password Policy</label>
                <select className="input-field appearance-none">
                  <option>Strong (Min 8 chars, symbols, numbers)</option>
                  <option>Medium (Min 6 chars, numbers)</option>
                  <option>Basic (Min 4 chars)</option>
                </select>
              </div>
              <div className="flex items-center justify-between p-4 bg-surface-3 rounded-[12px] border border-white/5">
                <span className="text-sm font-body">Enable Two-Factor Authentication</span>
                <input type="checkbox" className="w-6 h-6 rounded bg-bg border-white/10 text-brand focus:ring-brand" />
              </div>
            </div>
          </div>

          <div className="card-public p-8 border-white/5">
            <h3 className="text-2xl font-display font-bold mb-8 flex items-center gap-4">
              <Database className="text-brand" size={24} /> Database & Backup
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-surface-3 rounded-[12px] border border-white/5">
                <p className="text-sm font-body mb-2">Last Backup: <span className="text-brand font-mono">2026-03-22 03:00</span></p>
                <p className="text-xs text-text-subtle font-body">Automated backups are running every 24 hours.</p>
              </div>
              <button className="btn-outline w-full !py-3 !text-xs">Trigger Manual Backup</button>
              <button className="w-full px-8 py-3 border border-error/20 text-error font-display font-bold rounded-full transition-all hover:bg-error hover:text-white text-xs">
                Clear System Logs
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
