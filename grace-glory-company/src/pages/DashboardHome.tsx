import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase/client';
import { MessageSquare, Banknote, Clock, CheckCircle2 } from 'lucide-react';

export const DashboardHome: React.FC = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState({ enquiries: 0, loans: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      if (!profile) return;
      
      const { count: enquiriesCount } = await supabase
        .from('enquiries')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', profile.id);

      const { count: loansCount } = await supabase
        .from('loan_applications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', profile.id);

      setStats({ 
        enquiries: enquiriesCount || 0, 
        loans: loansCount || 0 
      });
    };

    fetchStats();
  }, [profile]);

  return (
    <div className="p-12">
      <div className="mb-12">
        <h1 className="text-5xl font-display font-bold mb-4">
          Welcome back, <span className="text-brand">{profile?.full_name?.split(' ')[0]}</span>
        </h1>
        <p className="text-text-muted text-lg font-body">
          {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} • Here is your activity overview
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        {[
          { label: "Total Enquiries", value: stats.enquiries, icon: MessageSquare, color: "brand" },
          { label: "Loan Applications", value: stats.loans, icon: Banknote, color: "blue" },
          { label: "Pending Responses", value: 0, icon: Clock, color: "brand" },
          { label: "Account Status", value: "Verified", icon: CheckCircle2, color: "success" }
        ].map((stat, i) => (
          <div key={i} className="card-public p-8 border-white/5">
            <div className={`w-12 h-12 bg-${stat.color}/10 rounded-badge flex items-center justify-center text-${stat.color} mb-6`}>
              <stat.icon size={24} />
            </div>
            <span className="text-4xl font-display font-bold block mb-2">{stat.value}</span>
            <span className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 card-public p-8 border-white/5">
          <h3 className="text-2xl font-display font-bold mb-8">Recent Activity</h3>
          <div className="space-y-6">
            <div className="flex items-center gap-6 p-6 bg-surface-3 rounded-[16px] border border-white/5">
              <div className="w-12 h-12 bg-brand/10 rounded-badge flex items-center justify-center text-brand">
                <MessageSquare size={20} />
              </div>
              <div>
                <p className="font-bold font-display">Enquiry Submitted</p>
                <p className="text-sm text-text-muted font-body">You requested a quote for Construction services.</p>
              </div>
              <span className="ml-auto text-xs text-text-subtle font-mono">2h ago</span>
            </div>
            <div className="flex items-center gap-6 p-6 bg-surface-3 rounded-[16px] border border-white/5 opacity-50">
              <div className="w-12 h-12 bg-blue-500/10 rounded-badge flex items-center justify-center text-blue-500">
                <Banknote size={20} />
              </div>
              <div>
                <p className="font-bold font-display">Loan Application Started</p>
                <p className="text-sm text-text-muted font-body">Draft saved for personal loan application.</p>
              </div>
              <span className="ml-auto text-xs text-text-subtle font-mono">1d ago</span>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="card-public p-8 border-white/5 bg-brand/5 border-brand/20">
            <h3 className="text-xl font-display font-bold mb-4">Quick Actions</h3>
            <div className="space-y-4">
              <a href="/contact" className="btn-primary w-full !py-4 !text-sm">Submit Enquiry</a>
              <a href="/services" className="btn-outline w-full !py-4 !text-sm">Apply for Loan</a>
            </div>
          </div>
          <div className="card-public p-8 border-white/5">
            <h3 className="text-xl font-display font-bold mb-4">Need Help?</h3>
            <p className="text-sm text-text-muted mb-6 font-body">Our support team is available 24/7 via WhatsApp for urgent enquiries.</p>
            <a href="https://wa.me/26776625790" target="_blank" rel="noopener noreferrer" className="text-brand font-bold text-sm hover:underline">Chat with Support</a>
          </div>
        </div>
      </div>
    </div>
  );
};
