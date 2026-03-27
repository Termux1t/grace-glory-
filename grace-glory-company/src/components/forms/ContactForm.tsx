import React, { useState, useRef } from 'react';
import { Send, CheckCircle2, Paperclip, X, FileText } from 'lucide-react';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { supabase } from '../../lib/supabase/client';
import { useAuth } from '../../hooks/useAuth';
import emailjs from '@emailjs/browser';
import { SERVICES } from '../../constants';

export const ContactForm = () => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    service: '',
    message: ''
  });

  const [attachment, setAttachment] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        alert("Only PDF, JPG, PNG, and DOCX files are allowed");
        return;
      }
      setAttachment(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      alert("Please verify that you are human.");
      return;
    }
    setIsSubmitting(true);
    
    try {
      let attachmentUrl = null;
      let attachmentName = null;

      if (attachment) {
        const fileExt = attachment.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${user?.id || 'anonymous'}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('enquiry-attachments')
          .upload(filePath, attachment);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('enquiry-attachments')
          .getPublicUrl(filePath);
        
        attachmentUrl = publicUrl;
        attachmentName = attachment.name;
      }

      // 1. Save to Supabase
      const { error: supabaseError } = await supabase
        .from('enquiries')
        .insert({
          user_id: user?.id || null,
          full_name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          service: formData.service,
          message: formData.message,
          attachment_url: attachmentUrl,
          attachment_name: attachmentName
        });

      if (supabaseError) throw supabaseError;

      // 2. Send Email via EmailJS
      if (import.meta.env.VITE_EMAILJS_PUBLIC_KEY) {
        await emailjs.send(
          import.meta.env.VITE_EMAILJS_SERVICE_ID,
          import.meta.env.VITE_EMAILJS_CONTACT_TEMPLATE,
          {
            from_name: formData.fullName,
            from_email: formData.email,
            phone: formData.phone,
            service: formData.service,
            message: formData.message,
            attachment_url: attachmentUrl || 'No attachment'
          },
          import.meta.env.VITE_EMAILJS_PUBLIC_KEY
        );
      }

      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === 'success') {
    return (
      <div className="p-12 bg-surface-2 rounded-[20px] border border-border text-center shadow-2xl">
        <CheckCircle2 className="mx-auto text-success mb-6" size={64} />
        <h3 className="text-3xl font-display font-bold mb-4">Message Sent!</h3>
        <p className="text-text-muted text-lg font-body mb-8">
          Thank you for reaching out. Our team will get back to you shortly.
        </p>
        <button onClick={() => setStatus('idle')} className="btn-outline">Send Another Message</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-12 bg-surface-2 rounded-[20px] border border-border space-y-8 shadow-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Full Name</label>
          <input 
            required 
            type="text" 
            className="input-field" 
            placeholder="John Doe"
            value={formData.fullName}
            onChange={e => setFormData({...formData, fullName: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Phone Number</label>
          <input 
            required 
            type="tel" 
            className="input-field" 
            placeholder="+267 76 000 000"
            value={formData.phone}
            onChange={e => setFormData({...formData, phone: e.target.value})}
          />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Email Address</label>
        <input 
          required 
          type="email" 
          className="input-field" 
          placeholder="john@example.com"
          value={formData.email}
          onChange={e => setFormData({...formData, email: e.target.value})}
        />
      </div>
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Service Required</label>
        <div className="relative">
          <select 
            required 
            className="input-field appearance-none"
            value={formData.service}
            onChange={e => setFormData({...formData, service: e.target.value})}
          >
            <option value="">Select a service</option>
            {SERVICES.map(s => <option key={s.id} value={s.title}>{s.title}</option>)}
            <option value="Multiple Services">Multiple Services</option>
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
            <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1L6 6L11 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Message</label>
        <textarea 
          required 
          rows={5} 
          className="input-field resize-none" 
          placeholder="Tell us about your project..."
          value={formData.message}
          onChange={e => setFormData({...formData, message: e.target.value})}
        ></textarea>
      </div>

      <div className="space-y-4">
        <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Attach a document (optional)</label>
        <div className="flex items-center gap-4">
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png,.docx"
          />
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-6 py-3 bg-surface-3 border border-border rounded-xl text-sm font-bold hover:border-brand/30 transition-colors"
          >
            <Paperclip size={18} />
            {attachment ? 'Change File' : 'Choose File'}
          </button>
          {attachment && (
            <div className="flex items-center gap-2 px-4 py-2 bg-brand/10 border border-brand/20 rounded-xl">
              <FileText size={16} className="text-brand" />
              <span className="text-xs font-bold truncate max-w-[150px]">{attachment.name}</span>
              <button 
                type="button"
                onClick={() => setAttachment(null)}
                className="text-text-muted hover:text-error transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
        <p className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Allowed: PDF, JPG, PNG, DOCX — Max 5MB</p>
      </div>

      <div className="flex justify-center py-4 bg-surface-3 rounded-[14px] border border-border">
        <HCaptcha
          sitekey={import.meta.env.VITE_HCAPTCHA_SITE_KEY || "10000000-ffff-ffff-ffff-000000000001"}
          onVerify={(token) => setCaptchaToken(token)}
          onExpire={() => setCaptchaToken(null)}
          ref={captchaRef}
          theme="dark"
        />
      </div>

      {status === 'error' && <p className="text-error text-sm text-center font-body">An error occurred. Please try again.</p>}
      <button 
        type="submit" 
        disabled={isSubmitting || !captchaToken} 
        className="w-full btn-primary py-6 text-lg flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? 'Sending...' : 'Send Message'} <Send size={20} />
      </button>
    </form>
  );
};
