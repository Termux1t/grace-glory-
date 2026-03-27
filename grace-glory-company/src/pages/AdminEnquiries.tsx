import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase/client';
import { Enquiry } from '../types';
import { Search, MoreVertical, CheckCircle2, Clock, Trash2, X, User, Phone, Mail, Calendar, MessageSquare } from 'lucide-react';
import { FileAttachment } from '../components/ui/FileAttachment';
import { motion, AnimatePresence } from 'motion/react';

export const AdminEnquiries: React.FC = () => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);

  useEffect(() => {
    const fetchEnquiries = async () => {
      const { data, error } = await supabase
        .from('enquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (data) setEnquiries(data);
      setLoading(false);
    };

    fetchEnquiries();
  }, []);

  const filteredEnquiries = enquiries.filter(enquiry => 
    enquiry.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    enquiry.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    enquiry.service?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const updateStatus = async (id: string, status: Enquiry['status']) => {
    const { error } = await supabase
      .from('enquiries')
      .update({ status })
      .eq('id', id);

    if (!error) {
      setEnquiries(enquiries.map(e => e.id === id ? { ...e, status } : e));
      if (selectedEnquiry?.id === id) {
        setSelectedEnquiry({ ...selectedEnquiry, status });
      }
    }
  };

  return (
    <div className="p-12">
      <div className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-display font-bold mb-4">Enquiry Management</h1>
          <p className="text-text-muted text-lg font-body">Review and respond to all service requests.</p>
        </div>
        <div className="relative w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-subtle" size={20} />
          <input 
            type="text" 
            placeholder="Search by name, email or service..." 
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
            <p className="text-text-muted font-body">Loading enquiries...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">
                  <th className="pb-6">User</th>
                  <th className="pb-6">Service</th>
                  <th className="pb-6">Message</th>
                  <th className="pb-6">Status</th>
                  <th className="pb-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredEnquiries.map((enquiry) => (
                  <tr 
                    key={enquiry.id} 
                    className="group hover:bg-white/5 transition-colors cursor-pointer"
                    onClick={() => setSelectedEnquiry(enquiry)}
                  >
                    <td className="py-6">
                      <p className="font-bold font-display">{enquiry.full_name}</p>
                      <p className="text-xs text-text-muted font-body">{enquiry.email}</p>
                      <p className="text-xs text-text-subtle font-mono">{enquiry.phone}</p>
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
                    <td className="py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateStatus(enquiry.id, 'in_progress'); }}
                          className="p-2 text-text-subtle hover:text-blue-500 transition-colors"
                          title="Mark In Progress"
                        >
                          <Clock size={18} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateStatus(enquiry.id, 'resolved'); }}
                          className="p-2 text-text-subtle hover:text-success transition-colors"
                          title="Mark Resolved"
                        >
                          <CheckCircle2 size={18} />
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
        {selectedEnquiry && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedEnquiry(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-xl bg-surface-2 border-l border-white/10 z-[70] shadow-2xl overflow-y-auto"
            >
              <div className="p-12">
                <div className="flex items-center justify-between mb-12">
                  <h2 className="text-3xl font-display font-bold">Enquiry Details</h2>
                  <button 
                    onClick={() => setSelectedEnquiry(null)}
                    className="p-2 hover:bg-white/5 rounded-full transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-12">
                  {/* User Info */}
                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Full Name</label>
                      <div className="flex items-center gap-3 text-text-primary">
                        <User size={18} className="text-brand" />
                        <span className="font-bold font-display">{selectedEnquiry.full_name}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Service</label>
                      <div className="flex items-center gap-3 text-text-primary">
                        <MessageSquare size={18} className="text-brand" />
                        <span className="font-bold font-display">{selectedEnquiry.service}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Phone</label>
                      <div className="flex items-center gap-3 text-text-primary">
                        <Phone size={18} className="text-brand" />
                        <span className="font-mono">{selectedEnquiry.phone}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Email</label>
                      <div className="flex items-center gap-3 text-text-primary">
                        <Mail size={18} className="text-brand" />
                        <span className="font-body">{selectedEnquiry.email}</span>
                      </div>
                    </div>
                  </div>

                  {/* Message */}
                  <div className="space-y-4">
                    <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Message</label>
                    <div className="p-6 bg-surface-3 border border-border rounded-2xl text-text-primary font-body leading-relaxed">
                      {selectedEnquiry.message}
                    </div>
                  </div>

                  {/* Attachment */}
                  <div className="space-y-4">
                    <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Attachment</label>
                    {selectedEnquiry.attachment_url ? (
                      <FileAttachment 
                        url={selectedEnquiry.attachment_url} 
                        name={selectedEnquiry.attachment_name || 'Attachment'} 
                      />
                    ) : (
                      <p className="text-text-muted font-body italic">No attachment provided</p>
                    )}
                  </div>

                  {/* Status Actions */}
                  <div className="pt-8 border-t border-white/5 space-y-4">
                    <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Update Status</label>
                    <div className="flex gap-4">
                      <button 
                        onClick={() => updateStatus(selectedEnquiry.id, 'pending')}
                        className={`flex-1 py-4 rounded-xl font-display font-bold text-xs tracking-widest uppercase transition-all ${
                          selectedEnquiry.status === 'pending' ? 'bg-brand text-white' : 'bg-surface-3 text-text-muted hover:text-text-primary'
                        }`}
                      >
                        Pending
                      </button>
                      <button 
                        onClick={() => updateStatus(selectedEnquiry.id, 'in_progress')}
                        className={`flex-1 py-4 rounded-xl font-display font-bold text-xs tracking-widest uppercase transition-all ${
                          selectedEnquiry.status === 'in_progress' ? 'bg-blue-500 text-white' : 'bg-surface-3 text-text-muted hover:text-text-primary'
                        }`}
                      >
                        In Progress
                      </button>
                      <button 
                        onClick={() => updateStatus(selectedEnquiry.id, 'resolved')}
                        className={`flex-1 py-4 rounded-xl font-display font-bold text-xs tracking-widest uppercase transition-all ${
                          selectedEnquiry.status === 'resolved' ? 'bg-success text-white' : 'bg-surface-3 text-text-muted hover:text-text-primary'
                        }`}
                      >
                        Resolved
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
