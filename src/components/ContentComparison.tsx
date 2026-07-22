import React, { useState, useMemo, useEffect } from 'react';
import { ContentPost } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Calendar, HelpCircle, Check, TrendingUp, TrendingDown, Layers, Award, Upload, Image as ImageIcon, Link as LinkIcon } from 'lucide-react';

interface ContentComparisonProps {
  posts: ContentPost[];
  onUpdateThumbnail: (id: string, thumbnail: string) => void;
}

// Reusable Thumbnail Uploader Component supporting File Upload (drag & drop / click) and URL inputs
interface ThumbnailUploaderProps {
  postId: string;
  thumbnail: string;
  title: string;
  onUpdateThumbnail: (id: string, thumbnail: string) => void;
}

function ThumbnailUploader({ postId, thumbnail, title, onUpdateThumbnail }: ThumbnailUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlValue, setUrlValue] = useState('');

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Hanya diperbolehkan mengunggah file gambar!');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateThumbnail(postId, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlValue.trim()) {
      onUpdateThumbnail(postId, urlValue.trim());
      setShowUrlInput(false);
      setUrlValue('');
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full mt-3 sm:mt-0">
      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Gambar Thumbnail</span>
      
      {/* Drag & Drop Zone and Thumbnail Preview */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative aspect-video w-full rounded-xl border-2 border-dashed overflow-hidden flex flex-col items-center justify-center transition-all ${
          isDragging
            ? 'border-indigo-500 bg-indigo-500/10'
            : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400 bg-slate-50/50 dark:bg-slate-900/50'
        }`}
      >
        {thumbnail ? (
          <>
            <img
              src={thumbnail}
              alt={title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-2">
              <Upload className="h-4 w-4 text-white" />
              <span className="text-[9px] font-semibold text-white text-center">Ganti (Seret / Klik)</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center p-2 text-center text-slate-400 dark:text-slate-500">
            <ImageIcon className="h-5 w-5 mb-1 text-slate-300 dark:text-slate-600 animate-pulse" />
            <span className="text-[9px] font-medium leading-tight">Seret / Klik</span>
          </div>
        )}
        
        {/* Hidden File Input */}
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="absolute inset-0 opacity-0 cursor-pointer"
          title="Pilih gambar untuk thumbnail"
        />
      </div>

      {/* Alternate URL Input */}
      <div className="flex flex-col gap-1">
        {showUrlInput ? (
          <form onSubmit={handleUrlSubmit} className="flex gap-1">
            <input
              type="url"
              placeholder="URL gambar..."
              value={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 py-1 text-[9px] outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-300"
              required
            />
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-1.5 py-0.5 text-[9px] font-bold text-white transition-colors"
            >
              Set
            </button>
            <button
              type="button"
              onClick={() => setShowUrlInput(false)}
              className="rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 px-1.5 py-0.5 text-[9px] text-slate-500"
            >
              x
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setShowUrlInput(true)}
            className="flex items-center justify-center gap-1 text-[9px] text-indigo-500 hover:text-indigo-600 font-semibold"
          >
            <LinkIcon className="h-2.5 w-2.5" /> Masukkan URL gambar
          </button>
        )}
      </div>
    </div>
  );
}

export default function ContentComparison({ posts, onUpdateThumbnail }: ContentComparisonProps) {
  // Sort posts by newest postedAt date
  const sortedPosts = useMemo(() => {
    return [...posts].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  }, [posts]);

  // Selected "Newest" post
  const [selectedId, setSelectedId] = useState<string>(
    sortedPosts[0]?.id || ''
  );

  // Sync selectedId with available posts
  useEffect(() => {
    if (sortedPosts.length > 0) {
      if (!selectedId || !sortedPosts.some(p => p.id === selectedId)) {
        setSelectedId(sortedPosts[0].id);
      }
    } else {
      setSelectedId('');
    }
  }, [sortedPosts, selectedId]);

  const currentPost = useMemo(() => {
    return sortedPosts.find((p) => p.id === selectedId) || sortedPosts[0] || null;
  }, [selectedId, sortedPosts]);

  // Helper to get week of month (1-5)
  const getWeekOfMonth = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return Math.ceil(date.getDate() / 7);
    } catch {
      return 1;
    }
  };

  const getMonthName = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', { month: 'long' });
    } catch {
      return '';
    }
  };

  // Find companion post from last month, same week
  const comparisonPost = useMemo(() => {
    if (!currentPost) return null;

    const currentDate = new Date(currentPost.postedAt);
    const targetMonth = currentDate.getMonth() === 0 ? 11 : currentDate.getMonth() - 1;
    const targetYear = currentDate.getMonth() === 0 ? currentDate.getFullYear() - 1 : currentDate.getFullYear();
    const currentWeek = getWeekOfMonth(currentPost.postedAt);

    // 1. Exact match: same platform, last month, same week number
    const exactMatch = sortedPosts.find((p) => {
      if (p.id === currentPost.id) return false;
      if (p.platform !== currentPost.platform) return false;
      const pDate = new Date(p.postedAt);
      const pWeek = getWeekOfMonth(p.postedAt);
      return (
        pDate.getMonth() === targetMonth &&
        pDate.getFullYear() === targetYear &&
        pWeek === currentWeek
      );
    });

    if (exactMatch) return exactMatch;

    // 2. Loose match: same platform, last month
    const lastMonthPosts = sortedPosts.filter((p) => {
      if (p.id === currentPost.id) return false;
      if (p.platform !== currentPost.platform) return false;
      const pDate = new Date(p.postedAt);
      return pDate.getMonth() === targetMonth && pDate.getFullYear() === targetYear;
    });

    if (lastMonthPosts.length > 0) {
      // Return closest by day of month
      const currentDay = currentDate.getDate();
      return lastMonthPosts.sort((a, b) => {
        const dayA = new Date(a.postedAt).getDate();
        const dayB = new Date(b.postedAt).getDate();
        return Math.abs(dayA - currentDay) - Math.abs(dayB - currentDay);
      })[0];
    }

    // 3. Fallback: any older post on same platform
    return sortedPosts.find((p) => p.id !== currentPost.id && p.platform === currentPost.platform) || null;
  }, [currentPost, sortedPosts]);

  // Format date display
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Comparison metrics array for simple bar chart
  const comparisonData = useMemo(() => {
    if (!currentPost || !comparisonPost) return [];

    return [
      {
        name: 'Views (Penayangan)',
        [currentPost.title.substring(0, 20) + '...']: currentPost.viewsRealtime,
        [comparisonPost.title.substring(0, 20) + '...']: comparisonPost.viewsRealtime,
        currentVal: currentPost.viewsRealtime,
        prevVal: comparisonPost.viewsRealtime,
        isPercentage: false,
      },
      {
        name: 'Engagement Rate (%)',
        [currentPost.title.substring(0, 20) + '...']: currentPost.engagementRealtime,
        [comparisonPost.title.substring(0, 20) + '...']: comparisonPost.engagementRealtime,
        currentVal: currentPost.engagementRealtime,
        prevVal: comparisonPost.engagementRealtime,
        isPercentage: true,
      },
      {
        name: 'Follower Gain',
        [currentPost.title.substring(0, 20) + '...']: currentPost.followersRealtime,
        [comparisonPost.title.substring(0, 20) + '...']: comparisonPost.followersRealtime,
        currentVal: currentPost.followersRealtime,
        prevVal: comparisonPost.followersRealtime,
        isPercentage: false,
      },
    ];
  }, [currentPost, comparisonPost]);

  // Calculating simple percentage improvement
  const statsSummary = useMemo(() => {
    if (!currentPost || !comparisonPost) return null;

    const viewsDiff = currentPost.viewsRealtime - comparisonPost.viewsRealtime;
    const viewsPct = comparisonPost.viewsRealtime !== 0 ? Math.round((viewsDiff / comparisonPost.viewsRealtime) * 100) : 0;

    const engDiff = currentPost.engagementRealtime - comparisonPost.engagementRealtime;
    const engPct = comparisonPost.engagementRealtime !== 0 ? Math.round((engDiff / comparisonPost.engagementRealtime) * 100) : 0;

    const folDiff = currentPost.followersRealtime - comparisonPost.followersRealtime;
    const folPct = comparisonPost.followersRealtime !== 0 ? Math.round((folDiff / comparisonPost.followersRealtime) * 100) : 0;

    return {
      viewsPct,
      viewsDiff,
      engPct,
      engDiff,
      folPct,
      folDiff,
    };
  }, [currentPost, comparisonPost]);

  return (
    <div className="space-y-6" id="content-comparison-tab">
      
      {/* Intro and Selector Header */}
      <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Layers className="h-5 w-5 text-indigo-500" /> Komparasi Konten Head-to-Head
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              Bandingkan performa konten terbaru Anda secara otomatis dengan konten dari <strong>bulan lalu di minggu yang sama</strong>. Ideal untuk laporan mingguan antar divisi.
            </p>
          </div>

          <div className="flex items-center gap-2 min-w-[260px]">
            <span className="text-xs font-medium text-slate-500 shrink-0">Pilih Konten:</span>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs outline-none focus:border-indigo-500 text-slate-700 dark:text-slate-300 font-medium"
            >
              {sortedPosts.map((post) => (
                <option key={post.id} value={post.id}>
                  [{post.platform.toUpperCase()}] {post.title.substring(0, 45)}...
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {currentPost && comparisonPost ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Card Side-By-Side Visual Comparison */}
          <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left: Current Month Post */}
            <div className="rounded-2xl border-2 border-indigo-500 bg-indigo-50/5 dark:bg-indigo-950/10 p-5 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-3 right-3 rounded-full bg-indigo-500 text-white text-[9px] font-bold px-2 py-0.5 uppercase tracking-wider">
                Konten Terbaru (Bulan Ini)
              </div>
              
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                    currentPost.platform === 'tiktok'
                      ? 'bg-black text-white'
                      : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  }`}>
                    {currentPost.platform}
                  </span>

                  <h4 className="text-sm font-bold text-slate-800 dark:text-white mt-3 line-clamp-2 pr-12">
                    {currentPost.title}
                  </h4>
                  
                  <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-slate-400">
                    <span className="font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                      {formatDate(currentPost.postedAt)}
                    </span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      Minggu ke-{getWeekOfMonth(currentPost.postedAt)} {getMonthName(currentPost.postedAt)}
                    </span>
                  </div>
                </div>

                <div className="w-full sm:w-36 shrink-0">
                  <ThumbnailUploader
                    postId={currentPost.id}
                    thumbnail={currentPost.thumbnail}
                    title={currentPost.title}
                    onUpdateThumbnail={onUpdateThumbnail}
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400">Views</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">
                    {currentPost.viewsRealtime.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400">Engagement</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">
                    {currentPost.engagementRealtime}%
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400">Followers Gain</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">
                    +{currentPost.followersRealtime}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Last Month Post */}
            <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-5 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-3 right-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[9px] font-bold px-2 py-0.5 uppercase tracking-wider">
                Pembanding (Bulan Lalu)
              </div>
              
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                    comparisonPost.platform === 'tiktok'
                      ? 'bg-black text-white'
                      : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                  }`}>
                    {comparisonPost.platform}
                  </span>

                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-3 line-clamp-2 pr-12">
                    {comparisonPost.title}
                  </h4>
                  
                  <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-slate-400">
                    <span className="font-mono bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                      {formatDate(comparisonPost.postedAt)}
                    </span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Minggu ke-{getWeekOfMonth(comparisonPost.postedAt)} {getMonthName(comparisonPost.postedAt)}
                    </span>
                  </div>
                </div>

                <div className="w-full sm:w-36 shrink-0">
                  <ThumbnailUploader
                    postId={comparisonPost.id}
                    thumbnail={comparisonPost.thumbnail}
                    title={comparisonPost.title}
                    onUpdateThumbnail={onUpdateThumbnail}
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2 border-t border-slate-100 dark:border-slate-800/60 pt-4">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400">Views</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">
                    {comparisonPost.viewsRealtime.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400">Engagement</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">
                    {comparisonPost.engagementRealtime}%
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400">Followers Gain</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">
                    +{comparisonPost.followersRealtime}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Side-by-Side Bar Chart of KPI Differences */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-6 shadow-sm">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">
              Grafik Komparasi KPI (Bulan Ini vs Bulan Lalu)
            </h4>
            
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    {
                      name: 'Views',
                      'Bulan Ini': currentPost.viewsRealtime,
                      'Bulan Lalu': comparisonPost.viewsRealtime,
                    },
                    {
                      name: 'Follower Gain',
                      'Bulan Ini': currentPost.followersRealtime,
                      'Bulan Lalu': comparisonPost.followersRealtime,
                    }
                  ]}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.15)" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '8px',
                      border: 'none',
                    }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="Bulan Ini" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Bulan Lalu" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            {/* Split separate graph for Engagement Rate to prevent visual skew */}
            <div className="mt-4 border-t border-slate-100 dark:border-slate-800/60 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Perbandingan Rasio Interaksi (Engagement):</span>
                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className="text-indigo-600 font-bold">Bulan Ini: {currentPost.engagementRealtime}%</span>
                  <span className="text-slate-500">vs</span>
                  <span className="text-slate-400">Bulan Lalu: {comparisonPost.engagementRealtime}%</span>
                </div>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-2 overflow-hidden flex">
                <div 
                  className="bg-indigo-500 h-full transition-all duration-500" 
                  style={{ width: `${(currentPost.engagementRealtime / (currentPost.engagementRealtime + comparisonPost.engagementRealtime || 1)) * 100}%` }}
                />
                <div 
                  className="bg-slate-300 dark:bg-slate-600 h-full transition-all duration-500" 
                  style={{ width: `${(comparisonPost.engagementRealtime / (currentPost.engagementRealtime + comparisonPost.engagementRealtime || 1)) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Simplified Presentation Insights & Speaker notes (For other departments) */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-6 shadow-sm">
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-1">
                <Award className="h-4 w-4 text-indigo-500" /> Rangkuman Presentasi Divisi
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                Poin ringkas dan siap pakai yang bisa langsung dipresentasikan tanpa perlu menjelaskan statistik data rumit kepada departemen lain.
              </p>

              {statsSummary && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/30 p-3">
                    {statsSummary.viewsPct >= 0 ? (
                      <TrendingUp className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">Performa Penayangan (Views)</h5>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {statsSummary.viewsPct >= 0 
                          ? `Penayangan naik ${statsSummary.viewsPct}% (+${statsSummary.viewsDiff.toLocaleString('id-ID')} views) dibandingkan minggu yang sama bulan lalu.` 
                          : `Penayangan melambat sekitar ${Math.abs(statsSummary.viewsPct)}% dibanding bulan lalu. Perlu penyesuaian visual hook.`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/30 p-3">
                    {statsSummary.engDiff >= 0 ? (
                      <TrendingUp className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">Interaksi & Engagement</h5>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {statsSummary.engDiff >= 0 
                          ? `Keterikatan penonton meningkat ${statsSummary.engDiff.toFixed(1)}% poin. Konten dinilai jauh lebih komunikatif.` 
                          : `Rasio interaksi menyusut ${Math.abs(statsSummary.engDiff).toFixed(1)}% poin. Disarankan memperbanyak pertanyaan interaktif di kolom caption.`}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Presentation Notes Box */}
            <div className="mt-5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-950/20 p-4">
              <span className="text-[9px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider block">🗣️ Catatan Presenter (Slide Notes)</span>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed font-medium">
                "Bapak/Ibu sekalian, pada minggu ke-{getWeekOfMonth(currentPost.postedAt)} bulan ini, kita mengunggah konten berjudul '{currentPost.title}'. Jika dibandingkan dengan konten sejenis pada minggu yang sama bulan lalu, performa penayangan kita {statsSummary && statsSummary.viewsPct >= 0 ? 'mengalami peningkatan positif sebesar ' + statsSummary.viewsPct + '%' : 'mengalami sedikit penurunan sebesar ' + (statsSummary ? Math.abs(statsSummary.viewsPct) : 0) + '%'}. Ini menunjukkan strategi promosi visual kita {statsSummary && statsSummary.viewsPct >= 0 ? 'berjalan efektif dan bisa direplikasi' : 'perlu dievaluasi kembali bersama tim kreatif'}."
              </p>
            </div>

          </div>

        </div>
      ) : (
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-8 text-center text-slate-400">
          <Calendar className="h-8 w-8 mx-auto stroke-1 mb-2 text-slate-300 dark:text-slate-600" />
          <p className="text-sm">Silakan pilih konten untuk memulai komparasi mingguan.</p>
        </div>
      )}

    </div>
  );
}
