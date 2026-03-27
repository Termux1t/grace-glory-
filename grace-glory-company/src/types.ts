import { LucideIcon } from 'lucide-react';

export type ServiceKey = 
  | 'loans' 
  | 'supplies' 
  | 'construction' 
  | 'clearing' 
  | 'electrical' 
  | 'carpentry' 
  | 'plumbing' 
  | 'catering';

export interface Highlight {
  label: string;
  value: string;
}

export interface Service {
  id: number;
  key: ServiceKey;
  title: string;
  description: string;
  icon: LucideIcon;
  tag: string;
  highlights: Highlight[];
  body: string;
  image: string;
}

export type LoanStatus = 'pending' | 'under_review' | 'approved' | 'rejected';
export type EnquiryStatus = 'pending' | 'in_progress' | 'resolved';
export type UserRole = 'user' | 'admin';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar_url?: string;
  is_suspended: boolean;
  created_at: string;
}

export interface Enquiry {
  id: string;
  user_id?: string;
  full_name: string;
  phone: string;
  email?: string;
  service: string;
  message: string;
  admin_response?: string;
  status: EnquiryStatus;
  attachment_url?: string;
  attachment_name?: string;
  created_at: string;
}

export interface LoanApplication {
  id: string;
  user_id?: string;
  full_name: string;
  national_id: string;
  date_of_birth: string;
  phone: string;
  employment_status: string;
  employer_name?: string;
  monthly_income: number;
  loan_amount: number;
  repayment_period: string;
  purpose: string;
  kin_name: string;
  kin_phone: string;
  status: LoanStatus;
  id_document_url?: string;
  income_proof_url?: string;
  admin_note?: string;
  created_at: string;
}

export type ConversationStatus = 'open' | 'closed';

export interface Conversation {
  id: string;
  user_id: string;
  admin_id?: string;
  subject: string;
  status: ConversationStatus;
  created_at: string;
  updated_at: string;
  unread_count?: number;
  last_message?: Message;
  user?: UserProfile;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content?: string;
  file_url?: string;
  file_name?: string;
  file_type?: string;
  file_size?: number;
  is_read: boolean;
  created_at: string;
}
