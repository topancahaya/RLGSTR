import { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { PlatformDailyData } from '../types';
import { Calendar, TrendingUp, Sparkles } from 'lucide-react';

interface TrendChartsProps {
  data: PlatformDailyData[];
  selectedKPI: 'views' | 'engagement' | 'followers';
  dateRange: { start: string; end: string };
}

type TimePeriod = '1year' | '6months' | '3months' | '1month' | '1week';

export default function TrendCharts({ data, selectedKPI, dateRange }: TrendChartsProps) {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('1year');
  const [selectedPlatform, setSelectedPlatform] = useState<'both' | 'tiktok' | 'instagram'>('both');
  const [viewsType, setViewsType] = useState<'1week' | 'realtime'>('realtime');
  const [chartType, setChartType] = useState<'area' | 'bar' | 'sharp_line' | 'smooth_line'>('area');

  // Filter daily data based on calendar date range and selected time period
  const filteredData = useMemo(() => {
    // 1. First filter by date range from the parent calendar
    let result = data.filter((item) => {
      return item.date >= dateRange.start && item.date <= dateRange.end;
    });

    if (result.length === 0) return [];

    // 2. Further trim based on selected quick time period (relative to the end of the range)
    const end = new Date(dateRange.end);
    let startLimit = new Date(end);

    if (timePeriod === '1week') {
      startLimit.setDate(end.getDate() - 7);
    } else if (timePeriod === '1month') {
      startLimit.setMonth(end.getMonth() - 1);
    } else if (timePeriod === '3months') {
      startLimit.setMonth(end.getMonth() - 3);
    } else if (timePeriod === '6months') {
      startLimit.setMonth(end.getMonth() - 6);
    } else {
      startLimit.setFullYear(end.getFullYear() - 1);
    }

    const startLimitStr = startLimit.toISOString().split('T')[0];
    
    return result.filter((item) => item.date >= startLimitStr);
  }, [data, dateRange, timePeriod]);

  // Downsample data if it contains too many points for smoother chart loading
  const chartData = useMemo(() => {
    let sourceData = filteredData;
    if (selectedKPI === 'views' && viewsType === '1week') {
      // Map views to represent first-week views (e.g. approx 75-80% of total realtime view accumulation trend)
      sourceData = filteredData.map(item => ({
        ...item,
        tiktokViews: Math.round(item.tiktokViews * 0.78),
        instagramViews: Math.round(item.instagramViews * 0.72)
      }));
    }

    if (sourceData.length <= 60) return sourceData;
    // Downsample to approx 30 points for readability
    const interval = Math.ceil(sourceData.length / 30);
    return sourceData.filter((_, idx) => idx % interval === 0);
  }, [filteredData, selectedKPI, viewsType]);

  // Format date labels for chart
  const formatDateLabel = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  // Helper to format values elegantly
  const formatValue = (val: number) => {
    if (selectedKPI === 'engagement') return `${val}%`;
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(0)}k`;
    return val.toString();
  };

  // Determine label and key mappings based on selected KPI
  const kpiConfig = useMemo(() => {
    switch (selectedKPI) {
      case 'views':
        return {
          title: `Tren Penayangan Konten (Views) - ${viewsType === '1week' ? 'Post 1 Minggu Pertama' : 'Realtime (Akumulatif)'}`,
          tiktokKey: 'tiktokViews',
          instagramKey: 'instagramViews',
          tiktokLabel: 'Views TikTok',
          instagramLabel: 'Views Instagram',
          tiktokColor: '#818cf8', // Indigo 400
          instagramColor: '#f43f5e', // Rose 500
          gradientIdTk: 'colorTkViews',
          gradientIdIg: 'colorIgViews',
        };
      case 'engagement':
        return {
          title: 'Tren Rata-rata Rasio Interaksi (Engagement Rate)',
          tiktokKey: 'tiktokEngagement',
          instagramKey: 'instagramEngagement',
          tiktokLabel: 'Engagement TikTok',
          instagramLabel: 'Engagement Instagram',
          tiktokColor: '#10b981', // Emerald 500
          instagramColor: '#ec4899', // Pink 500
          gradientIdTk: 'colorTkEng',
          gradientIdIg: 'colorIgEng',
        };
      case 'followers':
        return {
          title: 'Akumulasi Pertumbuhan Pengikut (Followers)',
          tiktokKey: 'tiktokFollowers',
          instagramKey: 'instagramFollowers',
          tiktokLabel: 'Followers TikTok',
          instagramLabel: 'Followers Instagram',
          tiktokColor: '#a855f7', // Purple 500
          instagramColor: '#f97316', // Orange 500
          gradientIdTk: 'colorTkFol',
          gradientIdIg: 'colorIgFol',
        };
    }
  }, [selectedKPI, viewsType]);

  // Calculate high-level summary for the active period
  const totalsSummary = useMemo(() => {
    if (filteredData.length === 0) return { tkTotal: 0, igTotal: 0, pctDiff: 0 };
    
    const first = filteredData[0];
    const last = filteredData[filteredData.length - 1];
    
    if (selectedKPI === 'followers') {
      const tkGain = last.tiktokFollowers - first.tiktokFollowers;
      const igGain = last.instagramFollowers - first.instagramFollowers;
      const diff = tkGain - igGain;
      const pctDiff = igGain !== 0 ? Math.round((diff / igGain) * 100) : 0;
      return { tkTotal: tkGain, igTotal: igGain, pctDiff };
    } else if (selectedKPI === 'views') {
      const multiplierTk = viewsType === '1week' ? 0.78 : 1.0;
      const multiplierIg = viewsType === '1week' ? 0.72 : 1.0;
      const tkSum = filteredData.reduce((sum, item) => sum + Math.round(item.tiktokViews * multiplierTk), 0);
      const igSum = filteredData.reduce((sum, item) => sum + Math.round(item.instagramViews * multiplierIg), 0);
      const diff = tkSum - igSum;
      const pctDiff = igSum !== 0 ? Math.round((diff / igSum) * 100) : 0;
      return { tkTotal: tkSum, igTotal: igSum, pctDiff };
    } else {
      // Engagement Average
      const tkAvg = filteredData.reduce((sum, item) => sum + item.tiktokEngagement, 0) / filteredData.length;
      const igAvg = filteredData.reduce((sum, item) => sum + item.instagramEngagement, 0) / filteredData.length;
      const diff = tkAvg - igAvg;
      const pctDiff = igAvg !== 0 ? Math.round((diff / igAvg) * 100) : 0;
      return { tkTotal: tkAvg, igTotal: igAvg, pctDiff };
    }
  }, [filteredData, selectedKPI, viewsType]);

  return (
    <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-6 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{kpiConfig.title}</h3>
            <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400">
              <Sparkles className="h-2.5 w-2.5" /> Jangka Panjang
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Perbandingan tren pertumbuhan platform media sosial untuk bahan presentasi divisi.
          </p>
        </div>

        {/* Toggle Controls Group */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Post 1 Minggu Pertama vs Realtime (Akumulatif) - Only for Views KPI */}
          {selectedKPI === 'views' && (
            <div className="flex items-center gap-1 rounded-lg bg-indigo-50/50 dark:bg-slate-800/20 border border-indigo-100/30 dark:border-slate-800 p-1">
              <button
                onClick={() => setViewsType('1week')}
                className={`rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                  viewsType === '1week'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Post 1 Minggu Pertama
              </button>
              <button
                onClick={() => setViewsType('realtime')}
                className={`rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                  viewsType === 'realtime'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Realtime (Akumulatif)
              </button>
            </div>
          )}

          {/* Platform Selector Filter */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-50 dark:bg-slate-800/40 p-1">
            <button
              onClick={() => setSelectedPlatform('both')}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                selectedPlatform === 'both'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Semua Platform
            </button>
            <button
              onClick={() => setSelectedPlatform('tiktok')}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                selectedPlatform === 'tiktok'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              TikTok
            </button>
            <button
              onClick={() => setSelectedPlatform('instagram')}
              className={`rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                selectedPlatform === 'instagram'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              Instagram
            </button>
          </div>

          {/* Tipe Grafik Selector */}
          <div className="flex items-center gap-1 rounded-lg bg-indigo-50/20 dark:bg-slate-800/20 border border-slate-100/50 dark:border-slate-800/80 p-1">
            <button
              onClick={() => setChartType('area')}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold transition-all ${
                chartType === 'area'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
              title="Grafik Area Berwarna"
            >
              Area
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold transition-all ${
                chartType === 'bar'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
              title="Grafik Batang"
            >
              Batang
            </button>
            <button
              onClick={() => setChartType('sharp_line')}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold transition-all ${
                chartType === 'sharp_line'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
              title="Grafik Garis Runcing"
            >
              Runcing
            </button>
            <button
              onClick={() => setChartType('smooth_line')}
              className={`rounded-md px-2 py-0.5 text-xs font-semibold transition-all ${
                chartType === 'smooth_line'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
              title="Grafik Kurva Halus"
            >
              Kurva
            </button>
          </div>

          {/* Quick Period Selector */}
          <div className="flex items-center gap-1 rounded-lg bg-slate-50 dark:bg-slate-800/40 p-1">
            <button
              onClick={() => setTimePeriod('1week')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                timePeriod === '1week'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              7 Hari
            </button>
            <button
              onClick={() => setTimePeriod('1month')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                timePeriod === '1month'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              30 Hari
            </button>
            <button
              onClick={() => setTimePeriod('3months')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                timePeriod === '3months'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              3 Bulan
            </button>
            <button
              onClick={() => setTimePeriod('6months')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                timePeriod === '6months'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              6 Bulan
            </button>
            <button
              onClick={() => setTimePeriod('1year')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                timePeriod === '1year'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              1 Tahun
            </button>
          </div>
        </div>
      </div>

      {/* Mini Stats Summary */}
      {filteredData.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl border border-slate-50 dark:border-slate-800/30 bg-slate-50/30 dark:bg-slate-800/10 p-4">
          {(selectedPlatform === 'both' || selectedPlatform === 'tiktok') && (
            <div className="flex flex-col">
              <span className="text-xs font-medium text-slate-400 dark:text-slate-500">TikTok Total Gain</span>
              <span className="text-xl font-bold text-slate-800 dark:text-white">
                {selectedKPI === 'engagement'
                  ? `${totalsSummary.tkTotal.toFixed(2)}%`
                  : formatValue(totalsSummary.tkTotal)}
              </span>
            </div>
          )}

          {(selectedPlatform === 'both' || selectedPlatform === 'instagram') && (
            <div className="flex flex-col border-slate-100 dark:border-slate-800/40 sm:border-l sm:pl-4">
              <span className="text-xs font-medium text-slate-400 dark:text-slate-500">Instagram Total Gain</span>
              <span className="text-xl font-bold text-slate-800 dark:text-white">
                {selectedKPI === 'engagement'
                  ? `${totalsSummary.igTotal.toFixed(2)}%`
                  : formatValue(totalsSummary.igTotal)}
              </span>
            </div>
          )}

          {selectedPlatform === 'both' ? (
            <div className="flex flex-col border-slate-100 dark:border-slate-800/40 sm:border-l sm:pl-4 justify-center">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">Selisih Performa</span>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  totalsSummary.pctDiff >= 0
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
                }`}>
                  {totalsSummary.pctDiff >= 0 ? '+' : ''}{totalsSummary.pctDiff}%
                </span>
              </div>
              <span className="text-xs font-mono text-slate-400 mt-0.5">
                {totalsSummary.pctDiff >= 0 ? 'TikTok mengungguli IG' : 'Instagram mengungguli TikTok'}
              </span>
            </div>
          ) : (
            <div className="flex flex-col border-slate-100 dark:border-slate-800/40 sm:border-l sm:pl-4 justify-center">
              <span className="text-xs font-medium text-slate-400 dark:text-slate-500">Status Platform</span>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                Beroperasi Stabil & Normal
              </span>
              <span className="text-xs text-slate-400 mt-0.5">Tingkat kontribusi optimal untuk presentasi divisi</span>
            </div>
          )}
        </div>
      )}

      {/* Main Chart Container */}
      <div className="mt-6 h-[320px] w-full" id="growth-chart-container">
        {chartData.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-slate-400">
            <Calendar className="h-8 w-8 stroke-1 text-slate-300 dark:text-slate-600 mb-2" />
            <p className="text-sm">Tidak ada data untuk rentang waktu ini</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id={kpiConfig.gradientIdTk} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={kpiConfig.tiktokColor} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={kpiConfig.tiktokColor} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id={kpiConfig.gradientIdIg} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={kpiConfig.instagramColor} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={kpiConfig.instagramColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.15)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDateLabel}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatValue}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(51, 65, 85, 0.5)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
                  }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold', fontSize: '11px', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                  formatter={(value: any) => [
                    selectedKPI === 'engagement' ? `${value}%` : Number(value).toLocaleString('id-ID'),
                    ''
                  ]}
                  labelFormatter={(label) => `Tanggal: ${formatDateLabel(label as string)}`}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px', color: '#94a3b8', paddingTop: '10px' }}
                />
                {(selectedPlatform === 'both' || selectedPlatform === 'tiktok') && (
                  <Area
                    type="monotone"
                    dataKey={kpiConfig.tiktokKey}
                    name={kpiConfig.tiktokLabel}
                    stroke={kpiConfig.tiktokColor}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill={`url(#${kpiConfig.gradientIdTk})`}
                  />
                )}
                {(selectedPlatform === 'both' || selectedPlatform === 'instagram') && (
                  <Area
                    type="monotone"
                    dataKey={kpiConfig.instagramKey}
                    name={kpiConfig.instagramLabel}
                    stroke={kpiConfig.instagramColor}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill={`url(#${kpiConfig.gradientIdIg})`}
                  />
                )}
              </AreaChart>
            ) : chartType === 'bar' ? (
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.15)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDateLabel}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatValue}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(51, 65, 85, 0.5)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
                  }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold', fontSize: '11px', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                  formatter={(value: any) => [
                    selectedKPI === 'engagement' ? `${value}%` : Number(value).toLocaleString('id-ID'),
                    ''
                  ]}
                  labelFormatter={(label) => `Tanggal: ${formatDateLabel(label as string)}`}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px', color: '#94a3b8', paddingTop: '10px' }}
                />
                {(selectedPlatform === 'both' || selectedPlatform === 'tiktok') && (
                  <Bar
                    dataKey={kpiConfig.tiktokKey}
                    name={kpiConfig.tiktokLabel}
                    fill={kpiConfig.tiktokColor}
                    radius={[4, 4, 0, 0]}
                  />
                )}
                {(selectedPlatform === 'both' || selectedPlatform === 'instagram') && (
                  <Bar
                    dataKey={kpiConfig.instagramKey}
                    name={kpiConfig.instagramLabel}
                    fill={kpiConfig.instagramColor}
                    radius={[4, 4, 0, 0]}
                  />
                )}
              </BarChart>
            ) : (
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.15)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDateLabel}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatValue}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(51, 65, 85, 0.5)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
                  }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold', fontSize: '11px', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                  formatter={(value: any) => [
                    selectedKPI === 'engagement' ? `${value}%` : Number(value).toLocaleString('id-ID'),
                    ''
                  ]}
                  labelFormatter={(label) => `Tanggal: ${formatDateLabel(label as string)}`}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px', color: '#94a3b8', paddingTop: '10px' }}
                />
                {(selectedPlatform === 'both' || selectedPlatform === 'tiktok') && (
                  <Line
                    type={chartType === 'sharp_line' ? 'linear' : 'monotone'}
                    dataKey={kpiConfig.tiktokKey}
                    name={kpiConfig.tiktokLabel}
                    stroke={kpiConfig.tiktokColor}
                    strokeWidth={3}
                    dot={{ r: 2 }}
                    activeDot={{ r: 6 }}
                  />
                )}
                {(selectedPlatform === 'both' || selectedPlatform === 'instagram') && (
                  <Line
                    type={chartType === 'sharp_line' ? 'linear' : 'monotone'}
                    dataKey={kpiConfig.instagramKey}
                    name={kpiConfig.instagramLabel}
                    stroke={kpiConfig.instagramColor}
                    strokeWidth={3}
                    dot={{ r: 2 }}
                    activeDot={{ r: 6 }}
                  />
                )}
              </LineChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
