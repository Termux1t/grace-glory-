import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase/client';
import { LoanApplication } from '../types';

export const DashboardLoans: React.FC = () => {
  const { profile } = useAuth();
  const [loans, setLoans] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLoans = async () => {
      if (!profile) return;
      
      const { data, error } = await supabase
        .from('loan_applications')
        .select('*')
        .eq('user_id', profile.id)
        .order('created_at', { ascending: false });

      if (data) setLoans(data);
      setLoading(false);
    };

    fetchLoans();
  }, [profile]);

  return (
    <div className="p-12">
      <div className="mb-12">
        <h1 className="text-5xl font-display font-bold mb-4">My Loan Applications</h1>
        <p className="text-text-muted text-lg font-body">Track the status of your financial requests.</p>
      </div>

      <div className="card-public p-8 border-white/5">
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-text-muted font-body">Loading your applications...</p>
          </div>
        ) : loans.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-text-muted text-xl font-body mb-8">You have not submitted any loan applications yet.</p>
            <a href="/services" className="btn-primary">Apply for a Loan</a>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">
                  <th className="pb-6">Date</th>
                  <th className="pb-6">Amount (Pula)</th>
                  <th className="pb-6">Repayment Period</th>
                  <th className="pb-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loans.map((loan) => (
                  <tr key={loan.id} className="group hover:bg-white/5 transition-colors">
                    <td className="py-6 text-text-subtle font-mono text-xs">
                      {new Date(loan.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-6 font-bold font-display">P{loan.loan_amount.toLocaleString()}</td>
                    <td className="py-6 text-text-muted font-body">{loan.repayment_period}</td>
                    <td className="py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold font-display ${
                        loan.status === 'pending' ? 'bg-brand/10 text-brand' :
                        loan.status === 'under_review' ? 'bg-blue-500/10 text-blue-500' :
                        loan.status === 'approved' ? 'bg-success/10 text-success' :
                        'bg-error/10 text-error'
                      }`}>
                        {loan.status.replace('_', ' ')}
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
