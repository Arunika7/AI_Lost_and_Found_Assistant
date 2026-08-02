import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, CheckCircle2, AlertCircle, FileText, 
  MapPin, Calendar, Check, ExternalLink, Cpu, Eye, Mail, User, RefreshCw, Trash2, X, Image as ImageIcon
} from 'lucide-react';
import ImageModal from '../components/ImageModal';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [myItems, setMyItems] = useState([]);
  const [matches, setMatches] = useState([]);
  const [activeTab, setActiveTab] = useState('matches');
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [syncingMatches, setSyncingMatches] = useState(false);
  const [verificationQuestions, setVerificationQuestions] = useState([]);
  const [fetchingQuestions, setFetchingQuestions] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeChatMatch, setActiveChatMatch] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleOpenVerification = async (matchId) => {
    setFetchingQuestions(true);
    try {
      const res = await API.get(`/ai/verify-match/${matchId}`);
      setVerificationQuestions(res.data.verification_questions);
    } catch (err) {
      alert('Failed to generate verification questions.');
    } finally {
      setFetchingQuestions(false);
    }
  };

  const fetchDashboardData = async (isManual = false) => {
    if (isManual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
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
      setRefreshing(false);
    }
  };

  const handleSyncMatches = async () => {
    setSyncingMatches(true);
    try {
      await API.post('/matches/recalculate');
      await fetchDashboardData(true);
    } catch (err) {
      console.error('Error syncing matches:', err);
    } finally {
      setSyncingMatches(false);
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

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item report request?')) return;
    try {
      await API.delete(`/items/${itemId}`);
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to delete item. You must be the owner who created this request.');
    }
  };

  const handleOpenChat = async (match) => {
    setActiveChatMatch(match);
    setLoadingChat(true);
    try {
      const res = await API.get(`/matches/${match.id}/chat`);
      setChatMessages(res.data);
    } catch (err) {
      console.error("Failed to load chat messages:", err);
      alert("Failed to access secure chat room.");
      setActiveChatMatch(null);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !activeChatMatch) return;
    setSendingMessage(true);
    try {
      const res = await API.post(`/matches/${activeChatMatch.id}/chat`, {
        message: chatInput
      });
      setChatMessages((prev) => [...prev, res.data]);
      setChatInput('');
      
      if (!activeChatMatch.is_verified) {
        setTimeout(async () => {
          try {
            const refreshRes = await API.get(`/matches/${activeChatMatch.id}/chat`);
            setChatMessages(refreshRes.data);
            const matchesRes = await API.get('/matches/my-matches');
            setMatches(matchesRes.data);
            const updatedMatch = matchesRes.data.find(m => m.id === activeChatMatch.id);
            if (updatedMatch) {
              setActiveChatMatch(updatedMatch);
            }
          } catch (e) {
            console.error("Failed to sync AI reply:", e);
          }
        }, 1500);
      }
    } catch (err) {
      console.error("Failed to send message:", err);
      alert("Error sending message.");
    } finally {
      setSendingMessage(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-textMain tracking-tight">
            User Dashboard
          </h1>
          <p className="text-textMuted text-sm mt-1">
            Welcome back, <span className="text-indigo-600 dark:text-indigo-400 font-semibold">{user?.full_name}</span>! Track your AI matches and reports.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={handleSyncMatches}
            disabled={syncingMatches || refreshing}
            className="text-xs px-4 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 font-semibold transition-colors flex items-center gap-1.5 disabled:opacity-50"
            title="Force recalculate AI similarity matches for all items"
          >
            <Sparkles className={`w-3.5 h-3.5 ${syncingMatches ? 'animate-pulse' : ''}`} />
            {syncingMatches ? 'Syncing AI Matches...' : 'Sync AI Matches'}
          </button>
          
          <button
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing || syncingMatches}
            className="text-xs px-4 py-2 rounded-xl bg-bgCardSolid hover:bg-bgCard text-textMain font-medium transition-colors border border-borderMain flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>
      </div>

      {/* Stats Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 rounded-2xl border border-borderMain space-y-2">
          <div className="text-textMuted text-xs font-semibold uppercase tracking-wider">Reported Lost</div>
          <div className="text-3xl font-black text-red-600 dark:text-red-400">{stats?.total_lost || 0}</div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-borderMain space-y-2">
          <div className="text-textMuted text-xs font-semibold uppercase tracking-wider">Reported Found</div>
          <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{stats?.total_found || 0}</div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 dark:bg-indigo-500/10 space-y-2">
          <div className="text-indigo-600 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> AI Matches
          </div>
          <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400">{stats?.total_matches || 0}</div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-borderMain space-y-2">
          <div className="text-textMuted text-xs font-semibold uppercase tracking-wider">Resolved Items</div>
          <div className="text-3xl font-black text-purple-600 dark:text-purple-400">{stats?.total_resolved || 0}</div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-borderMain space-x-6">
        <button
          onClick={() => setActiveTab('matches')}
          className={`pb-4 text-sm font-bold transition-all relative flex items-center gap-2 ${
            activeTab === 'matches'
              ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-500'
              : 'text-textMuted hover:text-textMain'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          AI Matched Items ({matches.length})
        </button>

        <button
          onClick={() => setActiveTab('my-items')}
          className={`pb-4 text-sm font-bold transition-all relative flex items-center gap-2 ${
            activeTab === 'my-items'
              ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600 dark:border-indigo-500'
              : 'text-textMuted hover:text-textMain'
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
            <div className="glass-card p-12 rounded-2xl text-center space-y-3 border border-borderMain">
              <Sparkles className="w-8 h-8 text-textMuted mx-auto" />
              <h3 className="text-lg font-bold text-textMain">No AI matches detected yet</h3>
              <p className="text-textMuted text-sm max-w-md mx-auto">
                When another user reports a found/lost item that matches your report above the confidence threshold, it will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {matches.map((match) => (
                <div
                  key={match.id}
                  className="glass-card p-6 rounded-2xl border border-indigo-500/30 bg-bgCard/60 space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-borderMain">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 font-extrabold text-xs border border-indigo-500/20 dark:border-indigo-500/40">
                        {int(match.confidence_score * 100)}% MATCH CONFIDENCE
                      </span>
                      {match.is_verified ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified Claim
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" /> Unverified Claim
                        </span>
                      )}
                      <span className="text-xs text-textMuted">
                        Recorded on {new Date(match.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Breakdown Pills */}
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-lg">
                        <Cpu className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Text: {int(match.text_similarity * 100)}%
                      </span>
                      <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-lg">
                        <Eye className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /> Image: {int(match.image_similarity * 100)}%
                      </span>
                    </div>
                  </div>

                  {/* Matched Pair Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Lost Item */}
                    <div className="bg-bgCardSolid p-4 rounded-xl border border-red-500/20 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-bold text-red-500 dark:text-red-400 tracking-wider">Lost Item</span>
                        <span className="text-xs text-textMuted">{match.lost_item.category}</span>
                      </div>
                      <h4 className="font-bold text-textMain">{match.lost_item.title}</h4>
                      <p className="text-xs text-textMuted line-clamp-2">{match.lost_item.description}</p>
                      <div className="text-xs text-textMuted space-y-1 pt-2 border-t border-borderMain">
                        {match.is_verified || match.lost_item.user_id === user?.id ? (
                          <>
                            <div>📍 {match.lost_item.location}</div>
                            <div>👤 Owner: {match.lost_item.owner.full_name} ({match.lost_item.owner.email})</div>
                          </>
                        ) : (
                          <>
                            <div className="text-amber-500/80 font-medium">📍 Location: [🔒 Verify to Reveal]</div>
                            <div className="text-amber-500/80 font-medium">👤 Contact: [🔒 Verify to Reveal]</div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Found Item */}
                    <div className="bg-bgCardSolid p-4 rounded-xl border border-emerald-500/20 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-bold text-emerald-500 dark:text-emerald-400 tracking-wider">Found Item</span>
                        <span className="text-xs text-textMuted">{match.found_item.category}</span>
                      </div>
                      <h4 className="font-bold text-textMain">{match.found_item.title}</h4>
                      <p className="text-xs text-textMuted line-clamp-2">{match.found_item.description}</p>
                      <div className="text-xs text-textMuted space-y-1 pt-2 border-t border-borderMain">
                        {match.is_verified || match.found_item.user_id === user?.id ? (
                          <>
                            <div>📍 {match.found_item.location}</div>
                            <div>👤 Reported by: {match.found_item.owner.full_name} ({match.found_item.owner.email})</div>
                          </>
                        ) : (
                          <>
                            <div className="text-amber-500/80 font-medium">📍 Location: [🔒 Verify to Reveal]</div>
                            <div className="text-amber-500/80 font-medium">👤 Contact: [🔒 Verify to Reveal]</div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Groq AI Verification & Chat Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={() => handleOpenChat(match)}
                      className={`text-xs font-bold flex items-center gap-1.5 border px-4 py-2.5 rounded-xl transition-all hover:scale-105 ${
                        match.is_verified
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-400'
                      }`}
                    >
                      {match.is_verified ? (
                        <>
                          <Check className="w-4 h-4 animate-bounce" />
                          Open Coordination Chat
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 animate-pulse" />
                          Start AI Verification Chat
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleOpenVerification(match.id)}
                      disabled={fetchingQuestions}
                      className="text-xs font-semibold text-textMuted hover:text-textMain border border-borderMain bg-bgCardSolid px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50"
                    >
                      {fetchingQuestions ? 'Loading questions...' : 'Preview Security Questions'}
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
            <div className="glass-card p-12 rounded-2xl text-center space-y-3 border border-borderMain">
              <FileText className="w-8 h-8 text-textMuted mx-auto" />
              <h3 className="text-lg font-bold text-textMain">No items reported yet</h3>
              <p className="text-textMuted text-sm">Submit a report for lost or found items to begin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myItems.map((item) => (
                <div key={item.id} className="glass-card p-5 rounded-xl border border-borderMain flex justify-between items-start gap-4">
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      onClick={() => setSelectedImage({ url: item.image_url, title: item.title })}
                      className="w-16 h-16 object-cover rounded-xl border border-borderMain cursor-pointer hover:opacity-80 transition-opacity shrink-0"
                    />
                  )}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        item.item_type === 'LOST' 
                          ? 'bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400' 
                          : 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                      }`}>
                        {item.item_type}
                      </span>
                      <span className="text-xs text-textMuted">{item.category}</span>
                    </div>
                    <h4 className="font-bold text-textMain text-base">{item.title}</h4>
                    <p className="text-xs text-textMuted line-clamp-2">{item.description}</p>
                    <div className="text-xs text-textMuted pt-1">
                      Reported: {new Date(item.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 shrink-0">
                    {item.status === 'OPEN' ? (
                      <button
                        onClick={() => handleMarkResolved(item.id)}
                        className="px-3 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 dark:bg-purple-600/20 dark:hover:bg-purple-600/40 text-purple-600 dark:text-purple-300 border border-purple-500/20 dark:border-purple-500/30 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Mark Resolved
                      </button>
                    ) : (
                      <span className="px-3 py-1 bg-bgCardSolid text-textMuted border border-borderMain rounded-lg text-xs font-semibold text-center">
                        Resolved
                      </span>
                    )}

                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 dark:bg-red-600/20 dark:hover:bg-red-600/40 text-red-600 dark:text-red-300 border border-red-500/20 dark:border-red-500/30 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                      title="Delete this report request"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Image Lightbox Modal */}
      {selectedImage && (
        <ImageModal
          imageUrl={selectedImage.url}
          title={selectedImage.title}
          onClose={() => setSelectedImage(null)}
        />
      )}

      {/* AI Verification Questions Modal */}
      {verificationQuestions.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass-card max-w-lg w-full p-6 rounded-2xl shadow-2xl border border-borderMain space-y-6 relative overflow-hidden bg-bgCardSolid">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="flex justify-between items-start border-b border-borderMain pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-lg font-bold text-textMain">AI Verification Questions</h3>
              </div>
              <button
                onClick={() => setVerificationQuestions([])}
                className="text-textMuted hover:text-textMain p-1 rounded-lg hover:bg-bgCard transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 py-2">
              <p className="text-xs text-textMuted leading-relaxed">
                Ask the claimant these security questions to verify genuine ownership of the lost item. These are generated dynamically by Groq AI by comparing the lost and found description reports.
              </p>
              
              <div className="space-y-3">
                {verificationQuestions.map((q, idx) => (
                  <div key={idx} className="p-3 bg-bgMain rounded-xl border border-borderMain flex items-start justify-between gap-3 group text-left">
                    <span className="text-xs text-textMain leading-relaxed">{q}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(q);
                        alert("Question copied to clipboard!");
                      }}
                      className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline shrink-0 font-semibold"
                    >
                      Copy
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(verificationQuestions.join("\n\n"));
                  alert("All security questions copied to clipboard!");
                }}
                className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white rounded-xl text-xs font-semibold transition-colors shadow-lg shadow-indigo-500/20"
              >
                Copy All
              </button>
              <button
                onClick={() => setVerificationQuestions([])}
                className="px-4 py-2 bg-bgMain border border-borderMain hover:bg-bgCard text-textMain rounded-xl text-xs font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI-Moderated Chat Drawer */}
      {activeChatMatch && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg h-full bg-bgCardSolid border-l border-borderMain flex flex-col shadow-2xl relative animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-4 border-b border-borderMain flex items-center justify-between">
              <div>
                <h3 className="font-bold text-textMain flex items-center gap-2">
                  <span>Chat Coordination</span>
                  {activeChatMatch.is_verified ? (
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded border border-emerald-500/20 font-bold uppercase tracking-wider">Verified</span>
                  ) : (
                    <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded border border-amber-500/20 font-bold uppercase tracking-wider">Verification Stage</span>
                  )}
                </h3>
                <p className="text-xs text-textMuted mt-1">
                  Match # {activeChatMatch.id} ({Math.round(activeChatMatch.confidence_score * 100)}% match)
                </p>
              </div>
              <button
                onClick={() => setActiveChatMatch(null)}
                className="p-1.5 hover:bg-bgCard rounded-full text-textMuted hover:text-textMain transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Messages List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {loadingChat ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
                    <p className="text-xs text-textMuted">Loading security chat...</p>
                  </div>
                </div>
              ) : (
                chatMessages.map((msg) => {
                  const isAI = msg.sender_id === null;
                  const isMe = msg.sender_id === user?.id;
                  
                  if (isAI) {
                    return (
                      <div key={msg.id} className="p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-xl space-y-2 text-sm text-textMain text-left">
                        <div className="whitespace-pre-line text-xs md:text-sm font-light leading-relaxed">
                          {msg.message}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed text-left ${
                          isMe
                            ? 'bg-indigo-600 text-white rounded-br-none'
                            : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none'
                        }`}
                      >
                        <p className="font-semibold text-[10px] opacity-75 mb-0.5">
                          {isMe ? 'You' : msg.sender?.full_name || 'Coordinator'}
                        </p>
                        <div className="whitespace-pre-wrap">{msg.message}</div>
                        <span className="block text-[9px] opacity-50 mt-1 text-right">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Chat Input Box */}
            <div className="p-4 border-t border-borderMain bg-bgCard/35">
              {!activeChatMatch.is_verified && activeChatMatch.lost_item.user_id !== user?.id ? (
                <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl text-center text-xs text-textMuted">
                  🔒 Messages are locked until the claimant completes AI verification.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={sendingMessage || loadingChat}
                    placeholder={
                      !activeChatMatch.is_verified
                        ? "Type your security answers here..."
                        : "Type your message..."
                    }
                    className="flex-1 bg-inputBg border border-borderMain text-textMain placeholder-textMuted rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || sendingMessage || loadingChat}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-750 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-colors disabled:opacity-50"
                  >
                    {sendingMessage ? 'Sending...' : !activeChatMatch.is_verified ? 'Verify' : 'Send'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function int(val) {
  return Math.round(val || 0);
}
