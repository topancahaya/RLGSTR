import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ContentPost, Platform } from '../types';
import {
  Smartphone,
  Upload,
  Link as LinkIcon,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Award,
  AlertTriangle,
  Send,
  Heart,
  MessageCircle,
  Share2,
  Check,
  Zap,
  RefreshCw,
  Clock,
  ArrowRight,
  Bookmark,
  Eye,
  Plus
} from 'lucide-react';

interface IndividualContentAnalysisProps {
  posts: ContentPost[];
  onUpdateThumbnail: (id: string, thumbnail: string) => void;
  onAddPost?: (post: ContentPost) => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function IndividualContentAnalysis({ posts, onUpdateThumbnail, onAddPost }: IndividualContentAnalysisProps) {
  // Extract unique post titles reactively with useMemo to avoid infinite render loops
  const sortedPosts = useMemo(() => {
    return [...posts].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  }, [posts]);

  const uniqueTitles = useMemo(() => {
    return Array.from(new Set(sortedPosts.map(p => p.title)));
  }, [sortedPosts]);
  
  const [selectedTitle, setSelectedTitle] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isChatCollapsed, setIsChatCollapsed] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Sync selectedTitle if it is no longer in uniqueTitles or is empty
  useEffect(() => {
    if (uniqueTitles.length > 0) {
      if (!selectedTitle || !uniqueTitles.includes(selectedTitle)) {
        setSelectedTitle(uniqueTitles[0]);
      }
    } else {
      setSelectedTitle('');
    }
  }, [uniqueTitles, selectedTitle]);

  // Thumbnail URL states
  const [showUrlInputMap, setShowUrlInputMap] = useState<Record<string, boolean>>({});
  const [urlValueMap, setUrlValueMap] = useState<Record<string, string>>({});

  // Find TikTok and Instagram versions of this content title
  const tiktokPost = sortedPosts.find(p => p.title === selectedTitle && p.platform === 'tiktok');
  const instagramPost = sortedPosts.find(p => p.title === selectedTitle && p.platform === 'instagram');

  const prevTitleRef = useRef(selectedTitle);

  // Trigger chat initialization or greeting update when selected title or metrics change
  useEffect(() => {
    if (selectedTitle) {
      const activePlatforms: string[] = [];
      let summaryText = '';
      
      if (tiktokPost) {
        activePlatforms.push('TikTok');
        summaryText += `\n**Platform TikTok**:
- 👁️ **Views**: ${tiktokPost.viewsRealtime.toLocaleString('id-ID')}
- ❤️ **Likes**: ${getLikes(tiktokPost).toLocaleString('id-ID')}
- 💬 **Comments**: ${getComments(tiktokPost).toLocaleString('id-ID')}
- 💾 **Saves**: ${getSaves(tiktokPost).toLocaleString('id-ID')}
- 🔗 **Shares**: ${getShares(tiktokPost).toLocaleString('id-ID')}
- 📉 **Anomaly status**: ${tiktokPost.anomaly ? `⚠️ ${tiktokPost.anomaly.description}` : '✅ Sehat & Stabil'}`;
      }
      
      if (instagramPost) {
        activePlatforms.push('Instagram');
        summaryText += `\n**Platform Instagram**:
- 👁️ **Views**: ${instagramPost.viewsRealtime.toLocaleString('id-ID')}
- ❤️ **Likes**: ${getLikes(instagramPost).toLocaleString('id-ID')}
- 💬 **Comments**: ${getComments(instagramPost).toLocaleString('id-ID')}
- 💾 **Saves**: ${getSaves(instagramPost).toLocaleString('id-ID')}
- 🔗 **Shares**: ${getShares(instagramPost).toLocaleString('id-ID')}
- 📉 **Anomaly status**: ${instagramPost.anomaly ? `⚠️ ${instagramPost.anomaly.description}` : '✅ Sehat & Stabil'}`;
      }

      const greetingContent = `Halo! Saya **SocioAI**, konsultan pertumbuhan konten dwi-platform Anda.

Mari kita bahas performa konten **"${selectedTitle}"** yang diposting secara dwi-platform di **${activePlatforms.join(' & ')}**:
${summaryText}

Ada hal spesifik dari performa kedua platform ini yang ingin Anda diskusikan? Coba tanyakan hal seperti **"mengapa performa di TikTok lebih tinggi dari Instagram"**, **"bagaimana mendongkrak share"**, atau **"rekomendasi taktis momentum islami"**!`;

      const titleChanged = prevTitleRef.current !== selectedTitle;
      prevTitleRef.current = selectedTitle;

      if (titleChanged) {
        setMessages([
          {
            role: 'assistant',
            content: greetingContent
          }
        ]);
      } else {
        setMessages(prev => {
          if (prev.length === 0) {
            return [{ role: 'assistant', content: greetingContent }];
          }
          const updated = [...prev];
          updated[0] = { role: 'assistant', content: greetingContent };
          return updated;
        });
      }
    }
  }, [selectedTitle, tiktokPost, instagramPost]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (uniqueTitles.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-slate-400">
        Silakan tambahkan konten terlebih dahulu di katalog konten.
      </div>
    );
  }

  // Calculate dynamic metrics bounded by actual post viewsRealtime
  function getLikes(post: ContentPost): number {
    if (post.likesRealtime !== undefined && post.likesRealtime <= post.viewsRealtime) {
      return post.likesRealtime;
    }
    return Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.8);
  }

  function getComments(post: ContentPost): number {
    if (post.commentsRealtime !== undefined && post.commentsRealtime <= post.viewsRealtime) {
      return post.commentsRealtime;
    }
    return Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.1);
  }

  function getSaves(post: ContentPost): number {
    if (post.savesRealtime !== undefined && post.savesRealtime <= post.viewsRealtime) {
      return post.savesRealtime;
    }
    return Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.07);
  }

  function getShares(post: ContentPost): number {
    if (post.sharesRealtime !== undefined && post.sharesRealtime <= post.viewsRealtime) {
      return post.sharesRealtime;
    }
    return Math.floor(post.viewsRealtime * (post.engagementRealtime / 100) * 0.03);
  }

  function formatDate(dateStr: string) {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return dateStr;
    }
  }

  // File Upload Handlers
  const handleFile = (file: File, post: ContentPost) => {
    if (!file.type.startsWith('image/')) {
      alert('Hanya diperbolehkan mengunggah file gambar!');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateThumbnail(post.id, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUrlSubmit = (e: React.FormEvent, post: ContentPost) => {
    e.preventDefault();
    const val = urlValueMap[post.id];
    if (val && val.trim()) {
      onUpdateThumbnail(post.id, val.trim());
      setShowUrlInputMap(prev => ({ ...prev, [post.id]: false }));
      setUrlValueMap(prev => ({ ...prev, [post.id]: '' }));
    }
  };

  // Simulate cross-platform twin upload proportionally from source post
  const handleSimulateTwin = (platformToCreate: Platform) => {
    if (!onAddPost) return;

    const sourcePost = platformToCreate === 'tiktok' ? instagramPost : tiktokPost;
    if (!sourcePost) return;

    // Create twin metrics directly scaled from source post without artificial hardcoded minimums
    const multiplier = platformToCreate === 'tiktok' ? 1.5 : 0.7;
    const baseViews = Math.floor(sourcePost.views1Week * multiplier);
    const baseViewsRt = Math.floor(sourcePost.viewsRealtime * multiplier);
    const engagement = Number((sourcePost.engagementRealtime * (platformToCreate === 'tiktok' ? 1.05 : 0.95)).toFixed(1));

    const twinPost: ContentPost = {
      id: `twin-${platformToCreate}-${Date.now()}`,
      title: sourcePost.title,
      platform: platformToCreate,
      postedAt: sourcePost.postedAt,
      thumbnail: sourcePost.thumbnail,
      views1Week: baseViews,
      viewsRealtime: baseViewsRt,
      engagement1Week: sourcePost.engagement1Week,
      engagementRealtime: engagement,
      followers1Week: Math.floor(baseViews * 0.002),
      followersRealtime: Math.floor(baseViewsRt * 0.002),
      likesRealtime: Math.floor(baseViewsRt * (engagement / 100) * 0.8),
      commentsRealtime: Math.floor(baseViewsRt * (engagement / 100) * 0.1),
      savesRealtime: Math.floor(baseViewsRt * (engagement / 100) * 0.07),
      sharesRealtime: Math.floor(baseViewsRt * (engagement / 100) * 0.03),
      isFeatured: false,
      type: platformToCreate === 'tiktok' ? 'video' : 'reel',
      islamicEvent: sourcePost.islamicEvent
    };

    onAddPost(twinPost);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const messageText = textToSend || userInput;
    if (!messageText.trim() || isLoading) return;

    const newMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: messageText }
    ];

    setMessages(newMessages);
    if (!textToSend) setUserInput('');
    setIsLoading(true);

    try {
      // Pass primary available post to backend chat endpoint
      const primaryPost = tiktokPost || instagramPost;
      
      const response = await fetch('/api/single-post-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          post: {
            ...primaryPost,
            // Enrich with twin info for the AI model to understand dual-platform performance
            title: selectedTitle,
            tiktokMetrics: tiktokPost ? {
              views: tiktokPost.viewsRealtime,
              likes: getLikes(tiktokPost),
              comments: getComments(tiktokPost),
              saves: getSaves(tiktokPost),
              shares: getShares(tiktokPost),
              engagement: tiktokPost.engagementRealtime,
              anomaly: tiktokPost.anomaly?.description
            } : null,
            instagramMetrics: instagramPost ? {
              views: instagramPost.viewsRealtime,
              likes: getLikes(instagramPost),
              comments: getComments(instagramPost),
              saves: getSaves(instagramPost),
              shares: getShares(instagramPost),
              engagement: instagramPost.engagementRealtime,
              anomaly: instagramPost.anomaly?.description
            } : null
          },
          messages: newMessages
        })
      });

      if (!response.ok) {
        throw new Error('Server returned an error');
      }

      const data = await response.json();
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: data.response || 'Maaf, saya tidak dapat merespons saat ini.' }
      ]);
    } catch (err) {
      console.error("Dual post analysis chat failed:", err);
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Koneksi asisten sedang offline. Mohon coba sesaat lagi.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickQuestions = [
    { label: '📊 Bandingkan Performa', text: 'Tolong berikan komparasi kritis antara performa konten ini di TikTok vs Instagram Reels. Mana yang lebih optimal?' },
    { label: '🔍 Cek Anomali', text: 'Apakah terdeteksi masalah drop views, shadowban, atau ketidakseimbangan interaksi di kedua platform?' },
    { label: '💬 Tingkatkan Komentar', text: 'Bagaimana memodifikasi konten ini agar audiens lebih rajin berkomentar dan membagikan videonya?' },
    { label: '🌙 Relevansi Momentum', text: 'Bagaimana memanfaatkan momentum islami berikutnya untuk mengunggah konten sejenis agar kembali viral?' }
  ];

  return (
    <div className="space-y-6" id="individual-content-analysis-tab">
      
      {/* Title Selection Dropdown */}
      <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-indigo-500 animate-pulse" /> Analisis Performa Dwi-Platform (Draf & Hasil)
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Pilih konten terpadu untuk mengevaluasi performa sebaran TikTok dan Instagram Reels secara bersamaan. Diperbarui secara realtime.
            </p>
          </div>

          <div className="flex items-center gap-2 min-w-[320px] md:max-w-md w-full">
            <span className="text-xs font-semibold text-slate-500 shrink-0">Pilih Judul Konten:</span>
            <select
              value={selectedTitle}
              onChange={(e) => setSelectedTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5 text-xs outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
            >
              {uniqueTitles.map((title, index) => (
                <option key={index} value={title}>
                  {title.length > 55 ? `${title.substring(0, 55)}...` : title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Interactive Chat (Col-Span-5) */}
        <div className={`${isChatCollapsed ? 'lg:col-span-12' : 'lg:col-span-5'} flex flex-col transition-all duration-300`}>
          <div className={`rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 shadow-sm overflow-hidden flex flex-col transition-all duration-300 ${
            isChatCollapsed ? 'h-[58px]' : 'h-[400px]'
          }`}>
            
            {/* Chat Header */}
            <div className="p-3 border-b border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/60 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-indigo-600/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                  S
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    Konsultan SocioAI
                    {isChatCollapsed && (
                      <span className="text-[10px] font-normal text-slate-400 dark:text-slate-500 hidden sm:inline">
                        — Klik "Buka Panel Chat" untuk berdiskusi performa konten ini
                      </span>
                    )}
                  </h4>
                  {!isChatCollapsed && (
                    <p className="text-[9px] text-emerald-500 font-medium flex items-center gap-1">
                      <span className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" /> Ahli Aktif
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsChatCollapsed(!isChatCollapsed)}
                  className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 border border-indigo-100/50 dark:border-indigo-950/20 rounded-lg px-2 py-1 transition-colors"
                >
                  {isChatCollapsed ? 'Buka Panel Chat' : 'Sembunyikan'}
                </button>
                {!isChatCollapsed && (
                  <button
                    onClick={() => {
                      setMessages(prev => [
                        prev[0],
                        { role: 'assistant', content: 'Riwayat diskusi dibersihkan. Tanyakan performa dwi-platform Anda!' }
                      ]);
                    }}
                    className="text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 border border-slate-100 dark:border-slate-800/60 rounded-lg px-2 py-1 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    title="Reset Chat"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {!isChatCollapsed && (
              <>
                {/* Chat Screen */}
                <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
                  {messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl p-2.5 text-[11px] leading-relaxed ${
                          m.role === 'user'
                            ? 'bg-slate-900 dark:bg-indigo-600 text-white rounded-br-none'
                            : 'bg-slate-50 dark:bg-slate-800/40 border border-slate-100/50 dark:border-slate-800/40 text-slate-700 dark:text-slate-200 rounded-bl-none'
                        }`}
                      >
                        <div className="space-y-1.5 whitespace-pre-wrap">
                          {m.content.split('\n').map((line, lIdx) => {
                            let content = line;
                            const boldPattern = /\*\*(.*?)\*\*/g;
                            const parts = [];
                            let lastIndex = 0;
                            let match;
                            while ((match = boldPattern.exec(line)) !== null) {
                              if (match.index > lastIndex) {
                                parts.push(line.substring(lastIndex, match.index));
                              }
                              parts.push(<strong key={match.index} className="font-bold text-slate-900 dark:text-white">{match[1]}</strong>);
                              lastIndex = boldPattern.lastIndex;
                            }
                            if (lastIndex < line.length) {
                              parts.push(line.substring(lastIndex));
                            }
                            
                            return (
                              <p key={lIdx} className="m-0">
                                {parts.length > 0 ? parts : content}
                              </p>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="max-w-[80%] rounded-2xl p-2.5 text-[11px] bg-slate-50 dark:bg-slate-800/40 text-slate-500 rounded-bl-none flex items-center gap-2">
                        <Zap className="h-3.5 w-3.5 text-indigo-500 animate-spin" />
                        <span>SocioAI membandingkan performa dwi-platform...</span>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Quick Prompts */}
                <div className="px-3 py-1.5 bg-slate-50/50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800/40 flex gap-1.5 overflow-x-auto scrollbar-none shrink-0">
                  {quickQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(q.text)}
                      disabled={isLoading}
                      className="shrink-0 text-[9px] font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200/50 dark:border-slate-700/50 px-2.5 py-1 rounded-full transition-colors duration-150 disabled:opacity-50"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>

                {/* Chat Input */}
                <div className="p-2.5 border-t border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 flex gap-2 shrink-0">
                  <input
                    type="text"
                    placeholder="Tanyakan performa (cth: kenapa TikTok lebih ramai)..."
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendMessage();
                    }}
                    disabled={isLoading}
                    className="flex-1 rounded-xl border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 px-3 py-1.5 text-xs outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-200"
                  />
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={isLoading || !userInput.trim()}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700 p-1.5 text-white transition-colors duration-150 disabled:opacity-50 shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </>
            )}

          </div>
        </div>

        {/* Right Column: Platform Comparison Cards */}
        <div className={`${isChatCollapsed ? 'lg:col-span-12' : 'lg:col-span-7'} space-y-4 transition-all duration-300`}>
          
          {/* TikTok Platform Section */}
          <div className="rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-950 p-5 shadow-sm relative overflow-hidden">
            {/* Cyan/Magenta subtle line representing TikTok styling */}
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-cyan-400 via-slate-800 to-rose-500" />
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-black flex items-center justify-center text-white font-black text-xs font-sans tracking-tight">
                  TK
                </div>
                <div>
                  <span className="text-xs font-black text-slate-800 dark:text-slate-100">TikTok Video</span>
                  <span className="mx-1.5 text-slate-300">•</span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {tiktokPost ? formatDate(tiktokPost.postedAt) : 'Belum diunggah'}
                  </span>
                </div>
              </div>
              
              {tiktokPost && tiktokPost.anomaly && (
                <span className="rounded-full bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50 px-2 py-0.5 text-[9px] font-bold text-rose-600 dark:text-rose-400 animate-pulse">
                  ⚠️ Anomali
                </span>
              )}
            </div>

            {tiktokPost ? (
              <div className="flex flex-col md:flex-row items-stretch gap-4">
                {/* Info and Status Details (Left inside card) */}
                <div className="flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    {/* Event context */}
                    {tiktokPost.islamicEvent ? (
                      <div className="flex items-start gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/10 p-2 rounded-lg border border-emerald-100/40 dark:border-emerald-950/20">
                        <Award className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>Relevan: **{tiktokPost.islamicEvent.name}**</span>
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400 italic">
                        Tema umum, tawarkan AI saran untuk mengaitkan ke Hari Raya Islam.
                      </div>
                    )}

                    {/* Health status description */}
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {tiktokPost.anomaly ? (
                        <span className="text-amber-600 dark:text-amber-400 font-semibold">
                          ⚠️ {tiktokPost.anomaly.description}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">
                          ✅ Performa postingan terpantau sehat dengan rasio pertumbuhan stabil.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>Post ID: {tiktokPost.id}</span>
                  </div>
                </div>

                {/* Simplified layout: Thumbnail on the right */}
                <div className="w-24 md:w-28 shrink-0 relative aspect-[9/16] rounded-xl overflow-hidden group border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shadow-md">
                  {tiktokPost.thumbnail ? (
                    <img 
                      src={tiktokPost.thumbnail} 
                      alt="TikTok preview" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                      <Smartphone className="h-6 w-6 stroke-1 mb-1 text-slate-500" />
                      <span className="text-[9px]">No Cover</span>
                    </div>
                  )}
                  {/* Upload overlay trigger on hover */}
                  <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center cursor-pointer z-10">
                    <Upload className="h-4 w-4 text-white mb-1" />
                    <span className="text-[8px] font-bold text-white uppercase tracking-wider">Unggah Gambar</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFile(e.target.files[0], tiktokPost);
                        }
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      title="Ganti Thumbnail"
                    />
                  </div>
                </div>

                {/* Metrics on the Right side of Thumbnail */}
                <div className="w-40 shrink-0 bg-slate-50/60 dark:bg-slate-900/40 rounded-xl p-3 border border-slate-100/50 dark:border-slate-800/50 flex flex-col justify-between space-y-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block border-b border-slate-100 dark:border-slate-800/80 pb-1">
                    Metrik Utama
                  </span>
                  
                  <div className="space-y-2">
                    {/* Views */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-500 font-medium">
                        <Eye className="h-3 w-3 text-indigo-500" />
                        <span>Views</span>
                      </div>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100 text-[11px]">
                        {tiktokPost.viewsRealtime.toLocaleString('id-ID')}
                      </span>
                    </div>

                    {/* Likes */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-500 font-medium">
                        <Heart className="h-3 w-3 text-rose-500" />
                        <span>Likes</span>
                      </div>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100 text-[11px]">
                        {getLikes(tiktokPost).toLocaleString('id-ID')}
                      </span>
                    </div>

                    {/* Comments */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-500 font-medium">
                        <MessageCircle className="h-3 w-3 text-sky-500" />
                        <span>Comments</span>
                      </div>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100 text-[11px]">
                        {getComments(tiktokPost).toLocaleString('id-ID')}
                      </span>
                    </div>

                    {/* Saves */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-500 font-medium">
                        <Bookmark className="h-3 w-3 text-amber-500" />
                        <span>Saves</span>
                      </div>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100 text-[11px]">
                        {getSaves(tiktokPost).toLocaleString('id-ID')}
                      </span>
                    </div>

                    {/* Shares */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-500 font-medium">
                        <Share2 className="h-3 w-3 text-emerald-500" />
                        <span>Shares</span>
                      </div>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100 text-[11px]">
                        {getShares(tiktokPost).toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="py-8 text-center bg-slate-50/50 dark:bg-slate-900/20 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center p-4">
                <AlertTriangle className="h-6 w-6 text-slate-400 mb-2" />
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">Belum Ada Versi TikTok</h5>
                <p className="text-[10px] text-slate-400 mt-1 max-w-[280px] leading-relaxed">
                  Konten ini baru terdeteksi di Instagram. Simulasikan cross-posting ke TikTok dalam hitungan detik.
                </p>
                <button
                  onClick={() => handleSimulateTwin('tiktok')}
                  className="mt-3 flex items-center gap-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1.5 text-[10px]"
                >
                  <Plus className="h-3.5 w-3.5" /> Simulasikan Post ke TikTok
                </button>
              </div>
            )}
          </div>

          {/* Instagram Platform Section */}
          <div className="rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-950 p-5 shadow-sm relative overflow-hidden">
            {/* Instagram sunset gradient thin top bar */}
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600" />
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white font-black text-xs font-sans tracking-tight">
                  IG
                </div>
                <div>
                  <span className="text-xs font-black text-slate-800 dark:text-slate-100">Instagram Reel</span>
                  <span className="mx-1.5 text-slate-300">•</span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {instagramPost ? formatDate(instagramPost.postedAt) : 'Belum diunggah'}
                  </span>
                </div>
              </div>
              
              {instagramPost && instagramPost.anomaly && (
                <span className="rounded-full bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50 px-2 py-0.5 text-[9px] font-bold text-rose-600 dark:text-rose-400 animate-pulse">
                  ⚠️ Anomali
                </span>
              )}
            </div>

            {instagramPost ? (
              <div className="flex flex-col md:flex-row items-stretch gap-4">
                {/* Info and Status Details (Left inside card) */}
                <div className="flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    {/* Event context */}
                    {instagramPost.islamicEvent ? (
                      <div className="flex items-start gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/10 p-2 rounded-lg border border-emerald-100/40 dark:border-emerald-950/20">
                        <Award className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>Relevan: **{instagramPost.islamicEvent.name}**</span>
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400 italic">
                        Tema umum, tawarkan AI saran untuk mengaitkan ke Hari Raya Islam.
                      </div>
                    )}

                    {/* Health status description */}
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {instagramPost.anomaly ? (
                        <span className="text-amber-600 dark:text-amber-400 font-semibold">
                          ⚠️ {instagramPost.anomaly.description}
                        </span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">
                          ✅ Performa postingan terpantau sehat dengan rasio pertumbuhan stabil.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>Post ID: {instagramPost.id}</span>
                  </div>
                </div>

                {/* Simplified layout: Thumbnail on the right */}
                <div className="w-24 md:w-28 shrink-0 relative aspect-[9/16] rounded-xl overflow-hidden group border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shadow-md">
                  {instagramPost.thumbnail ? (
                    <img 
                      src={instagramPost.thumbnail} 
                      alt="Instagram preview" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                      <Smartphone className="h-6 w-6 stroke-1 mb-1 text-slate-500" />
                      <span className="text-[9px]">No Cover</span>
                    </div>
                  )}
                  {/* Upload overlay trigger on hover */}
                  <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center cursor-pointer z-10">
                    <Upload className="h-4 w-4 text-white mb-1" />
                    <span className="text-[8px] font-bold text-white uppercase tracking-wider">Unggah Gambar</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFile(e.target.files[0], instagramPost);
                        }
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      title="Ganti Thumbnail"
                    />
                  </div>
                </div>

                {/* Metrics on the Right side of Thumbnail */}
                <div className="w-40 shrink-0 bg-slate-50/60 dark:bg-slate-900/40 rounded-xl p-3 border border-slate-100/50 dark:border-slate-800/50 flex flex-col justify-between space-y-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block border-b border-slate-100 dark:border-slate-800/80 pb-1">
                    Metrik Utama
                  </span>
                  
                  <div className="space-y-2">
                    {/* Views */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-500 font-medium">
                        <Eye className="h-3 w-3 text-indigo-500" />
                        <span>Views</span>
                      </div>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100 text-[11px]">
                        {instagramPost.viewsRealtime.toLocaleString('id-ID')}
                      </span>
                    </div>

                    {/* Likes */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-500 font-medium">
                        <Heart className="h-3 w-3 text-rose-500" />
                        <span>Likes</span>
                      </div>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100 text-[11px]">
                        {getLikes(instagramPost).toLocaleString('id-ID')}
                      </span>
                    </div>

                    {/* Comments */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-500 font-medium">
                        <MessageCircle className="h-3 w-3 text-sky-500" />
                        <span>Comments</span>
                      </div>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100 text-[11px]">
                        {getComments(instagramPost).toLocaleString('id-ID')}
                      </span>
                    </div>

                    {/* Saves */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-500 font-medium">
                        <Bookmark className="h-3 w-3 text-amber-500" />
                        <span>Saves</span>
                      </div>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100 text-[11px]">
                        {getSaves(instagramPost).toLocaleString('id-ID')}
                      </span>
                    </div>

                    {/* Shares */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-500 font-medium">
                        <Share2 className="h-3 w-3 text-emerald-500" />
                        <span>Shares</span>
                      </div>
                      <span className="font-bold font-mono text-slate-800 dark:text-slate-100 text-[11px]">
                        {getShares(instagramPost).toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="py-8 text-center bg-slate-50/50 dark:bg-slate-900/20 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center p-4">
                <AlertTriangle className="h-6 w-6 text-slate-400 mb-2" />
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">Belum Ada Versi Instagram</h5>
                <p className="text-[10px] text-slate-400 mt-1 max-w-[280px] leading-relaxed">
                  Konten ini baru terdeteksi di TikTok. Simulasikan cross-posting ke Instagram Reel dalam hitungan detik.
                </p>
                <button
                  onClick={() => handleSimulateTwin('instagram')}
                  className="mt-3 flex items-center gap-1 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white font-bold px-3 py-1.5 text-[10px]"
                >
                  <Plus className="h-3.5 w-3.5" /> Simulasikan Post ke Instagram
                </button>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
