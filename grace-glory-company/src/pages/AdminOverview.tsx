import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase/client';
import { Users, MessageSquare, Banknote, Clock, CheckCircle2, TrendingUp, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar 
} from 'recharts';
import ReactMarkdown from 'react-markdown';
import { motion } from 'motion/react';

export const AdminOverview: React.FC = () => {
  const [stats, setStats] = useState({ users: 0, enquiries: 0, loans: 0 });
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const fetchStats = async () => {
    const { count: usersCount } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    const { count: enquiriesCount } = await supabase
      .from('enquiries')
      .select('*', { count: 'exact', head: true });

    const { count: loansCount } = await supabase
      .from('loan_applications')
      .select('*', { count: 'exact', head: true });

    setStats({ 
      users: usersCount || 0, 
      enquiries: enquiriesCount || 0, 
      loans: loansCount || 0 
    });
  };

  const fetchAIAnalysis = async () => {
    setAnalysisLoading(true);
    setAnalysisError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('No session');

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();
      if (result.error) throw new Error(result.error);
      setAnalysis(result.analysis);
    } catch (error: any) {
      console.error('AI Analysis Error:', error);
      setAnalysisError(error.message || 'Failed to fetch analysis');
    } finally {
      setAnalysisLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchAIAnalysis();
  }, []);

  const chartData = [
    { name: 'Mon', enquiries: 4, loans: 2 },
    { name: 'Tue', enquiries: 7, loans: 3 },
    { name: 'Wed', enquiries: 5, loans: 1 },
    { name: 'Thu', enquiries: 9, loans: 4 },
    { name: 'Fri', enquiries: 12, loans: 6 },
    { name: 'Sat', enquiries: 8, loans: 3 },
    { name: 'Sun', enquiries: 6, loans: 2 },
  ];

  return (
    <div className="p-12">
      <div className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-display font-bold mb-4">Admin Overview</h1>
          <p className="text-text-muted text-lg font-body">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} • Elite Management Suite
          </p>
        </div>
        <div className="flex gap-4">
          <button className="btn-outline !px-6 !py-3 !text-sm">Export Data</button>
          <button className="btn-primary !px-6 !py-3 !text-sm">System Settings</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
        {[
          { label: "Total Users", value: stats.users, icon: Users, color: "brand" },
          { label: "Total Enquiries", value: stats.enquiries, icon: MessageSquare, color: "blue" },
          { label: "Loan Applications", value: stats.loans, icon: Banknote, color: "brand" },
          { label: "Active Sessions", value: 12, icon: TrendingUp, color: "success" }
        ].map((stat, i) => (
          <div key={i} className="card-public p-8 border-white/5">
            <div className={`w-12 h-12 bg-${stat.color}/10 rounded-badge flex items-center justify-center text-${stat.color} mb-6`}>
              <stat.icon size={24} />
            </div>
            <span className="text-4xl font-display font-bold block mb-2">{stat.value}</span>
            <span className="text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* AI Analysis Panel */}
      <div className="mb-12">
        <div className="card-public p-10 border-brand/20 bg-gradient-to-br from-surface-2 to-surface-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand/5 blur-[100px] -mr-32 -mt-32" />
          
          <div className="flex items-center justify-between mb-10 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brand/10 rounded-xl flex items-center justify-center text-brand">
                <Sparkles size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-display font-bold">AI Business Analysis</h3>
                <span className="text-[10px] uppercase tracking-[0.3em] text-brand font-bold font-display">Powered by Claude 3</span>
              </div>
            </div>
            <button 
              onClick={fetchAIAnalysis}
              disabled={analysisLoading}
              className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all disabled:opacity-50"
            >
              <RefreshCw size={20} className={analysisLoading ? 'animate-spin' : ''} />
            </button>
          </div>

          <div className="relative z-10">
            {analysisLoading ? (
              <div className="space-y-4 animate-pulse">
                <div className="h-4 bg-white/5 rounded w-3/4" />
                <div className="h-4 bg-white/5 rounded w-1/2" />
                <div className="h-4 bg-white/5 rounded w-5/6" />
                <div className="h-4 bg-white/5 rounded w-2/3" />
              </div>
            ) : analysisError ? (
              <div className="flex items-center gap-4 p-6 bg-error/10 border border-error/20 rounded-2xl text-error">
                <AlertCircle size={24} />
                <div>
                  <p className="font-bold font-display">Analysis Error</p>
                  <p className="text-sm font-body opacity-80">{analysisError}</p>
                </div>
              </div>
            ) : analysis ? (
              <div className="prose prose-invert max-w-none prose-p:font-body prose-p:text-text-muted prose-headings:font-display prose-headings:text-text-primary prose-strong:text-brand">
                <ReactMarkdown>{analysis}</ReactMarkdown>
              </div>
            ) : (
              <p className="text-text-muted font-body italic">No analysis available. Click refresh to generate.</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        <div className="card-public p-8 border-white/5">
          <h3 className="text-2xl font-display font-bold mb-8">Enquiries vs Loans (7 Days)</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
                <XAxis dataKey="name" stroke="#5a5a5a" fontSize={12} />
                <YAxis stroke="#5a5a5a" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#C0001A' }}
                />
                <Line type="monotone" dataKey="enquiries" stroke="#C0001A" strokeWidth={3} dot={{ fill: '#C0001A' }} />
                <Line type="monotone" dataKey="loans" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-public p-8 border-white/5">
          <h3 className="text-2xl font-display font-bold mb-8">Service Popularity</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
                <XAxis dataKey="name" stroke="#5a5a5a" fontSize={12} />
                <YAxis stroke="#5a5a5a" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                />
                <Bar dataKey="enquiries" fill="#C0001A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-public p-8 border-white/5">
        <h3 className="text-2xl font-display font-bold mb-8">Recent System Activity</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase tracking-[0.3em] text-text-muted font-bold font-display">
                <th className="pb-6">Type</th>
                <th className="pb-6">User</th>
                <th className="pb-6">Description</th>
                <th className="pb-6">Timestamp</th>
                <th className="pb-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {[1, 2, 3, 4, 5].map(i => (
                <tr key={i} className="group hover:bg-white/5 transition-colors">
                  <td className="py-6 font-bold font-display">Enquiry</td>
                  <td className="py-6 font-body">John Doe</td>
                  <td className="py-6 text-text-muted font-body">New enquiry for Construction services.</td>
                  <td className="py-6 text-text-subtle font-mono text-xs">2026-03-22 14:30</td>
                  <td className="py-6">
                    <span className="px-3 py-1 bg-brand/10 text-brand rounded-full text-[10px] uppercase tracking-widest font-bold font-display">Pending</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
