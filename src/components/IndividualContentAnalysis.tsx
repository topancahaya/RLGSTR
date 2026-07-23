import React, { useState, useEffect, useMemo } from 'react';
import { ContentPost, Platform } from '../types';
import {
  Smartphone,
  Upload,
  Award,
  AlertTriangle,
  Heart,
  MessageCircle,
  Share2,
  Check,
  Zap,
  Clock,
  Bookmark,
  Eye,
  Plus,
  Layers,
  ArrowUpRight
} from 'lucide-react';

interface IndividualContentAnalysisProps {
  posts: ContentPost[];
  onUpdateThumbnail: (id: string, thumbnail: string) => void;
  onAddPost?: (post: ContentPost) => void;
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

  if (uniqueTitles.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-8 text-center text-zinc-500 font-mono text-xs">
        BELUM ADA DATA KONTEN TERSEDIA. SILAKAN TAMBAHKAN KONTEN BARU.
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

  // Calculate ER: (Like + Komentar + Share + Save) / Views * 100%
  function calculateER(post: ContentPost): number {
    if (!post || !post.viewsRealtime || post.viewsRealtime === 0) return 0;
    const likes = getLikes(post);
    const comments = getComments(post);
    const saves = getSaves(post);
    const shares = getShares(post);
    const totalInteractions = likes + comments + saves + shares;
    const er = (totalInteractions / post.viewsRealtime) * 100;
    return Number(er.toFixed(2));
  }

  function formatDate(dateStr: string) {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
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

  // Simulate cross-platform twin upload proportionally from source post
  const handleSimulateTwin = (platformToCreate: Platform) => {
    if (!onAddPost) return;

    const sourcePost = platformToCreate === 'tiktok' ? instagramPost : tiktokPost;
    if (!sourcePost) return;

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

  return (
    <div className="space-y-6" id="individual-content-analysis-tab">
      
      {/* Title Selection Dropdown Bar - Edgy Brutalist High-Contrast Styling */}
      <div className="rounded-xl border-2 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0e14] p-5 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-[#d0ff00]" />
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pl-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#d0ff00] text-black">
                ANALYSIS
              </span>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-wide">
                PERFORMA DUAL-PLATFORM // INDIVIDUAL POST
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 font-mono">
              Pilih judul konten untuk evaluasi distribusi TikTok vs Instagram secara komparatif.
            </p>
          </div>

          <div className="flex items-center gap-2 min-w-[300px] md:max-w-md w-full">
            <span className="text-xs font-bold text-slate-700 dark:text-zinc-300 shrink-0 uppercase tracking-wider font-mono">
              JUDUL:
            </span>
            <select
              value={selectedTitle}
              onChange={(e) => setSelectedTitle(e.target.value)}
              className="w-full rounded-lg border-2 border-zinc-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 px-3 py-2 text-xs outline-none focus:border-[#d0ff00] text-slate-900 dark:text-white font-bold cursor-pointer transition-colors"
            >
              {uniqueTitles.map((title, index) => (
                <option key={index} value={title}>
                  {title.length > 60 ? `${title.substring(0, 60)}...` : title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Dual-Platform Cards in 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* TikTok Platform Card */}
        <div className="rounded-2xl border-2 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0e14] p-5 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-cyan-400 via-zinc-800 to-rose-500" />
          
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-black text-[#00f5ff] font-black text-sm flex items-center justify-center border border-zinc-700 shadow-sm">
                  TK
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                      TikTok Video
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-cyan-950 text-cyan-400 border border-cyan-800/60">
                      @official
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-400 font-mono block mt-0.5">
                    {tiktokPost ? `Rilis: ${formatDate(tiktokPost.postedAt)}` : 'Belum diunggah di TikTok'}
                  </span>
                </div>
              </div>

              {tiktokPost && tiktokPost.anomaly && (
                <span className="rounded bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 text-[9px] font-black text-rose-500 uppercase tracking-wider animate-pulse">
                  ⚠️ ANOMALI DETECTED
                </span>
              )}
            </div>

            {tiktokPost ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-start">
                  
                  {/* Thumbnail Cover */}
                  <div className="w-full sm:w-36 shrink-0 relative aspect-[9/16] rounded-xl overflow-hidden group border-2 border-zinc-200 dark:border-zinc-800 bg-zinc-900 shadow-inner">
                    {tiktokPost.thumbnail ? (
                      <img 
                        src={tiktokPost.thumbnail} 
                        alt="TikTok preview" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 p-3 text-center">
                        <Smartphone className="h-8 w-8 stroke-1 mb-2 text-zinc-600" />
                        <span className="text-[10px] font-mono">NO COVER</span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-3 text-center cursor-pointer z-10 backdrop-blur-[2px]">
                      <Upload className="h-5 w-5 text-[#d0ff00] mb-1.5" />
                      <span className="text-[9px] font-black text-white uppercase tracking-wider">GANTI COVER</span>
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

                  {/* Right Details */}
                  <div className="flex-1 space-y-3">
                    
                    {/* Event or Health */}
                    {tiktokPost.islamicEvent ? (
                      <div className="text-xs bg-emerald-950/20 border border-emerald-800/40 p-2.5 rounded-lg text-emerald-400">
                        <span className="font-extrabold uppercase tracking-wide block text-[10px]">RELEVANSI MOMENTUM:</span>
                        <p className="font-bold text-emerald-300 mt-0.5">{tiktokPost.islamicEvent.name}</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">{tiktokPost.islamicEvent.relevance}</p>
                      </div>
                    ) : (
                      <div className="text-[10px] text-zinc-400 font-mono bg-zinc-900/60 p-2 rounded-lg border border-zinc-800">
                        STATUS: Konten Umum (Non-Momentum).
                      </div>
                    )}

                    {/* Health Status */}
                    <div className="text-xs bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 leading-relaxed">
                      {tiktokPost.anomaly ? (
                        <span className="text-amber-400 font-bold flex items-center gap-1.5 text-[11px]">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                          {tiktokPost.anomaly.description}
                        </span>
                      ) : (
                        <span className="text-zinc-300 font-bold flex items-center gap-1.5 text-[11px]">
                          <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          Performa sehat & sebaran FYP stabil.
                        </span>
                      )}
                    </div>

                    {/* Engagement Rate Banner */}
                    <div className="p-3 rounded-xl bg-zinc-900 border-2 border-cyan-500/40 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Zap className="h-4 w-4 text-cyan-400 fill-cyan-400" />
                          <span className="text-xs font-black text-cyan-400 uppercase tracking-widest font-mono">
                            ENGAGEMENT (ER)
                          </span>
                        </div>
                        <span className="text-[9px] text-zinc-400 block mt-0.5 font-mono">
                          (Interaksi Total ÷ Views) × 100%
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-black font-mono text-cyan-300">
                          {calculateER(tiktokPost)}%
                        </span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Metrics Grid 3x2 */}
                <div className="grid grid-cols-3 gap-2 bg-zinc-900/40 p-3 rounded-xl border border-zinc-800/80">
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-zinc-400 font-bold uppercase block mb-0.5">VIEWS</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {tiktokPost.viewsRealtime.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-rose-400 font-bold uppercase block mb-0.5">LIKES</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {getLikes(tiktokPost).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-sky-400 font-bold uppercase block mb-0.5">COMMENTS</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {getComments(tiktokPost).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-amber-400 font-bold uppercase block mb-0.5">SAVES</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {getSaves(tiktokPost).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-emerald-400 font-bold uppercase block mb-0.5">SHARES</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {getShares(tiktokPost).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-indigo-400 font-bold uppercase block mb-0.5">1-WK VIEWS</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {tiktokPost.views1Week.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center bg-zinc-900/30 rounded-xl border-2 border-dashed border-zinc-800 flex flex-col items-center justify-center p-6">
                <AlertTriangle className="h-8 w-8 text-zinc-600 mb-2" />
                <h5 className="text-xs font-black text-white uppercase tracking-wider">VERSI TIKTOK BELUM TERSEDIA</h5>
                <p className="text-[11px] text-zinc-400 mt-1 max-w-xs leading-relaxed font-mono">
                  Simulasikan distribusi cross-platform ke TikTok dalam sekali klik.
                </p>
                <button
                  onClick={() => handleSimulateTwin('tiktok')}
                  className="mt-4 flex items-center gap-1.5 rounded-lg bg-[#d0ff00] hover:bg-[#b8e600] text-black font-black px-4 py-2 text-xs uppercase tracking-wider transition-colors shadow-md"
                >
                  <Plus className="h-4 w-4" /> SIMULASIKAN KE TIKTOK
                </button>
              </div>
            )}
          </div>

          <div className="text-[10px] text-zinc-500 font-mono flex items-center justify-between px-1">
            <span>PLATFORM ID: {tiktokPost ? tiktokPost.id : 'N/A'}</span>
            <span>FORMAT: VIDEO</span>
          </div>
        </div>

        {/* Instagram Platform Card */}
        <div className="rounded-2xl border-2 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0e14] p-5 shadow-md relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600" />
          
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white font-black text-sm flex items-center justify-center shadow-sm">
                  IG
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                      Instagram Reel
                    </span>
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-purple-950 text-purple-300 border border-purple-800/60">
                      @reels
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-400 font-mono block mt-0.5">
                    {instagramPost ? `Rilis: ${formatDate(instagramPost.postedAt)}` : 'Belum diunggah di Instagram'}
                  </span>
                </div>
              </div>

              {instagramPost && instagramPost.anomaly && (
                <span className="rounded bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 text-[9px] font-black text-rose-500 uppercase tracking-wider animate-pulse">
                  ⚠️ ANOMALI DETECTED
                </span>
              )}
            </div>

            {instagramPost ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-start">
                  
                  {/* Thumbnail Cover */}
                  <div className="w-full sm:w-36 shrink-0 relative aspect-[9/16] rounded-xl overflow-hidden group border-2 border-zinc-200 dark:border-zinc-800 bg-zinc-900 shadow-inner">
                    {instagramPost.thumbnail ? (
                      <img 
                        src={instagramPost.thumbnail} 
                        alt="Instagram preview" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 p-3 text-center">
                        <Smartphone className="h-8 w-8 stroke-1 mb-2 text-zinc-600" />
                        <span className="text-[10px] font-mono">NO COVER</span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-3 text-center cursor-pointer z-10 backdrop-blur-[2px]">
                      <Upload className="h-5 w-5 text-[#d0ff00] mb-1.5" />
                      <span className="text-[9px] font-black text-white uppercase tracking-wider">GANTI COVER</span>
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

                  {/* Right Details */}
                  <div className="flex-1 space-y-3">
                    
                    {/* Event or Health */}
                    {instagramPost.islamicEvent ? (
                      <div className="text-xs bg-emerald-950/20 border border-emerald-800/40 p-2.5 rounded-lg text-emerald-400">
                        <span className="font-extrabold uppercase tracking-wide block text-[10px]">RELEVANSI MOMENTUM:</span>
                        <p className="font-bold text-emerald-300 mt-0.5">{instagramPost.islamicEvent.name}</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">{instagramPost.islamicEvent.relevance}</p>
                      </div>
                    ) : (
                      <div className="text-[10px] text-zinc-400 font-mono bg-zinc-900/60 p-2 rounded-lg border border-zinc-800">
                        STATUS: Konten Umum (Non-Momentum).
                      </div>
                    )}

                    {/* Health Status */}
                    <div className="text-xs bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800 leading-relaxed">
                      {instagramPost.anomaly ? (
                        <span className="text-amber-400 font-bold flex items-center gap-1.5 text-[11px]">
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                          {instagramPost.anomaly.description}
                        </span>
                      ) : (
                        <span className="text-zinc-300 font-bold flex items-center gap-1.5 text-[11px]">
                          <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          Performa sehat & sebaran Reels stabil.
                        </span>
                      )}
                    </div>

                    {/* Engagement Rate Banner */}
                    <div className="p-3 rounded-xl bg-zinc-900 border-2 border-rose-500/40 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <Zap className="h-4 w-4 text-rose-400 fill-rose-400" />
                          <span className="text-xs font-black text-rose-400 uppercase tracking-widest font-mono">
                            ENGAGEMENT (ER)
                          </span>
                        </div>
                        <span className="text-[9px] text-zinc-400 block mt-0.5 font-mono">
                          (Interaksi Total ÷ Views) × 100%
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-black font-mono text-rose-300">
                          {calculateER(instagramPost)}%
                        </span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Metrics Grid 3x2 */}
                <div className="grid grid-cols-3 gap-2 bg-zinc-900/40 p-3 rounded-xl border border-zinc-800/80">
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-zinc-400 font-bold uppercase block mb-0.5">VIEWS</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {instagramPost.viewsRealtime.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-rose-400 font-bold uppercase block mb-0.5">LIKES</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {getLikes(instagramPost).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-sky-400 font-bold uppercase block mb-0.5">COMMENTS</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {getComments(instagramPost).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-amber-400 font-bold uppercase block mb-0.5">SAVES</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {getSaves(instagramPost).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-emerald-400 font-bold uppercase block mb-0.5">SHARES</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {getShares(instagramPost).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="bg-white dark:bg-zinc-950 p-2 rounded-lg border border-zinc-800">
                    <span className="text-[9px] text-purple-400 font-bold uppercase block mb-0.5">1-WK VIEWS</span>
                    <span className="font-bold font-mono text-xs text-white">
                      {instagramPost.views1Week.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center bg-zinc-900/30 rounded-xl border-2 border-dashed border-zinc-800 flex flex-col items-center justify-center p-6">
                <AlertTriangle className="h-8 w-8 text-zinc-600 mb-2" />
                <h5 className="text-xs font-black text-white uppercase tracking-wider">VERSI INSTAGRAM BELUM TERSEDIA</h5>
                <p className="text-[11px] text-zinc-400 mt-1 max-w-xs leading-relaxed font-mono">
                  Simulasikan distribusi cross-platform ke Instagram Reels dalam sekali klik.
                </p>
                <button
                  onClick={() => handleSimulateTwin('instagram')}
                  className="mt-4 flex items-center gap-1.5 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white font-black px-4 py-2 text-xs uppercase tracking-wider transition-colors shadow-md"
                >
                  <Plus className="h-4 w-4" /> SIMULASIKAN KE INSTAGRAM
                </button>
              </div>
            )}
          </div>

          <div className="text-[10px] text-zinc-500 font-mono flex items-center justify-between px-1">
            <span>PLATFORM ID: {instagramPost ? instagramPost.id : 'N/A'}</span>
            <span>FORMAT: REEL</span>
          </div>
        </div>

      </div>

    </div>
  );
}
