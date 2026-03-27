import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase/client';
import { Enquiry } from '../types';

export const DashboardEnquiries: React.FC = () => {
  const { profile } = useAuth();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnquiries = async () => {
      if (!profile) return;
      
      const { data, error } = await supabase
        .from('enquiries')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false });

      if (data) setEnquiries(data);
      setLoading(false);
    };

    fetchEnquiries();
  }, [profile]);

  return (
    <div className="p-12">
      <div className="mb-12">
        <h1 className="text-5xl font-display font-bold mb-4">My Enquiries</h1>
        <p className="text-text-muted text-lg font-body">Track and manage your service requests.</p>
      </div>

      <div className="card-public p-8 border-white/5">
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-text-muted font-body">Loading your enquiries...</p>
          </div>
        ) : enquiries.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-text-muted text-xl font-body mb-8">You have not submitted any enquiries yet.</p>
            <a href="/contact" className="btn-primary">Submit an Enquiry</a>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">
                  <th className="pb-6">Date</th>
                  <th className="pb-6">Service</th>
                  <th className="pb-6">Message Preview</th>
                  <th className="pb-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {enquiries.map((enquiry) => (
                  <tr key={enquiry.id} className="group hover:bg-white/5 transition-colors">
                    <td className="py-6 text-text-subtle font-mono text-xs">
                      {new Date(enquiry.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-6 font-bold font-display">{enquiry.service}</td>
                    <td className="py-6 text-text-muted font-body max-w-xs truncate">{enquiry.message}</td>
                    <td className="py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold font-display ${
                        enquiry.status === 'pending' ? 'bg-brand/10 text-brand' :
                        enquiry.status === 'in_progress' ? 'bg-blue-500/10 text-blue-500' :
                        'bg-success/10 text-success'
                      }`}>
                        {enquiry.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
