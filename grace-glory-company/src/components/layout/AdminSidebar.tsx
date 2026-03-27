import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  MessageSquare, 
  Banknote, 
  Settings, 
  LogOut, 
  ArrowLeft,
  Mail
} from 'lucide-react';
import { supabase } from '../../lib/supabase/client';

export const AdminSidebar: React.FC = () => {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [adminId, setAdminId] = useState<string | null>(null);

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setAdminId(session?.user?.id || null);
    };
    getSession();
  }, []);

  useEffect(() => {
    if (!adminId) return;

    const fetchUnreadCount = async () => {
      const { count } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false)
        .neq('sender_id', adminId);
      
      setUnreadCount(count || 0);
    };

    fetchUnreadCount();

    const channel = supabase
      .channel('admin-unread-messages')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
        fetchUnreadCount();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [adminId]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const navItems = [
    { name: 'Overview', icon: LayoutDashboard, href: '/admin' },
    { name: 'Users', icon: Users, href: '/admin/users' },
    { name: 'Enquiries', icon: MessageSquare, href: '/admin/enquiries' },
    { name: 'Loan Applications', icon: Banknote, href: '/admin/loans' },
    { name: 'Messages', icon: Mail, href: '/admin/chat', badge: unreadCount },
    { name: 'Settings', icon: Settings, href: '/admin/settings' },
  ];

  return (
    <div className="w-64 h-full bg-surface-1 border-r border-white/5 flex flex-col p-8">
      <div className="mb-12">
        <NavLink to="/" className="flex items-center gap-1 group">
          <span className="text-2xl font-display font-bold text-brand">Grace</span>
          <span className="text-2xl font-display font-bold text-text-primary">Glory</span>
        </NavLink>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            end={item.href === '/admin'}
            className={({ isActive }) => 
              `flex items-center justify-between px-6 py-4 rounded-[12px] font-display font-bold text-[10px] tracking-widest uppercase transition-all duration-300 ${
                isActive 
                  ? 'bg-brand text-white shadow-[0_0_20px_rgba(192,0,26,0.3)]' 
                  : 'text-text-muted hover:text-text-primary hover:bg-white/5'
              }`
            }
          >
            <div className="flex items-center gap-4">
              <item.icon size={20} />
              {item.name}
            </div>
            {item.badge !== undefined && item.badge > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                window.location.pathname.startsWith(item.href) ? 'bg-white text-brand' : 'bg-brand text-white'
              }`}>
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="pt-8 border-t border-white/5 space-y-2">
        <NavLink 
          to="/" 
          className="flex items-center gap-4 px-6 py-4 rounded-[12px] font-display font-bold text-sm tracking-widest uppercase text-text-muted hover:text-text-primary hover:bg-white/5 transition-all"
        >
          <ArrowLeft size={20} />
          Back to Site
        </NavLink>
        <button 
          onClick={handleSignOut}
          className="w-full flex items-center gap-4 px-6 py-4 rounded-[12px] font-display font-bold text-sm tracking-widest uppercase text-error hover:bg-error/10 transition-all"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </div>
  );
};
