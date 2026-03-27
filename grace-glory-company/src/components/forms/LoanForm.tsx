import React, { useState, useRef } from 'react';
import { Send, CheckCircle2, Paperclip, X, FileText } from 'lucide-react';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { supabase } from '../../lib/supabase/client';
import { useAuth } from '../../hooks/useAuth';
import emailjs from '@emailjs/browser';

export const LoanForm = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha>(null);
  const idInputRef = useRef<HTMLInputElement>(null);
  const incomeInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    nationalId: '',
    dob: '',
    phone: '',
    employmentStatus: 'Employed',
    employerName: '',
    monthlyIncome: '',
    loanAmount: '',
    repaymentPeriod: '1 Month',
    purpose: '',
    kinName: '',
    kinPhone: ''
  });

  const [idDocument, setIdDocument] = useState<File | null>(null);
  const [incomeProof, setIncomeProof] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'id' | 'income') => {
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
      if (type === 'id') setIdDocument(file);
      else setIncomeProof(file);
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
      let idUrl = null;
      let incomeUrl = null;

      if (idDocument) {
        const fileExt = idDocument.name.split('.').pop();
        const fileName = `id_${Math.random()}.${fileExt}`;
        const filePath = `${user?.id || 'anonymous'}/${fileName}`;
        const { error: uploadError } = await supabase.storage.from('loan-documents').upload(filePath, idDocument);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('loan-documents').getPublicUrl(filePath);
        idUrl = publicUrl;
      }

      if (incomeProof) {
        const fileExt = incomeProof.name.split('.').pop();
        const fileName = `income_${Math.random()}.${fileExt}`;
        const filePath = `${user?.id || 'anonymous'}/${fileName}`;
        const { error: uploadError } = await supabase.storage.from('loan-documents').upload(filePath, incomeProof);
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('loan-documents').getPublicUrl(filePath);
        incomeUrl = publicUrl;
      }

      // 1. Save to Supabase
      const { error: supabaseError } = await supabase
        .from('loan_applications')
        .insert({
          user_id: user?.id || null,
          full_name: formData.fullName,
          national_id: formData.nationalId,
          date_of_birth: formData.dob,
          phone: formData.phone,
          employment_status: formData.employmentStatus,
          employer_name: formData.employerName,
          monthly_income: parseFloat(formData.monthlyIncome),
          loan_amount: parseFloat(formData.loanAmount),
          repayment_period: formData.repaymentPeriod,
          purpose: formData.purpose,
          kin_name: formData.kinName,
          kin_phone: formData.kinPhone,
          id_document_url: idUrl,
          income_proof_url: incomeUrl
        });

      if (supabaseError) throw supabaseError;

      // 2. Send Email via EmailJS
      if (import.meta.env.VITE_EMAILJS_PUBLIC_KEY) {
        await emailjs.send(
          import.meta.env.VITE_EMAILJS_SERVICE_ID,
          import.meta.env.VITE_EMAILJS_LOAN_TEMPLATE,
          {
            full_name: formData.fullName,
            national_id: formData.nationalId,
            date_of_birth: formData.dob,
            phone: formData.phone,
            email: user?.email || 'N/A',
            employment_status: formData.employmentStatus,
            employer_name: formData.employerName,
            monthly_income: formData.monthlyIncome,
            loan_amount: formData.loanAmount,
            repayment_period: formData.repaymentPeriod,
            purpose: formData.purpose,
            kin_name: formData.kinName,
            kin_phone: formData.kinPhone,
            id_document_url: idUrl || 'No ID document',
            income_proof_url: incomeUrl || 'No income proof'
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

  return (
    <div className="mt-8">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="btn-outline w-full !rounded-[100px] flex items-center justify-center gap-2"
      >
        {isOpen ? 'Close Application' : 'Apply for a Loan'}
      </button>

      <div 
        className={`overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? 'max-h-[3000px] mt-8 opacity-100' : 'max-h-0 opacity-0'}`}
      >
        {status === 'success' ? (
          <div className="p-8 bg-success/10 border border-success/20 rounded-[20px] text-center">
            <CheckCircle2 className="mx-auto text-success mb-4" size={48} />
            <h3 className="text-2xl font-display font-bold mb-2">Application Submitted</h3>
            <p className="text-text-muted font-body">We will contact you within 24 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 p-8 bg-surface-3 rounded-[20px] border border-border">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">National ID Number</label>
                <input 
                  required 
                  type="text" 
                  className="input-field" 
                  placeholder="123456789"
                  value={formData.nationalId}
                  onChange={e => setFormData({...formData, nationalId: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Date of Birth</label>
                <input 
                  required 
                  type="date" 
                  className="input-field"
                  value={formData.dob}
                  onChange={e => setFormData({...formData, dob: e.target.value})}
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Employment Status</label>
                <select 
                  required 
                  className="input-field appearance-none"
                  value={formData.employmentStatus}
                  onChange={e => setFormData({...formData, employmentStatus: e.target.value})}
                >
                  <option value="Employed">Employed</option>
                  <option value="Self-Employed">Self-Employed</option>
                  <option value="Unemployed">Unemployed</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Employer Name</label>
                <input 
                  required={formData.employmentStatus === 'Employed'}
                  type="text" 
                  className="input-field" 
                  placeholder="Company Name"
                  value={formData.employerName}
                  onChange={e => setFormData({...formData, employerName: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Monthly Income (Pula)</label>
                <input 
                  required 
                  type="number" 
                  className="input-field" 
                  placeholder="5000"
                  value={formData.monthlyIncome}
                  onChange={e => setFormData({...formData, monthlyIncome: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Loan Amount (Pula)</label>
                <input 
                  required 
                  type="number" 
                  className="input-field" 
                  placeholder="10000"
                  value={formData.loanAmount}
                  onChange={e => setFormData({...formData, loanAmount: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Repayment Period</label>
                <select 
                  required 
                  className="input-field appearance-none"
                  value={formData.repaymentPeriod}
                  onChange={e => setFormData({...formData, repaymentPeriod: e.target.value})}
                >
                  <option value="1 Month">1 Month</option>
                  <option value="3 Months">3 Months</option>
                  <option value="6 Months">6 Months</option>
                  <option value="12 Months">12 Months</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Purpose of Loan</label>
                <input 
                  required 
                  type="text" 
                  className="input-field" 
                  placeholder="Business, Emergency, etc."
                  value={formData.purpose}
                  onChange={e => setFormData({...formData, purpose: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Next of Kin Name</label>
                <input 
                  required 
                  type="text" 
                  className="input-field" 
                  placeholder="Full Name"
                  value={formData.kinName}
                  onChange={e => setFormData({...formData, kinName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Next of Kin Phone</label>
                <input 
                  required 
                  type="tel" 
                  className="input-field" 
                  placeholder="+267 76 000 000"
                  value={formData.kinPhone}
                  onChange={e => setFormData({...formData, kinPhone: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Upload ID Document</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="file" 
                    ref={idInputRef}
                    onChange={e => handleFileChange(e, 'id')}
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                  <button 
                    type="button"
                    onClick={() => idInputRef.current?.click()}
                    className="flex-1 flex items-center gap-2 px-4 py-3 bg-surface-2 border border-border rounded-xl text-xs font-bold hover:border-brand/30 transition-colors"
                  >
                    <Paperclip size={16} />
                    {idDocument ? 'Change ID' : 'Choose ID'}
                  </button>
                  {idDocument && (
                    <button 
                      type="button"
                      onClick={() => setIdDocument(null)}
                      className="p-2 text-text-muted hover:text-error transition-colors"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">Upload Proof of Income</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="file" 
                    ref={incomeInputRef}
                    onChange={e => handleFileChange(e, 'income')}
                    className="hidden"
                    accept=".pdf,.jpg,.jpeg,.png,.docx"
                  />
                  <button 
                    type="button"
                    onClick={() => incomeInputRef.current?.click()}
                    className="flex-1 flex items-center gap-2 px-4 py-3 bg-surface-2 border border-border rounded-xl text-xs font-bold hover:border-brand/30 transition-colors"
                  >
                    <Paperclip size={16} />
                    {incomeProof ? 'Change Proof' : 'Choose Proof'}
                  </button>
                  {incomeProof && (
                    <button 
                      type="button"
                      onClick={() => setIncomeProof(null)}
                      className="p-2 text-text-muted hover:text-error transition-colors"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-center py-4 bg-surface-2 rounded-[14px] border border-border">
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
              className="w-full btn-primary py-5 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Application'} <Send size={20} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
