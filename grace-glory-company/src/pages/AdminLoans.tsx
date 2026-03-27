import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase/client';
import { LoanApplication } from '../types';
import { Search, MoreVertical, CheckCircle2, Clock, Trash2, XCircle, X, User, Phone, Mail, Calendar, Briefcase, DollarSign, FileText, Info } from 'lucide-react';
import { FileAttachment } from '../components/ui/FileAttachment';
import { motion, AnimatePresence } from 'motion/react';

export const AdminLoans: React.FC = () => {
  const [loans, setLoans] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLoan, setSelectedLoan] = useState<LoanApplication | null>(null);

  useEffect(() => {
    const fetchLoans = async () => {
      const { data, error } = await supabase
        .from('loan_applications')
        .select('*')
        .order('created_at', { ascending: false });

      if (data) setLoans(data);
      setLoading(false);
    };

    fetchLoans();
  }, []);

  const filteredLoans = loans.filter(loan => 
    loan.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    loan.national_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const updateStatus = async (id: string, status: LoanApplication['status']) => {
    const { error } = await supabase
      .from('loan_applications')
      .update({ status })
      .eq('id', id);

    if (!error) {
      setLoans(loans.map(l => l.id === id ? { ...l, status } : l));
      if (selectedLoan?.id === id) {
        setSelectedLoan({ ...selectedLoan, status });
      }
    }
  };

  return (
    <div className="p-12">
      <div className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-display font-bold mb-4">Loan Management</h1>
          <p className="text-text-muted text-lg font-body">Review and process all financial applications.</p>
        </div>
        <div className="relative w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-subtle" size={20} />
          <input 
            type="text" 
            placeholder="Search by name or ID..." 
            className="input-field pl-12"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="card-public p-8 border-white/5">
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-text-muted font-body">Loading applications...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">
                  <th className="pb-6">Applicant</th>
                  <th className="pb-6">Loan Details</th>
                  <th className="pb-6">Employment</th>
                  <th className="pb-6">Status</th>
                  <th className="pb-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredLoans.map((loan) => (
                  <tr 
                    key={loan.id} 
                    className="group hover:bg-white/5 transition-colors cursor-pointer"
                    onClick={() => setSelectedLoan(loan)}
                  >
                    <td className="py-6">
                      <p className="font-bold font-display">{loan.full_name}</p>
                      <p className="text-xs text-text-muted font-body">ID: {loan.national_id}</p>
                      <p className="text-xs text-text-subtle font-mono">{loan.phone}</p>
                    </td>
                    <td className="py-6">
                      <p className="font-bold font-display">P{loan.loan_amount.toLocaleString()}</p>
                      <p className="text-xs text-text-muted font-body">Period: {loan.repayment_period}</p>
                      <p className="text-[10px] text-text-subtle font-body italic truncate max-w-[150px]">{loan.purpose}</p>
                    </td>
                    <td className="py-6">
                      <p className="text-sm font-body">{loan.employment_status}</p>
                      <p className="text-xs text-text-muted font-body">Income: P{loan.monthly_income.toLocaleString()}</p>
                    </td>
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
                    <td className="py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateStatus(loan.id, 'under_review'); }}
                          className="p-2 text-text-subtle hover:text-blue-500 transition-colors"
                          title="Under Review"
                        >
                          <Clock size={18} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateStatus(loan.id, 'approved'); }}
                          className="p-2 text-text-subtle hover:text-success transition-colors"
                          title="Approve"
                        >
                          <CheckCircle2 size={18} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateStatus(loan.id, 'rejected'); }}
                          className="p-2 text-text-subtle hover:text-error transition-colors"
                          title="Reject"
                        >
                          <XCircle size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Slide-over */}
      <AnimatePresence>
        {selectedLoan && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLoan(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-surface-2 border-l border-white/10 z-[70] shadow-2xl overflow-y-auto"
            >
              <div className="p-12">
                <div className="flex items-center justify-between mb-12">
                  <h2 className="text-3xl font-display font-bold">Application Details</h2>
                  <button 
                    onClick={() => setSelectedLoan(null)}
                    className="p-2 hover:bg-white/5 rounded-full transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-12">
                  {/* Section: Personal Info */}
                  <div className="space-y-6">
                    <h3 className="text-brand font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                      <User size={14} /> Personal Information
                    </h3>
                    <div className="grid grid-cols-2 gap-8 bg-surface-3 p-6 rounded-2xl border border-white/5">
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Full Name</p>
                        <p className="font-bold font-display text-text-primary">{selectedLoan.full_name}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">National ID</p>
                        <p className="font-mono text-text-primary">{selectedLoan.national_id}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Phone Number</p>
                        <p className="font-mono text-text-primary">{selectedLoan.phone}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Date of Birth</p>
                        <p className="text-text-primary">{selectedLoan.date_of_birth}</p>
                      </div>
                    </div>
                  </div>

                  {/* Section: Loan Details */}
                  <div className="space-y-6">
                    <h3 className="text-brand font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                      <DollarSign size={14} /> Loan Details
                    </h3>
                    <div className="grid grid-cols-2 gap-8 bg-surface-3 p-6 rounded-2xl border border-white/5">
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Amount Requested</p>
                        <p className="text-2xl font-bold font-display text-brand">P{selectedLoan.loan_amount.toLocaleString()}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Repayment Period</p>
                        <p className="font-bold font-display text-text-primary">{selectedLoan.repayment_period}</p>
                      </div>
                      <div className="col-span-2 space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Purpose of Loan</p>
                        <p className="text-text-primary font-body leading-relaxed">{selectedLoan.purpose}</p>
                      </div>
                    </div>
                  </div>

                  {/* Section: Employment & Income */}
                  <div className="space-y-6">
                    <h3 className="text-brand font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                      <Briefcase size={14} /> Employment & Income
                    </h3>
                    <div className="grid grid-cols-2 gap-8 bg-surface-3 p-6 rounded-2xl border border-white/5">
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Employment Status</p>
                        <p className="font-bold font-display text-text-primary">{selectedLoan.employment_status}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Monthly Income</p>
                        <p className="font-bold font-display text-text-primary">P{selectedLoan.monthly_income.toLocaleString()}</p>
                      </div>
                      {selectedLoan.employer_name && (
                        <div className="col-span-2 space-y-1">
                          <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Employer Name</p>
                          <p className="text-text-primary font-body">{selectedLoan.employer_name}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Section: Documents */}
                  <div className="space-y-6">
                    <h3 className="text-brand font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                      <FileText size={14} /> Supporting Documents
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">ID Document</p>
                        {selectedLoan.id_document_url ? (
                          <FileAttachment url={selectedLoan.id_document_url} name="ID Document" />
                        ) : (
                          <p className="text-text-muted text-xs italic">Not provided</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Proof of Income</p>
                        {selectedLoan.income_proof_url ? (
                          <FileAttachment url={selectedLoan.income_proof_url} name="Proof of Income" />
                        ) : (
                          <p className="text-text-muted text-xs italic">Not provided</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Section: Next of Kin */}
                  <div className="space-y-6">
                    <h3 className="text-brand font-display font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                      <Info size={14} /> Next of Kin
                    </h3>
                    <div className="grid grid-cols-2 gap-8 bg-surface-3 p-6 rounded-2xl border border-white/5">
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Kin Name</p>
                        <p className="font-bold font-display text-text-primary">{selectedLoan.kin_name}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] uppercase tracking-widest text-text-muted font-bold">Kin Phone</p>
                        <p className="font-mono text-text-primary">{selectedLoan.kin_phone}</p>
                      </div>
                    </div>
                  </div>

                  {/* Status Actions */}
                  <div className="pt-8 border-t border-white/5 space-y-4">
                    <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Update Status</label>
                    <div className="flex gap-4">
                      <button 
                        onClick={() => updateStatus(selectedLoan.id, 'pending')}
                        className={`flex-1 py-4 rounded-xl font-display font-bold text-xs tracking-widest uppercase transition-all ${
                          selectedLoan.status === 'pending' ? 'bg-brand text-white' : 'bg-surface-3 text-text-muted hover:text-text-primary'
                        }`}
                      >
                        Pending
                      </button>
                      <button 
                        onClick={() => updateStatus(selectedLoan.id, 'under_review')}
                        className={`flex-1 py-4 rounded-xl font-display font-bold text-xs tracking-widest uppercase transition-all ${
                          selectedLoan.status === 'under_review' ? 'bg-blue-500 text-white' : 'bg-surface-3 text-text-muted hover:text-text-primary'
                        }`}
                      >
                        Review
                      </button>
                      <button 
                        onClick={() => updateStatus(selectedLoan.id, 'approved')}
                        className={`flex-1 py-4 rounded-xl font-display font-bold text-xs tracking-widest uppercase transition-all ${
                          selectedLoan.status === 'approved' ? 'bg-success text-white' : 'bg-surface-3 text-text-muted hover:text-text-primary'
                        }`}
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => updateStatus(selectedLoan.id, 'rejected')}
                        className={`flex-1 py-4 rounded-xl font-display font-bold text-xs tracking-widest uppercase transition-all ${
                          selectedLoan.status === 'rejected' ? 'bg-error text-white' : 'bg-surface-3 text-text-muted hover:text-text-primary'
                        }`}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
