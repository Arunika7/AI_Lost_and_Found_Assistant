import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, CheckCircle2, AlertCircle, FileText, 
  MapPin, Calendar, Check, ExternalLink, Cpu, Eye, Mail, User
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [myItems, setMyItems] = useState([]);
  const [matches, setMatches] = useState([]);
  const [activeTab, setActiveTab] = useState('matches');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, itemsRes, matchesRes] = await Promise.all([
        API.get('/dashboard/stats'),
        API.get('/items/user/my-items'),
        API.get('/matches/my-matches'),
      ]);
      setStats(statsRes.data);
      setMyItems(itemsRes.data);
      setMatches(matchesRes.data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkResolved = async (itemId) => {
    try {
      await API.put(`/items/${itemId}/resolve`);
      fetchDashboardData();
    } catch (err) {
      console.error('Error resolving item:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            User Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Welcome back, <span className="text-indigo-400 font-semibold">{user?.full_name}</span>! Track your AI matches and reports.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="self-start md:self-auto text-xs px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition-colors border border-slate-700"
        >
          Refresh Data
        </button>
      </div>

      {/* Stats Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Reported Lost</div>
          <div className="text-3xl font-black text-red-400">{stats?.total_lost || 0}</div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Reported Found</div>
          <div className="text-3xl font-black text-emerald-400">{stats?.total_found || 0}</div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 space-y-2">
          <div className="text-indigo-300 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-400" /> AI Matches
          </div>
          <div className="text-3xl font-black text-indigo-400">{stats?.total_matches || 0}</div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-2">
          <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Resolved Items</div>
          <div className="text-3xl font-black text-purple-400">{stats?.total_resolved || 0}</div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-slate-800 space-x-6">
        <button
          onClick={() => setActiveTab('matches')}
          className={`pb-4 text-sm font-bold transition-all relative flex items-center gap-2 ${
            activeTab === 'matches'
              ? 'text-indigo-400 border-b-2 border-indigo-500'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          AI Matched Items ({matches.length})
        </button>

        <button
          onClick={() => setActiveTab('my-items')}
          className={`pb-4 text-sm font-bold transition-all relative flex items-center gap-2 ${
            activeTab === 'my-items'
              ? 'text-indigo-400 border-b-2 border-indigo-500'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          My Reported Items ({myItems.length})
        </button>
      </div>

      {/* Tab 1: AI Matches */}
      {activeTab === 'matches' && (
        <div className="space-y-6">
          {matches.length === 0 ? (
            <div className="glass-card p-12 rounded-2xl text-center space-y-3 border border-slate-800">
              <Sparkles className="w-8 h-8 text-slate-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">No AI matches detected yet</h3>
              <p className="text-slate-400 text-sm max-w-md mx-auto">
                When another user reports a found/lost item that matches your report above the confidence threshold, it will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {matches.map((match) => (
                <div
                  key={match.id}
                  className="glass-card p-6 rounded-2xl border border-indigo-500/30 bg-slate-900/60 space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 font-extrabold text-xs border border-indigo-500/40">
                        {int(match.confidence_score * 100)}% MATCH CONFIDENCE
                      </span>
                      <span className="text-xs text-slate-400">
                        Recorded on {new Date(match.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Breakdown Pills */}
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1 text-slate-300 bg-slate-800 px-2.5 py-1 rounded-lg">
                        <Cpu className="w-3.5 h-3.5 text-indigo-400" /> Text: {int(match.text_similarity * 100)}%
                      </span>
                      <span className="flex items-center gap-1 text-slate-300 bg-slate-800 px-2.5 py-1 rounded-lg">
                        <Eye className="w-3.5 h-3.5 text-purple-400" /> Image: {int(match.image_similarity * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Matched Pair Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Lost Item */}
                    <div className="bg-slate-950 p-4 rounded-xl border border-red-500/20 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-bold text-red-400 tracking-wider">Lost Item</span>
                        <span className="text-xs text-slate-400">{match.lost_item.category}</span>
                      </div>
                      <h4 className="font-bold text-white">{match.lost_item.title}</h4>
                      <p className="text-xs text-slate-400 line-clamp-2">{match.lost_item.description}</p>
                      <div className="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-800">
                        <div>📍 {match.lost_item.location}</div>
                        <div>👤 Owner: {match.lost_item.owner.full_name} ({match.lost_item.owner.email})</div>
                      </div>
                    </div>

                    {/* Found Item */}
                    <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/20 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Found Item</span>
                        <span className="text-xs text-slate-400">{match.found_item.category}</span>
                      </div>
                      <h4 className="font-bold text-white">{match.found_item.title}</h4>
                      <p className="text-xs text-slate-400 line-clamp-2">{match.found_item.description}</p>
                      <div className="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-800">
                        <div>📍 {match.found_item.location}</div>
                        <div>👤 Reported by: {match.found_item.owner.full_name} ({match.found_item.owner.email})</div>
                      </div>
                    </div>
                  </div>

                  {/* Groq AI Verification Questions */}
                  <div className="pt-2">
                    <button
                      onClick={async () => {
                        try {
                          const res = await API.get(`/ai/verify-match/${match.id}`);
                          alert(`🔒 Groq AI Ownership Verification Security Questions:\n\n` + res.data.verification_questions.join('\n\n'));
                        } catch (err) {
                          alert('Failed to generate verification questions.');
                        }
                      }}
                      className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 px-3.5 py-2 rounded-xl transition-all hover:scale-105"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-400" /> Generate AI Ownership Verification Questions
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: My Items */}
      {activeTab === 'my-items' && (
        <div className="space-y-4">
          {myItems.length === 0 ? (
            <div className="glass-card p-12 rounded-2xl text-center space-y-3 border border-slate-800">
              <FileText className="w-8 h-8 text-slate-600 mx-auto" />
              <h3 className="text-lg font-bold text-white">No items reported yet</h3>
              <p className="text-slate-400 text-sm">Submit a report for lost or found items to begin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myItems.map((item) => (
                <div key={item.id} className="glass-card p-5 rounded-xl border border-slate-800 flex justify-between items-start gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.item_type === 'LOST' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {item.item_type}
                      </span>
                      <span className="text-xs text-slate-400">{item.category}</span>
                    </div>
                    <h4 className="font-bold text-white text-base">{item.title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
                    <div className="text-xs text-slate-500 pt-1">
                      Reported: {new Date(item.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  {item.status === 'OPEN' ? (
                    <button
                      onClick={() => handleMarkResolved(item.id)}
                      className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/30 rounded-lg text-xs font-semibold transition-colors shrink-0 flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" /> Mark Resolved
                    </button>
                  ) : (
                    <span className="px-3 py-1 bg-slate-800 text-slate-400 rounded-lg text-xs font-semibold shrink-0">
                      Resolved
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}

function int(val) {
  return Math.round(val || 0);
}
