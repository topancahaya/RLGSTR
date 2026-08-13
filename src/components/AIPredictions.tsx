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
    <div className="rounded-2xl bg-white p-6 shadow-2xs" id="ai-predictions-card">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100/60 pb-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-2 text-white shadow-xs">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              Insight & Langkah Selanjutnya
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Rangkuman performa sederhana dan rekomendasi taktis yang siap dipresentasikan langsung ke tim atau divisi lain.
            </p>
          </div>
        </div>

        <button
          onClick={fetchAIInsights}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all disabled:opacity-50"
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
        <div className="mt-4 rounded-2xl bg-rose-50 border border-rose-100 p-4 text-xs text-rose-600 font-medium">
          <p className="font-bold">Gagal memuat rekomendasi:</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div className="mt-6 space-y-4 animate-pulse">
          <div className="h-4 bg-slate-100 rounded-xl w-3/4" />
          <div className="h-3.5 bg-slate-100 rounded-xl w-1/2" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="h-28 bg-slate-100 rounded-2xl" />
            <div className="h-28 bg-slate-100 rounded-2xl" />
          </div>
          <div className="h-16 bg-slate-100 rounded-2xl w-full" />
        </div>
      )}

      {/* Main Insights view */}
      {!loading && insight && (
        <div className="mt-5 space-y-5">
          
          {/* Executive Summary */}
          <div className="rounded-2xl bg-gradient-to-r from-indigo-50/40 via-purple-50/20 to-slate-50/60 border border-slate-100 p-4.5 shadow-xs">
            <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Poin Utama (Untuk Presentasi)</span>
            <p className="text-sm font-semibold text-slate-800 mt-1.5 leading-relaxed">
              {insight.summary}
            </p>
          </div>

          {/* Actionable Recommendations with Islamic Momentum Highlights */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Rencana Aksi & Rekomendasi Praktis
            </h4>
            <div className="space-y-3">
              {insight.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-100 bg-white p-4.5 hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-50/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-gradient-to-tr from-indigo-50 to-purple-50 p-2.5 text-indigo-600 shrink-0 mt-0.5 border border-indigo-100/50 shadow-xs">
                      <Lightbulb className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-slate-800">{rec.title}</span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[9px] font-bold text-slate-600 uppercase tracking-wide">
                          {rec.platform === 'both' ? 'TikTok & IG' : rec.platform}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                        {rec.description}
                      </p>
                    </div>
                  </div>

                  {rec.momentumEvent && (
                    <div className="inline-flex items-center gap-1.5 self-start md:self-center shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700 border border-emerald-100 shadow-xs">
                      <Sparkles className="h-3 w-3 text-emerald-500" />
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
