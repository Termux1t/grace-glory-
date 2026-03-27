import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase/client';
import { useAuth } from '../hooks/useAuth';
import { Conversation, Message, UserProfile } from '../types';
import { ArrowLeft, Send, Paperclip, FileText, Download, Check, CheckCheck, X, Image as ImageIcon, User, Phone, Mail, Calendar, ExternalLink, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

export const AdminChatConversation: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: admin } = useAuth();
  const navigate = useNavigate();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!id || !admin) return;

    const fetchChatData = async () => {
      const { data: conv, error: convError } = await supabase
        .from('conversations')
        .select(`
          *,
          user:profiles!user_id(*)
        `)
        .eq('id', id)
        .single();

      if (convError) {
        console.error('Error fetching conversation:', convError);
        navigate('/admin/chat');
        return;
      }

      setConversation(conv);

      const { data: msgs, error: msgsError } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', id)
        .order('created_at', { ascending: true });

      if (msgs) setMessages(msgs);
      setLoading(false);
      setTimeout(scrollToBottom, 100);

      // Mark messages as read
      await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('conversation_id', id)
        .neq('sender_id', admin.id);
    };

    fetchChatData();

    // Realtime subscription
    const channel = supabase
      .channel(`admin-chat-${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, (payload) => {
        const newMsg = payload.new as Message;
        setMessages(prev => [...prev, newMsg]);
        setTimeout(scrollToBottom, 100);

        // Mark as read if it's from user
        if (newMsg.sender_id !== admin.id) {
          supabase
            .from('messages')
            .update({ is_read: true })
            .eq('id', newMsg.id);
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, (payload) => {
        const updatedMsg = payload.new as Message;
        setMessages(prev => prev.map(m => m.id === updatedMsg.id ? updatedMsg : m));
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversations', filter: `id=eq.${id}` }, (payload) => {
        const updatedConv = payload.new as Conversation;
        setConversation(prev => prev ? { ...prev, status: updatedConv.status } : null);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, admin, navigate]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!admin || !id || (!newMessage.trim())) return;

    const content = newMessage.trim();
    setNewMessage('');

    const { error } = await supabase
      .from('messages')
      .insert({
        conversation_id: id,
        sender_id: admin.id,
        content
      });

    if (error) {
      console.error('Error sending message:', error);
      setNewMessage(content);
    } else {
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', id);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !admin || !id) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    if (!allowedTypes.includes(file.type)) {
      alert('Invalid file type. Allowed: PDF, JPG, PNG, WEBP, DOC, DOCX, XLSX');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('File size too large. Max 5MB.');
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `chat/${id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('chat-files')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('chat-files')
        .getPublicUrl(filePath);

      const { error: msgError } = await supabase
        .from('messages')
        .insert({
          conversation_id: id,
          sender_id: admin.id,
          file_url: publicUrl,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size
        });

      if (msgError) throw msgError;

      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', id);

    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Failed to upload file.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const toggleStatus = async () => {
    if (!conversation) return;
    const newStatus = conversation.status === 'open' ? 'closed' : 'open';
    const { error } = await supabase
      .from('conversations')
      .update({ status: newStatus })
      .eq('id', id);

    if (!error) {
      setConversation({ ...conversation, status: newStatus });
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-full bg-surface-1 overflow-hidden">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="p-6 bg-surface-2 border-b border-white/5 flex items-center gap-6 sticky top-0 z-10">
          <button 
            onClick={() => navigate('/admin/chat')}
            className="p-2 hover:bg-white/5 rounded-full transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-display font-bold truncate">{conversation?.subject}</h2>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${conversation?.status === 'open' ? 'bg-success' : 'bg-text-subtle'}`} />
              <span className="text-xs text-text-muted font-body uppercase tracking-widest">
                {conversation?.status === 'open' ? 'Active' : 'Closed'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleStatus}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-display font-bold text-[10px] uppercase tracking-widest transition-all ${
                conversation?.status === 'open' 
                  ? 'bg-brand/10 text-brand hover:bg-brand hover:text-white' 
                  : 'bg-success/10 text-success hover:bg-success hover:text-white'
              }`}
            >
              {conversation?.status === 'open' ? (
                <><XCircle size={14} /> Close Chat</>
              ) : (
                <><CheckCircle2 size={14} /> Reopen Chat</>
              )}
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
          {messages.map((msg, index) => {
            const isMe = msg.sender_id === admin?.id;
            const showDate = index === 0 || format(new Date(messages[index - 1].created_at), 'yyyy-MM-dd') !== format(new Date(msg.created_at), 'yyyy-MM-dd');

            return (
              <React.Fragment key={msg.id}>
                {showDate && (
                  <div className="flex justify-center my-8">
                    <span className="px-4 py-1 bg-surface-3 rounded-full text-[10px] uppercase tracking-widest text-text-subtle font-bold font-display">
                      {format(new Date(msg.created_at), 'MMMM d, yyyy')}
                    </span>
                  </div>
                )}
                <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] space-y-1 ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className={`p-4 rounded-2xl shadow-sm ${
                      isMe ? 'bg-brand text-white rounded-tr-none' : 'bg-surface-3 text-text-primary rounded-tl-none'
                    }`}>
                      {msg.content && <p className="font-body leading-relaxed whitespace-pre-wrap">{msg.content}</p>}
                      
                      {msg.file_url && (
                        <div className={`space-y-3 ${msg.content ? 'mt-4 pt-4 border-t border-white/10' : ''}`}>
                          {msg.file_type?.startsWith('image/') ? (
                            <div className="rounded-lg overflow-hidden border border-white/10">
                              <img 
                                src={msg.file_url} 
                                alt={msg.file_name} 
                                className="max-w-full h-auto"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          ) : (
                            <div className="flex items-center gap-4 p-3 bg-black/20 rounded-xl border border-white/5">
                              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                                <FileText size={20} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold truncate">{msg.file_name}</p>
                                <p className="text-[10px] opacity-60">{(msg.file_size! / 1024).toFixed(1)} KB</p>
                              </div>
                              <a 
                                href={msg.file_url} 
                                download={msg.file_name}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                              >
                                <Download size={18} />
                              </a>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 px-1">
                      <span className="text-[10px] text-text-subtle font-mono">
                        {format(new Date(msg.created_at), 'h:mm a')}
                      </span>
                      {isMe && (
                        <span className="text-text-subtle">
                          {msg.is_read ? <CheckCheck size={12} className="text-brand" /> : <Check size={12} />}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-surface-2 border-t border-white/5">
          {conversation?.status === 'closed' ? (
            <div className="p-4 bg-surface-3 rounded-2xl text-center border border-white/5">
              <p className="text-text-muted font-body text-sm">This conversation has been closed. Reopen it to send messages.</p>
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="flex items-center gap-4">
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xlsx"
              />
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="p-4 bg-surface-3 text-text-subtle hover:text-brand rounded-2xl border border-white/5 transition-all disabled:opacity-50"
              >
                <Paperclip size={20} />
              </button>
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  placeholder="Type your message..." 
                  className="input-field pr-12"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim() || uploading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-brand hover:text-brand-dark transition-colors disabled:opacity-30"
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* User Profile Panel */}
      <div className="w-96 bg-surface-2 border-l border-white/5 p-8 hidden xl:block overflow-y-auto">
        <div className="text-center mb-8">
          <div className="w-24 h-24 rounded-full bg-brand/10 flex items-center justify-center text-brand font-bold font-display text-3xl mx-auto mb-4">
            {conversation?.user?.avatar_url ? (
              <img src={conversation.user.avatar_url} className="w-full h-full rounded-full object-cover" />
            ) : (
              conversation?.user?.full_name?.charAt(0) || 'U'
            )}
          </div>
          <h3 className="text-2xl font-display font-bold">{conversation?.user?.full_name}</h3>
          <p className="text-text-muted font-body text-sm">Customer</p>
        </div>

        <div className="space-y-8">
          <div className="space-y-4">
            <h4 className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Contact Details</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-text-primary">
                <Mail size={16} className="text-brand" />
                <span className="text-sm font-body truncate">{conversation?.user?.email}</span>
              </div>
              <div className="flex items-center gap-3 text-text-primary">
                <Phone size={16} className="text-brand" />
                <span className="text-sm font-mono">{conversation?.user?.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-text-primary">
                <Calendar size={16} className="text-brand" />
                <span className="text-sm font-body">Joined {conversation?.user?.created_at ? format(new Date(conversation.user.created_at), 'MMM yyyy') : 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 space-y-4">
            <h4 className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Quick Actions</h4>
            <div className="space-y-2">
              <button className="w-full py-3 px-4 bg-surface-3 hover:bg-white/5 rounded-xl text-xs font-bold font-display flex items-center justify-between transition-all">
                View Loan History <ExternalLink size={14} />
              </button>
              <button className="w-full py-3 px-4 bg-surface-3 hover:bg-white/5 rounded-xl text-xs font-bold font-display flex items-center justify-between transition-all">
                View Enquiries <ExternalLink size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
