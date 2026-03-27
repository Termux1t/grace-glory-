import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase/client';
import { UserProfile } from '../types';
import { Search, MoreVertical, Shield, UserX, UserCheck } from 'lucide-react';

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (data) setUsers(data);
      setLoading(false);
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter(user => 
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleRole = async (userId: string, currentRole: 'admin' | 'user') => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId);

    if (!error) {
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
    }
  };

  return (
    <div className="p-12">
      <div className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-display font-bold mb-4">User Management</h1>
          <p className="text-text-muted text-lg font-body">Manage all registered users and their roles.</p>
        </div>
        <div className="relative w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-subtle" size={20} />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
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
            <p className="text-text-muted font-body">Loading users...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">
                  <th className="pb-6">User</th>
                  <th className="pb-6">Contact</th>
                  <th className="pb-6">Role</th>
                  <th className="pb-6">Joined</th>
                  <th className="pb-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="group hover:bg-white/5 transition-colors">
                    <td className="py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-brand/10 rounded-full flex items-center justify-center text-brand font-bold font-display">
                          {user.full_name?.[0]}
                        </div>
                        <div>
                          <p className="font-bold font-display">{user.full_name}</p>
                          <p className="text-xs text-text-subtle font-mono">{user.id.slice(0, 8)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-6">
                      <p className="text-sm font-body">{user.email}</p>
                      <p className="text-xs text-text-muted font-body">{user.phone}</p>
                    </td>
                    <td className="py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold font-display ${
                        user.role === 'admin' ? 'bg-brand/10 text-brand' : 'bg-surface-3 text-text-muted'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-6 text-text-subtle font-mono text-xs">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => toggleRole(user.id, user.role)}
                          className="p-2 text-text-subtle hover:text-brand transition-colors"
                          title={user.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
                        >
                          <Shield size={18} />
                        </button>
                        <button className="p-2 text-text-subtle hover:text-error transition-colors">
                          <UserX size={18} />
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
    </div>
  );
};
