import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase/client';
import { Conversation, Message, UserProfile } from '../types';
import { MessageSquare, Search, Clock, ChevronRight, User, Filter, CheckCircle2, XCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

export const AdminChatList: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>('open');
  const navigate = useNavigate();

  const fetchConversations = async () => {
    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        user:profiles!user_id(*)
      `)
      .order('updated_at', { ascending: false });

    if (data) {
      const processed = await Promise.all(data.map(async (conv: any) => {
        const { count } = await supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('conversation_id', conv.id)
          .eq('is_read', false)
          .neq('sender_id', (await supabase.auth.getUser()).data.user?.id);

        const { data: lastMsg } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', conv.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        return {
          ...conv,
          unread_count: count || 0,
          last_message: lastMsg || undefined
        };
      }));
      setConversations(processed);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchConversations();

    const channel = supabase
      .channel('admin-chats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, () => {
        fetchConversations();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => {
        fetchConversations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = conv.user?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.subject?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || conv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const updateStatus = async (id: string, status: 'open' | 'closed') => {
    const { error } = await supabase
      .from('conversations')
      .update({ status })
      .eq('id', id);

    if (!error) {
      setConversations(conversations.map(c => c.id === id ? { ...c, status } : c));
    }
  };

  return (
    <div className="p-12">
      <div className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-display font-bold mb-4">Messages</h1>
          <p className="text-text-muted text-lg font-body">Support and communicate with your customers in real-time.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-subtle" size={20} />
            <input 
              type="text" 
              placeholder="Search by name or subject..." 
              className="input-field pl-12"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex bg-surface-3 p-1 rounded-xl border border-white/5">
            <button 
              onClick={() => setStatusFilter('open')}
              className={`px-4 py-2 rounded-lg text-[10px] uppercase tracking-widest font-bold font-display transition-all ${
                statusFilter === 'open' ? 'bg-brand text-white' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              Open
            </button>
            <button 
              onClick={() => setStatusFilter('closed')}
              className={`px-4 py-2 rounded-lg text-[10px] uppercase tracking-widest font-bold font-display transition-all ${
                statusFilter === 'closed' ? 'bg-brand text-white' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              Closed
            </button>
            <button 
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-2 rounded-lg text-[10px] uppercase tracking-widest font-bold font-display transition-all ${
                statusFilter === 'all' ? 'bg-brand text-white' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              All
            </button>
          </div>
        </div>
      </div>

      <div className="card-public p-8 border-white/5">
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-text-muted font-body">Loading conversations...</p>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="py-24 text-center">
            <div className="w-20 h-20 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="text-brand" size={40} />
            </div>
            <h3 className="text-2xl font-display font-bold mb-2">No conversations found</h3>
            <p className="text-text-muted font-body">Try adjusting your search or filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">
                  <th className="pb-6">Customer</th>
                  <th className="pb-6">Subject</th>
                  <th className="pb-6">Last Message</th>
                  <th className="pb-6">Status</th>
                  <th className="pb-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredConversations.map((conv) => (
                  <tr 
                    key={conv.id} 
                    className="group hover:bg-white/5 transition-colors cursor-pointer"
                    onClick={() => navigate(`/admin/chat/${conv.id}`)}
                  >
                    <td className="py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold font-display">
                          {conv.user?.avatar_url ? (
                            <img src={conv.user.avatar_url} className="w-full h-full rounded-full object-cover" />
                          ) : (
                            conv.user?.full_name?.charAt(0) || 'U'
                          )}
                        </div>
                        <div>
                          <p className="font-bold font-display text-text-primary">{conv.user?.full_name}</p>
                          <p className="text-xs text-text-muted font-body">{conv.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-6">
                      <div className="flex items-center gap-2">
                        <p className="font-bold font-display text-text-primary">{conv.subject}</p>
                        {conv.unread_count > 0 && (
                          <span className="bg-brand text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-text-subtle font-mono">{format(new Date(conv.updated_at), 'MMM d, h:mm a')}</p>
                    </td>
                    <td className="py-6">
                      <p className="text-text-muted font-body max-w-xs truncate">
                        {conv.last_message?.content || (conv.last_message?.file_url ? 'Sent an attachment' : 'No messages yet')}
                      </p>
                    </td>
                    <td className="py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold font-display ${
                        conv.status === 'open' ? 'bg-success/10 text-success' : 'bg-text-subtle/10 text-text-subtle'
                      }`}>
                        {conv.status}
                      </span>
                    </td>
                    <td className="py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {conv.status === 'open' ? (
                          <button 
                            onClick={(e) => { e.stopPropagation(); updateStatus(conv.id, 'closed'); }}
                            className="p-2 text-text-subtle hover:text-brand transition-colors"
                            title="Close Conversation"
                          >
                            <XCircle size={18} />
                          </button>
                        ) : (
                          <button 
                            onClick={(e) => { e.stopPropagation(); updateStatus(conv.id, 'open'); }}
                            className="p-2 text-text-subtle hover:text-success transition-colors"
                            title="Reopen Conversation"
                          >
                            <CheckCircle2 size={18} />
                          </button>
                        )}
                        <ChevronRight className="text-text-subtle group-hover:text-brand transition-colors" size={20} />
                      </div>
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
