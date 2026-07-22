import { useMemo } from 'react';
import { ContentPost, PlatformDailyData } from '../types';
import { motion } from 'motion/react';
import { MessageCircle, Award, CheckCircle2, TrendingUp, Sparkles, Instagram } from 'lucide-react';

interface PlatformComparisonProps {
  posts: ContentPost[];
  dailyData: PlatformDailyData[];
}

export default function PlatformComparison({ posts, dailyData }: PlatformComparisonProps) {
  // Aggregate stats from individual posts
  const aggregatedStats = useMemo(() => {
    const stats = {
      tiktok: {
        views: 0,
        engagementSum: 0,
        followersGained: 0,
        postCount: 0,
        types: { video: 0, reel: 0, carousel: 0, photo: 0 },
      },
      instagram: {
        views: 0,
        engagementSum: 0,
        followersGained: 0,
        postCount: 0,
        types: { video: 0, reel: 0, carousel: 0, photo: 0 },
      },
    };

    posts.forEach((post) => {
      const p = post.platform;
      stats[p].views += post.viewsRealtime;
      stats[p].engagementSum += post.engagementRealtime;
      stats[p].followersGained += post.followersRealtime;
      stats[p].postCount += 1;
      stats[p].types[post.type] = (stats[p].types[post.type] || 0) + 1;
    });

    return {
      tiktok: {
        totalViews: stats.tiktok.views,
        avgEngagement: stats.tiktok.postCount > 0 ? parseFloat((stats.tiktok.engagementSum / stats.tiktok.postCount).toFixed(2)) : 0,
        totalFollowersGained: stats.tiktok.followersGained,
        postCount: stats.tiktok.postCount,
        topType: Object.entries(stats.tiktok.types).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A',
      },
      instagram: {
        totalViews: stats.instagram.views,
        avgEngagement: stats.instagram.postCount > 0 ? parseFloat((stats.instagram.engagementSum / stats.instagram.postCount).toFixed(2)) : 0,
        totalFollowersGained: stats.instagram.followersGained,
        postCount: stats.instagram.postCount,
        topType: Object.entries(stats.instagram.types).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A',
      },
    };
  }, [posts]);

  const winners = useMemo(() => {
    const tk = aggregatedStats.tiktok;
    const ig = aggregatedStats.instagram;

    return {
      views: tk.totalViews > ig.totalViews ? 'TikTok' : 'Instagram',
      engagement: tk.avgEngagement > ig.avgEngagement ? 'TikTok' : 'Instagram',
      followers: tk.totalFollowersGained > ig.totalFollowersGained ? 'TikTok' : 'Instagram',
    };
  }, [aggregatedStats]);

  // Highlighting specific platform strengths
  const platformStrengths = {
    tiktok: [
      'Penyebaran organik sangat cepat berkat algoritma For You Page (FYP).',
      'Format video pendek berdurasi 15-60 detik memiliki tingkat penyelesaian (watch rate) tertinggi.',
      'Sangat efektif untuk menjangkau audiens baru (non-followers) secara instan.',
      'Rasio interaksi komentar dan share yang sangat aktif.',
    ],
    instagram: [
      'Keanekaragaman format (Reels, Carousels, Stories, Feed Photos) memperkaya interaksi.',
      'Format Carousel memiliki tingkat penyelamatan (saves) materi edukasi/panduan yang paling unggul.',
      'Tingkat retensi pengikut (loyalitas followers) jauh lebih stabil jangka panjang.',
      'Sangat baik untuk membangun kedekatan brand dan komunitas lokal.',
    ],
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toLocaleString('id-ID');
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2" id="platform-comparison-grid">
      {/* TikTok Profile Card */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col justify-between"
      >
        <div className="p-6">
          <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800/40 pb-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-slate-950 p-2.5 text-white">
                <span className="font-bold text-lg leading-none font-mono">T</span>
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">TikTok Performance</h4>
                <p className="text-xs text-slate-400 dark:text-slate-500">Short Video & Discovery Engine</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded bg-black px-2 py-0.5 text-[10px] font-semibold text-white">
              <TrendingUp className="h-2.5 w-2.5" /> Discovery King
            </span>
          </div>

          {/* Core Comparative Stats */}
          <div className="mt-6 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-slate-50/50 dark:bg-slate-800/20 p-3 flex flex-col">
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">Total Views</span>
              <span className="text-lg font-bold text-slate-800 dark:text-white mt-1">
                {formatNumber(aggregatedStats.tiktok.totalViews)}
              </span>
              {winners.views === 'TikTok' && (
                <span className="text-[9px] font-semibold text-indigo-600 dark:text-indigo-400 mt-1 flex items-center gap-0.5">
                  <Award className="h-2.5 w-2.5" /> Paling Unggul
                </span>
              )}
            </div>

            <div className="rounded-xl bg-slate-50/50 dark:bg-slate-800/20 p-3 flex flex-col">
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">Avg Engagement</span>
              <span className="text-lg font-bold text-slate-800 dark:text-white mt-1">
                {aggregatedStats.tiktok.avgEngagement}%
              </span>
              {winners.engagement === 'TikTok' && (
                <span className="text-[9px] font-semibold text-indigo-600 dark:text-indigo-400 mt-1 flex items-center gap-0.5">
                  <Award className="h-2.5 w-2.5" /> Paling Unggul
                </span>
              )}
            </div>

            <div className="rounded-xl bg-slate-50/50 dark:bg-slate-800/20 p-3 flex flex-col">
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">Followers Gained</span>
              <span className="text-lg font-bold text-slate-800 dark:text-white mt-1">
                {formatNumber(aggregatedStats.tiktok.totalFollowersGained)}
              </span>
              {winners.followers === 'TikTok' && (
                <span className="text-[9px] font-semibold text-indigo-600 dark:text-indigo-400 mt-1 flex items-center gap-0.5">
                  <Award className="h-2.5 w-2.5" /> Paling Unggul
                </span>
              )}
            </div>
          </div>

          {/* Quick Metrics Breakdown */}
          <div className="mt-6">
            <h5 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Keunggulan Utama Platform</h5>
            <div className="space-y-2.5">
              {platformStrengths.tiktok.map((strength, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-slate-900 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <span>{strength}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Diagnostic Footer */}
        <div className="bg-slate-50 dark:bg-slate-800/30 p-4 border-t border-slate-100 dark:border-slate-800/40 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-indigo-500 shrink-0" />
          <span>Format andalan: <strong className="text-slate-700 dark:text-slate-200 uppercase">{aggregatedStats.tiktok.topType}</strong> (Views tertinggi selama momentum Ramadan).</span>
        </div>
      </motion.div>

      {/* Instagram Profile Card */}
      <motion.div
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 overflow-hidden shadow-sm flex flex-col justify-between"
      >
        <div className="p-6">
          <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800/40 pb-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-600 p-2.5 text-white">
                <Instagram className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">Instagram Performance</h4>
                <p className="text-xs text-slate-400 dark:text-slate-500">Multiformat & Community Core</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-950/30 dark:text-rose-400">
              <Sparkles className="h-2.5 w-2.5" /> Loyalty King
            </span>
          </div>

          {/* Core Comparative Stats */}
          <div className="mt-6 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-slate-50/50 dark:bg-slate-800/20 p-3 flex flex-col">
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">Total Views</span>
              <span className="text-lg font-bold text-slate-800 dark:text-white mt-1">
                {formatNumber(aggregatedStats.instagram.totalViews)}
              </span>
              {winners.views === 'Instagram' && (
                <span className="text-[9px] font-semibold text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-0.5">
                  <Award className="h-2.5 w-2.5" /> Paling Unggul
                </span>
              )}
            </div>

            <div className="rounded-xl bg-slate-50/50 dark:bg-slate-800/20 p-3 flex flex-col">
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">Avg Engagement</span>
              <span className="text-lg font-bold text-slate-800 dark:text-white mt-1">
                {aggregatedStats.instagram.avgEngagement}%
              </span>
              {winners.engagement === 'Instagram' && (
                <span className="text-[9px] font-semibold text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-0.5">
                  <Award className="h-2.5 w-2.5" /> Paling Unggul
                </span>
              )}
            </div>

            <div className="rounded-xl bg-slate-50/50 dark:bg-slate-800/20 p-3 flex flex-col">
              <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">Followers Gained</span>
              <span className="text-lg font-bold text-slate-800 dark:text-white mt-1">
                {formatNumber(aggregatedStats.instagram.totalFollowersGained)}
              </span>
              {winners.followers === 'Instagram' && (
                <span className="text-[9px] font-semibold text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-0.5">
                  <Award className="h-2.5 w-2.5" /> Paling Unggul
                </span>
              )}
            </div>
          </div>

          {/* Quick Metrics Breakdown */}
          <div className="mt-6">
            <h5 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Keunggulan Utama Platform</h5>
            <div className="space-y-2.5">
              {platformStrengths.instagram.map((strength, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{strength}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Diagnostic Footer */}
        <div className="bg-slate-50 dark:bg-slate-800/30 p-4 border-t border-slate-100 dark:border-slate-800/40 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-rose-500 shrink-0" />
          <span>Format andalan: <strong className="text-slate-700 dark:text-slate-200 uppercase">{aggregatedStats.instagram.topType}</strong> (Paling banyak disimpan & dibagikan ulang oleh komunitas).</span>
        </div>
      </motion.div>
    </div>
  );
}
