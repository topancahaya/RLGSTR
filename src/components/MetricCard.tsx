import { ReactNode } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  id: string;
  title: string;
  value: string | number;
  subtext: string;
  trendPercentage: number; // positive or negative
  icon: ReactNode;
  colorClass: string; // e.g., 'blue', 'purple', 'emerald'
  onCardClick?: () => void;
  isActive?: boolean;
}

export default function MetricCard({
  id,
  title,
  value,
  subtext,
  trendPercentage,
  icon,
  colorClass,
  onCardClick,
  isActive = false,
}: MetricCardProps) {
  const isPositive = trendPercentage >= 0;

  // Theme color maps
  const colorMaps: Record<string, { bg: string; text: string; border: string; accent: string }> = {
    views: {
      bg: 'bg-indigo-50/50 dark:bg-indigo-950/20',
      text: 'text-indigo-600 dark:text-indigo-400',
      border: 'border-indigo-100 dark:border-indigo-900/30',
      accent: 'indigo',
    },
    engagement: {
      bg: 'bg-emerald-50/50 dark:bg-emerald-950/20',
      text: 'text-emerald-600 dark:text-emerald-400',
      border: 'border-emerald-100 dark:border-emerald-900/30',
      accent: 'emerald',
    },
    followers: {
      bg: 'bg-rose-50/50 dark:bg-rose-950/20',
      text: 'text-rose-600 dark:text-rose-400',
      border: 'border-rose-100 dark:border-rose-900/30',
      accent: 'rose',
    },
  };

  const theme = colorMaps[colorClass] || colorMaps.views;

  return (
    <motion.div
      id={`metric-card-${id}`}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onCardClick}
      className={`relative overflow-hidden rounded-2xl border p-6 transition-all duration-300 cursor-pointer ${
        isActive
          ? 'border-indigo-500 dark:border-indigo-400 ring-2 ring-indigo-500/20 dark:ring-indigo-400/20 bg-white dark:bg-slate-900'
          : 'border-slate-100 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/50 backdrop-blur-md'
      }`}
    >
      {/* Decorative Accent Glow */}
      {isActive && (
        <div className={`absolute -right-12 -top-12 h-24 w-24 rounded-full blur-2xl opacity-20 ${
          colorClass === 'views' ? 'bg-indigo-500' : colorClass === 'engagement' ? 'bg-emerald-500' : 'bg-rose-500'
        }`} />
      )}

      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</span>
        <div className={`rounded-xl p-2.5 ${theme.bg} ${theme.text}`}>
          {icon}
        </div>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white font-sans">
          {value}
        </span>
        <div
          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
            isPositive
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400'
              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400'
          }`}
        >
          {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {Math.abs(trendPercentage)}%
        </div>
      </div>

      <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500 font-mono">
        {subtext}
      </p>

      {/* Sleek Theme Progress Track Bar */}
      <div className="w-full h-1 bg-slate-100 dark:bg-slate-800/80 mt-4 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 ${
            colorClass === 'views' 
              ? 'w-[75%] bg-indigo-500' 
              : colorClass === 'engagement' 
                ? 'w-[58%] bg-emerald-500' 
                : 'w-[66%] bg-rose-500'
          }`} 
        />
      </div>

      {/* Underline Indicator */}
      <div className={`absolute bottom-0 left-0 right-0 h-1 transition-transform duration-300 ${
        isActive
          ? colorClass === 'views' ? 'bg-indigo-500' : colorClass === 'engagement' ? 'bg-emerald-500' : 'bg-rose-500'
          : 'scale-x-0'
      }`} />
    </motion.div>
  );
}
