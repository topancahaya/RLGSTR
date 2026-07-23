import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Eye,
  Users,
  Percent,
  Calendar,
  AlertTriangle,
  Sparkles,
  Moon,
  Sun,
  Bell,
  BarChart3,
  BookOpen,
  Share2,
  Settings,
  HelpCircle,
  X,
  Check,
  Layers,
  Smartphone,
  Database
} from 'lucide-react';

import MetricCard from './components/MetricCard';
import TrendCharts from './components/TrendCharts';
import PlatformComparison from './components/PlatformComparison';
import ContentList from './components/ContentList';
import IslamicEventsOverlay from './components/IslamicEventsOverlay';
import ExportSection from './components/ExportSection';
import AIPredictions from './components/AIPredictions';
import ContentComparison from './components/ContentComparison';
import IndividualContentAnalysis from './components/IndividualContentAnalysis';
import DataIntegration from './components/DataIntegration';

import { CONTENT_POSTS, DAILY_STATS_YEAR, ANOMALY_ALERTS } from './data/mockData';
import { ContentPost, AnomalyAlert } from './types';

export default function App() {
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('isDarkMode');
    return saved ? JSON.parse(saved) : true;
  });

  // Calendar State: Date range filter (max 1 year)
  const [startDate, setStartDate] = useState('2025-07-20');
  const [endDate, setEndDate] = useState('2026-07-20');

  const handleStartDateChange = (val: string) => {
    const start = new Date(val);
    const end = new Date(endDate);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    
    if (diffDays < 7) {
      const newEnd = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
      const maxLimit = new Date('2026-07-20');
      if (newEnd > maxLimit) {
        const adjustedStart = new Date(maxLimit.getTime() - 7 * 24 * 60 * 60 * 1000);
        setStartDate(adjustedStart.toISOString().split('T')[0]);
        setEndDate('2026-07-20');
      } else {
        setStartDate(val);
        setEndDate(newEnd.toISOString().split('T')[0]);
      }
    } else {
      setStartDate(val);
    }
  };

  const handleEndDateChange = (val: string) => {
    const start = new Date(startDate);
    const end = new Date(val);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);

    if (diffDays < 7) {
      const newStart = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
      const minLimit = new Date('2025-07-20');
      if (newStart < minLimit) {
        const adjustedEnd = new Date(minLimit.getTime() + 7 * 24 * 60 * 60 * 1000);
        setStartDate('2025-07-20');
        setEndDate(adjustedEnd.toISOString().split('T')[0]);
      } else {
        setEndDate(val);
        setStartDate(newStart.toISOString().split('T')[0]);
      }
    } else {
      setEndDate(val);
    }
  };

  // KPI Focus State
  const [selectedKPI, setSelectedKPI] = useState<'views' | 'engagement' | 'followers'>('views');

  // Active Tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'comparison' | 'calendar' | 'contentComparison' | 'singleContent' | 'integration'>('singleContent');

  // Content library list (allows adding custom content dynamically)
  const [posts, setPosts] = useState<ContentPost[]>(() => {
    const saved = localStorage.getItem('socioscope_posts');
    return saved ? JSON.parse(saved) : CONTENT_POSTS;
  });

  // Anomaly notifications state
  const [anomalies, setAnomalies] = useState<AnomalyAlert[]>(() => {
    const saved = localStorage.getItem('socioscope_anomalies');
    return saved ? JSON.parse(saved) : ANOMALY_ALERTS;
  });

  // Notifications drawer state
  const [isBellOpen, setIsBellOpen] = useState(false);

  // Scroll detector for floating/sticky tab bar
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('socioscope_posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem('socioscope_anomalies', JSON.stringify(anomalies));
  }, [anomalies]);

  // Handle dark mode toggle
  useEffect(() => {
    localStorage.setItem('isDarkMode', JSON.stringify(isDarkMode));
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Add custom manual post
  const handleAddPost = (newPost: ContentPost) => {
    setPosts((prev) => [newPost, ...prev]);

    // If the added post has an anomaly, automatically trigger a new notification
    if (newPost.anomaly) {
      const newAlert: AnomalyAlert = {
        id: `alert-${Date.now()}`,
        postId: newPost.id,
        postTitle: newPost.title,
        platform: newPost.platform,
        metric: newPost.anomaly.type === 'drop' ? 'views' : 'followers',
        type: newPost.anomaly.type,
        severity: newPost.anomaly.severity,
        description: newPost.anomaly.description,
        detectedAt: new Date().toISOString(),
        resolved: false,
      };
      setAnomalies((prev) => [newAlert, ...prev]);
      setIsBellOpen(true); // Open bell panel immediately to notify user
    }
  };

  // Delete content post
  const handleDeletePost = (id: string) => {
    setPosts((prev) => prev.filter((post) => post.id !== id));
  };

  // Update whole content post
  const handleUpdatePost = (updatedPost: ContentPost) => {
    setPosts((prev) =>
      prev.map((post) => (post.id === updatedPost.id ? updatedPost : post))
    );
  };

  // Update content post thumbnail
  const handleUpdatePostThumbnail = (id: string, thumbnail: string) => {
    setPosts((prev) =>
      prev.map((post) => (post.id === id ? { ...post, thumbnail } : post))
    );
  };

  // Resolve / Dismiss anomaly notification
  const handleResolveAnomaly = (id: string) => {
    setAnomalies((prev) =>
      prev.map((alert) => (alert.id === id ? { ...alert, resolved: true } : alert))
    );
  };

  // Calculate filtered stats based on active calendar selection
  const aggregatedKPIs = useMemo(() => {
    const filtered = posts.filter((post) => {
      return post.postedAt >= startDate && post.postedAt <= endDate;
    });

    const stats = {
      views: { current: 0, prev: 0, pct: 0 },
      engagement: { current: 0, prev: 0, pct: 0 },
      followers: { current: 0, prev: 0, pct: 0 },
    };

    if (filtered.length === 0) return stats;

    // Calculate sum for selected period
    let totalViews = 0;
    let totalFollowers = 0;
    let totalEngagement = 0;

    filtered.forEach((post) => {
      totalViews += post.viewsRealtime;
      totalFollowers += post.followersRealtime;
      totalEngagement += post.engagementRealtime;
    });

    const avgEngagement = parseFloat((totalEngagement / filtered.length).toFixed(2));

    // Simulated benchmark offsets to produce visual comparison percentages
    stats.views = {
      current: totalViews,
      prev: Math.floor(totalViews * 0.88),
      pct: 12.4,
    };
    stats.engagement = {
      current: avgEngagement,
      prev: parseFloat((avgEngagement * 0.93).toFixed(2)),
      pct: 7.2,
    };
    stats.followers = {
      current: totalFollowers,
      prev: Math.floor(totalFollowers * 0.85),
      pct: 14.8,
    };

    return stats;
  }, [posts, startDate, endDate]);

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toLocaleString('id-ID');
  };

  const unresolvedAnomalies = useMemo(() => {
    return anomalies.filter((a) => !a.resolved);
  }, [anomalies]);

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 font-sans pb-16">
      
      {/* Upper Brand Navbar */}
      <nav className="sticky top-0 z-40 w-full border-b border-slate-100 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          
          {/* Logo brand and Indonesian designation */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black dark:bg-[#d0ff00] text-white dark:text-black font-black text-xl tracking-tighter border border-zinc-700">
              R
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black tracking-wider text-slate-900 dark:text-white leading-none uppercase">
                  RLGSTR <span className="text-[#d0ff00]">// ANALYTICS</span>
                </span>
                <span className="rounded bg-[#d0ff00] px-1.5 py-0.5 text-[8px] font-black text-black uppercase">
                  EDGY
                </span>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-zinc-400 mt-0.5 font-mono">Platform Performa Konten Dwi-Platform</p>
            </div>
          </div>

          {/* Action buttons on the right */}
          <div className="flex items-center gap-4">
            
            {/* Notifications Alert Bell (Anomaly Detector) */}
            <div className="relative">
              <button
                onClick={() => setIsBellOpen(!isBellOpen)}
                className="relative rounded-xl border border-slate-100 dark:border-slate-800 p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                id="notification-bell-btn"
              >
                <Bell className="h-4 w-4" />
                {unresolvedAnomalies.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white animate-pulse">
                    {unresolvedAnomalies.length}
                  </span>
                )}
              </button>

              {/* Anomaly Droplist Dropdown */}
              <AnimatePresence>
                {isBellOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 md:w-96 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xl z-50"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">Peringatan Anomali Statistik</span>
                      <button onClick={() => setIsBellOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 space-y-3 max-h-72 overflow-y-auto">
                      {unresolvedAnomalies.length === 0 ? (
                        <div className="py-6 text-center text-xs text-slate-400">
                          Tidak ada anomali aktif. Performa statistik Anda stabil!
                        </div>
                      ) : (
                        unresolvedAnomalies.map((alert) => (
                          <div
                            key={alert.id}
                            className={`rounded-xl p-3 border text-xs ${
                              alert.severity === 'critical'
                                ? 'bg-rose-50/30 dark:bg-rose-950/5 border-rose-100 dark:border-rose-950/20 text-rose-950 dark:text-rose-200'
                                : 'bg-amber-50/30 dark:bg-amber-950/5 border-amber-100 dark:border-amber-950/20 text-amber-950 dark:text-amber-200'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1">
                              <span className="font-bold">{alert.postTitle}</span>
                              <span className="uppercase text-[8px] font-black rounded px-1 bg-white/70 dark:bg-slate-800">
                                {alert.platform}
                              </span>
                            </div>
                            <p className="mt-1 text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                              {alert.description}
                            </p>
                            <div className="mt-2.5 flex items-center justify-between border-t border-dashed border-slate-200/50 dark:border-slate-800/40 pt-2">
                              <span className="text-[9px] font-mono text-slate-400">Detected: {alert.detectedAt.substring(11, 16)} WIB</span>
                              <button
                                onClick={() => handleResolveAnomaly(alert.id)}
                                className="flex items-center gap-0.5 font-semibold text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline"
                              >
                                <Check className="h-3.5 w-3.5" /> Selesaikan
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dark Mode Switcher */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="rounded-xl border border-slate-100 dark:border-slate-800 p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
              id="theme-toggle-btn"
              title="Ganti Mode Tampilan"
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Sticky Floating Navigation Tab Bar */}
      <div 
        className={`sticky top-[64px] z-30 transition-all duration-300 w-full border-b ${
          isScrolled 
            ? 'bg-white/85 dark:bg-slate-950/85 backdrop-blur-md border-slate-200/80 dark:border-slate-800/80 shadow-md shadow-slate-100/30 dark:shadow-black/10 py-3' 
            : 'bg-transparent border-transparent py-5'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          
          {/* Tab Selection */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none rounded-xl bg-zinc-200 dark:bg-zinc-900/90 p-1.5 border border-zinc-300 dark:border-zinc-800 self-start max-w-full">
            <button
              onClick={() => setActiveTab('singleContent')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-black uppercase tracking-wider transition-all shrink-0 font-mono ${
                activeTab === 'singleContent'
                  ? 'bg-[#d0ff00] text-black shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <Smartphone className="h-4 w-4" /> Performa Satuan
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-black uppercase tracking-wider transition-all shrink-0 font-mono ${
                activeTab === 'dashboard'
                  ? 'bg-[#d0ff00] text-black shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <BarChart3 className="h-4 w-4" /> Dashboard Metrik
            </button>
            
            <button
              onClick={() => setActiveTab('comparison')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-black uppercase tracking-wider transition-all shrink-0 font-mono ${
                activeTab === 'comparison'
                  ? 'bg-[#d0ff00] text-black shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <Share2 className="h-4 w-4" /> Komparasi Platform
            </button>

            <button
              onClick={() => setActiveTab('contentComparison')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-black uppercase tracking-wider transition-all shrink-0 font-mono ${
                activeTab === 'contentComparison'
                  ? 'bg-[#d0ff00] text-black shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <Layers className="h-4 w-4" /> Komparasi Konten
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-black uppercase tracking-wider transition-all shrink-0 font-mono ${
                activeTab === 'calendar'
                  ? 'bg-[#d0ff00] text-black shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <BookOpen className="h-4 w-4" /> Momentum Islami
            </button>

            <button
              onClick={() => setActiveTab('integration')}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-black uppercase tracking-wider transition-all shrink-0 font-mono ${
                activeTab === 'integration'
                  ? 'bg-[#d0ff00] text-black shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <Database className="h-4 w-4" /> Integrasi Data
            </button>
          </div>

          {/* Calendar Picker Section */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center rounded-2xl border border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 p-2.5 px-3.5 shadow-sm self-start lg:self-auto shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 pr-2 sm:border-r border-slate-100 dark:border-slate-800">
              <Calendar className="h-4 w-4 text-slate-500" />
              <span>Opsi Kalender (Min. 1 Minggu)</span>
            </div>
            
            <div className="flex items-center gap-2">
              <input
                type="date"
                min="2025-07-20"
                max="2026-07-20"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs outline-none focus:border-indigo-500 text-slate-600 dark:text-slate-300 font-mono"
              />
              <span className="text-slate-400 text-xs">s/d</span>
              <input
                type="date"
                min="2025-07-20"
                max="2026-07-20"
                value={endDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs outline-none focus:border-indigo-500 text-slate-600 dark:text-slate-300 font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 mt-4 sm:px-6">

        {/* Dynamic View Tab Contents */}
        <div className="mt-8 space-y-8">
          
          {/* Active Tab View Rendering */}
          {activeTab === 'dashboard' && (
            <>
              {/* Core KPI Cards Section */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <MetricCard
                  id="views"
                  title="Views (Penayangan)"
                  value={formatNumber(aggregatedKPIs.views.current)}
                  subtext={`Rata-rata sblmnya: ${formatNumber(aggregatedKPIs.views.prev)}`}
                  trendPercentage={aggregatedKPIs.views.pct}
                  icon={<Eye className="h-5 w-5" />}
                  colorClass="views"
                  isActive={selectedKPI === 'views'}
                  onCardClick={() => setSelectedKPI('views')}
                />

                <MetricCard
                  id="engagement"
                  title="Avg Engagement Rate"
                  value={`${aggregatedKPIs.engagement.current}%`}
                  subtext={`Benchmark industri: ${aggregatedKPIs.engagement.prev}%`}
                  trendPercentage={aggregatedKPIs.engagement.pct}
                  icon={<Percent className="h-5 w-5" />}
                  colorClass="engagement"
                  isActive={selectedKPI === 'engagement'}
                  onCardClick={() => setSelectedKPI('engagement')}
                />

                <MetricCard
                  id="followers"
                  title="Net Followers Gained"
                  value={`+${formatNumber(aggregatedKPIs.followers.current)}`}
                  subtext={`Periode sblmnya: +${formatNumber(aggregatedKPIs.followers.prev)}`}
                  trendPercentage={aggregatedKPIs.followers.pct}
                  icon={<Users className="h-5 w-5" />}
                  colorClass="followers"
                  isActive={selectedKPI === 'followers'}
                  onCardClick={() => setSelectedKPI('followers')}
                />
              </div>

              {/* Long-Term Trend Visualization (Recharts Graph) */}
              <TrendCharts
                data={DAILY_STATS_YEAR}
                selectedKPI={selectedKPI}
                dateRange={{ start: startDate, end: endDate }}
              />

              {/* Server-Side AI Insights Panel (Gemini Connection) */}
              <AIPredictions
                posts={posts}
                selectedPlatform="all"
                dateRange={{ start: startDate, end: endDate }}
                activeKPIs={[selectedKPI]}
              />
            </>
          )}

          {activeTab === 'comparison' && (
            <>
              {/* Detailed Platform Comparer */}
              <PlatformComparison
                posts={posts}
                dailyData={DAILY_STATS_YEAR}
              />

              {/* Server-Side AI Insights filtered to Comparison */}
              <AIPredictions
                posts={posts}
                selectedPlatform="all"
                dateRange={{ start: startDate, end: endDate }}
                activeKPIs={['views', 'engagement']}
              />
            </>
          )}

          {activeTab === 'calendar' && (
            <>
              {/* Islamic Events Scheduler and suggested Hooks */}
              <IslamicEventsOverlay />
            </>
          )}

          {activeTab === 'contentComparison' && (
            <>
              {/* Head-to-Head Content Comparison Component */}
              <ContentComparison posts={posts} onUpdateThumbnail={handleUpdatePostThumbnail} />
            </>
          )}

          {activeTab === 'singleContent' && (
            <>
              {/* Interactive Individual Post Analysis and Discussion */}
              <IndividualContentAnalysis 
                posts={posts} 
                onUpdateThumbnail={handleUpdatePostThumbnail} 
                onAddPost={handleAddPost} 
              />
            </>
          )}

          {activeTab === 'integration' && (
            <>
              {/* Google Sheets and CSV Data Import & Connection */}
              <DataIntegration posts={posts} onAddPost={handleAddPost} />
            </>
          )}

          {/* Table List of Content (Both views: 1-Week Cutoff vs Realtime) */}
          <ContentList
            posts={posts}
            onAddPost={handleAddPost}
            onDeletePost={handleDeletePost}
            onEditPost={handleUpdatePost}
          />

          {/* Export section for presentations (PDF & CSV) */}
          <ExportSection
            posts={posts}
            dailyData={DAILY_STATS_YEAR}
            dateRange={{ start: startDate, end: endDate }}
            selectedPlatform="all"
          />

        </div>
      </main>
    </div>
  );
}
