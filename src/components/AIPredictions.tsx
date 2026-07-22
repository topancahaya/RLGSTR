import { useState, useEffect } from 'react';
import { ContentPost, AIInsightResponse } from '../types';
import { motion } from 'motion/react';
import { Sparkles, Loader2, ArrowRight, Lightbulb, TrendingUp, AlertTriangle } from 'lucide-react';

interface AIPredictionsProps {
  posts: ContentPost[];
  selectedPlatform: 'all' | 'tiktok' | 'instagram';
  dateRange: { start: string; end: string };
  activeKPIs: ('views' | 'engagement' | 'followers')[];
}

export default function AIPredictions({ posts, selectedPlatform, dateRange, activeKPIs }: AIPredictionsProps) {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<AIInsightResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Generate automated stats to pass to server for context
  const anomaliesCount = posts.filter(p => !!p.anomaly).length;
  const contentCount = posts.length;

  const fetchAIInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: selectedPlatform,
          dateRange,
          activeKPIs,
          contentCount,
          anomaliesCount
        })
      });

      if (!response.ok) {
        throw new Error("Gagal mengambil data insight dari server.");
      }

      const data = await response.json();
      setInsight(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Terjadi kesalahan koneksi server.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch insights automatically on mount or configuration changes
  useEffect(() => {
    fetchAIInsights();
  }, [selectedPlatform, dateRange, activeKPIs.join(',')]);

  return (
    <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-6 shadow-sm" id="ai-predictions-card">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-50 dark:border-slate-800/40 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 p-2 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              Insight & Langkah Selanjutnya
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Rangkuman performa sederhana dan rekomendasi taktis yang siap dipresentasikan langsung ke tim atau divisi lain.
            </p>
          </div>
        </div>

        <button
          onClick={fetchAIInsights}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          Perbarui Rekomendasi
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="mt-4 rounded-xl bg-rose-50 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-950/30 p-4 text-xs text-rose-600 dark:text-rose-400">
          <p className="font-bold">Gagal memuat rekomendasi:</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div className="mt-6 space-y-4 animate-pulse">
          <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded w-3/4" />
          <div className="h-3.5 bg-slate-100 dark:bg-slate-800 rounded w-1/2" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="h-28 bg-slate-100 dark:bg-slate-800 rounded-xl" />
            <div className="h-28 bg-slate-100 dark:bg-slate-800 rounded-xl" />
          </div>
          <div className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl w-full" />
        </div>
      )}

      {/* Main Insights view */}
      {!loading && insight && (
        <div className="mt-5 space-y-5">
          
          {/* Executive Summary */}
          <div className="rounded-xl bg-slate-50/50 dark:bg-slate-800/10 border border-slate-50 dark:border-slate-800/30 p-4">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Poin Utama (Untuk Presentasi)</span>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
              {insight.summary}
            </p>
          </div>

          {/* Actionable Recommendations with Islamic Momentum Highlights */}
          <div>
            <h4 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
              Rencana Aksi & Rekomendasi Praktis
            </h4>
            <div className="space-y-3">
              {insight.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 hover:border-indigo-100 dark:hover:border-indigo-950/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-indigo-50/50 dark:bg-indigo-950/20 p-2 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                      <Lightbulb className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{rec.title}</span>
                        <span className="rounded bg-slate-50 dark:bg-slate-800 px-1.5 py-0.2 text-[8px] font-bold text-slate-500 dark:text-slate-400 uppercase">
                          {rec.platform === 'both' ? 'TikTok & IG' : rec.platform}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {rec.description}
                      </p>
                    </div>
                  </div>

                  {rec.momentumEvent && (
                    <div className="inline-flex items-center gap-1 self-start md:self-center shrink-0 rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                      <Sparkles className="h-3 w-3 animate-pulse" />
                      Momentum: {rec.momentumEvent}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
