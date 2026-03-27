import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase/client';
import { useAuth } from '../hooks/useAuth';
import { Conversation, Message } from '../types';
import { ArrowLeft, Send, Paperclip, FileText, Download, Check, CheckCheck, X, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

export const ChatConversation: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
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
    if (!id || !user) return;

    const fetchChatData = async () => {
      const { data: conv, error: convError } = await supabase
        .from('conversations')
        .select('*')
        .eq('id', id)
        .single();

      if (convError) {
        console.error('Error fetching conversation:', convError);
        navigate('/dashboard/chat');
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
        .neq('sender_id', user.id);
    };

    fetchChatData();

    // Realtime subscription
    const channel = supabase
      .channel(`chat-${id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${id}` }, (payload) => {
        const newMsg = payload.new as Message;
        setMessages(prev => [...prev, newMsg]);
        setTimeout(scrollToBottom, 100);

        // Mark as read if it's from admin
        if (newMsg.sender_id !== user.id) {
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
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, user, navigate]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!user || !id || (!newMessage.trim())) return;

    const content = newMessage.trim();
    setNewMessage('');

    const { error } = await supabase
      .from('messages')
      .insert({
        conversation_id: id,
        sender_id: user.id,
        content
      });

    if (error) {
      console.error('Error sending message:', error);
      setNewMessage(content); // Restore message on error
    } else {
      // Update conversation updated_at
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', id);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !id) return;

    // Validate file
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
          sender_id: user.id,
          file_url: publicUrl,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size
        });

      if (msgError) throw msgError;

      // Update conversation updated_at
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

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface-1">
      {/* Header */}
      <div className="p-6 bg-surface-2 border-b border-white/5 flex items-center gap-6 sticky top-0 z-10">
        <button 
          onClick={() => navigate('/dashboard/chat')}
          className="p-2 hover:bg-white/5 rounded-full transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex-1">
          <h2 className="text-2xl font-display font-bold truncate">{conversation?.subject}</h2>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${conversation?.status === 'open' ? 'bg-success' : 'bg-text-subtle'}`} />
            <span className="text-xs text-text-muted font-body uppercase tracking-widest">
              {conversation?.status === 'open' ? 'Active' : 'Closed'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
        {messages.map((msg, index) => {
          const isMe = msg.sender_id === user?.id;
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
            <p className="text-text-muted font-body text-sm">This conversation has been closed.</p>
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
  );
};
