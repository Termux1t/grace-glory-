import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase/client';
import { useAuth } from '../hooks/useAuth';
import { Conversation, Message } from '../types';
import { MessageSquare, Plus, Search, Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

export const ChatList: React.FC = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [firstMessage, setFirstMessage] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchConversations = async () => {
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          last_message:messages(content, created_at, is_read, sender_id)
        `)
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (data) {
        // Process data to get unread count and last message
        const processed = await Promise.all(data.map(async (conv: any) => {
          const { count } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conv.id)
            .eq('is_read', false)
            .neq('sender_id', user.id);

          // Get the actual last message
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

    fetchConversations();

    // Realtime subscription for conversations and messages
    const channel = supabase
      .channel('user-chats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations', filter: `user_id=eq.${user.id}` }, () => {
        fetchConversations();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => {
        fetchConversations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleStartConversation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newSubject.trim() || !firstMessage.trim()) return;

    setCreating(true);
    try {
      const { data: conv, error: convError } = await supabase
        .from('conversations')
        .insert({
          user_id: user.id,
          subject: newSubject.trim()
        })
        .select()
        .single();

      if (convError) throw convError;

      const { error: msgError } = await supabase
        .from('messages')
        .insert({
          conversation_id: conv.id,
          sender_id: user.id,
          content: firstMessage.trim()
        });

      if (msgError) throw msgError;

      setIsNewModalOpen(false);
      setNewSubject('');
      setFirstMessage('');
    } catch (error) {
      console.error('Error starting conversation:', error);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-12 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-5xl font-display font-bold mb-4">Messages</h1>
          <p className="text-text-muted text-lg font-body">Chat with our support team for help and updates.</p>
        </div>
        <button 
          onClick={() => setIsNewModalOpen(true)}
          className="btn-brand flex items-center gap-2"
        >
          <Plus size={20} />
          New Chat
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-text-muted font-body">Loading conversations...</p>
          </div>
        ) : conversations.length === 0 ? (
          <div className="card-public p-12 text-center border-white/5">
            <div className="w-20 h-20 bg-brand/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <MessageSquare className="text-brand" size={40} />
            </div>
            <h3 className="text-2xl font-display font-bold mb-2">No messages yet</h3>
            <p className="text-text-muted font-body mb-8">Start a conversation with our team for any enquiries or support.</p>
            <button 
              onClick={() => setIsNewModalOpen(true)}
              className="btn-brand"
            >
              Start a Conversation
            </button>
          </div>
        ) : (
          conversations.map((conv) => (
            <Link 
              key={conv.id} 
              to={`/dashboard/chat/${conv.id}`}
              className="block card-public p-6 border-white/5 hover:border-brand/30 transition-all group"
            >
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-full bg-surface-3 flex items-center justify-center text-brand">
                  <MessageSquare size={28} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold font-display text-lg truncate group-hover:text-brand transition-colors">
                      {conv.subject}
                    </h3>
                    <span className="text-xs text-text-subtle font-mono">
                      {format(new Date(conv.updated_at), 'MMM d, h:mm a')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-text-muted font-body truncate max-w-md">
                      {conv.last_message?.content || (conv.last_message?.file_url ? 'Sent an attachment' : 'No messages yet')}
                    </p>
                    {conv.unread_count > 0 && (
                      <span className="bg-brand text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className="text-text-subtle group-hover:text-brand transition-colors" size={20} />
              </div>
            </Link>
          ))
        )}
      </div>

      {/* New Conversation Modal */}
      <AnimatePresence>
        {isNewModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-surface-2 border border-white/10 rounded-3xl p-10 z-[110] shadow-2xl"
            >
              <h2 className="text-3xl font-display font-bold mb-8">New Conversation</h2>
              <form onSubmit={handleStartConversation} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Subject</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g., Loan Application Follow-up"
                    className="input-field"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Message</label>
                  <textarea 
                    required
                    rows={4}
                    placeholder="How can we help you today?"
                    className="input-field resize-none"
                    value={firstMessage}
                    onChange={(e) => setFirstMessage(e.target.value)}
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsNewModalOpen(false)}
                    className="flex-1 py-4 rounded-xl font-display font-bold text-xs tracking-widest uppercase border border-white/10 hover:bg-white/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={creating}
                    className="flex-1 py-4 rounded-xl font-display font-bold text-xs tracking-widest uppercase bg-brand text-white hover:bg-brand-dark transition-all disabled:opacity-50"
                  >
                    {creating ? 'Starting...' : 'Start Chat'}
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
