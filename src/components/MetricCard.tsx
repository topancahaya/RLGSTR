import { ReactNode } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  id: string;
  title: string;
  value: string | number;
  subtext: string;
  trendPercentage: number;
  icon: ReactNode;
  colorClass: string;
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

  // Soft gradient theme maps
  const colorMaps: Record<string, { bg: string; text: string; border: string; gradient: string }> = {
    views: {
      bg: 'bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50',
      text: 'text-sky-600',
      border: 'border-sky-100',
      gradient: 'from-sky-500 via-blue-500 to-indigo-500',
    },
    engagement: {
      bg: 'bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50',
      text: 'text-violet-600',
      border: 'border-violet-100',
      gradient: 'from-violet-500 via-purple-500 to-fuchsia-500',
    },
    followers: {
      bg: 'bg-gradient-to-br from-rose-50 via-pink-50 to-amber-50',
      text: 'text-rose-600',
      border: 'border-rose-100',
      gradient: 'from-rose-500 via-pink-500 to-amber-500',
    },
  };

  const theme = colorMaps[colorClass] || colorMaps.views;

  return (
    <motion.div
      id={`metric-card-${id}`}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      onClick={onCardClick}
      className={`relative overflow-hidden rounded-2xl p-5 transition-all duration-200 cursor-pointer ${
        isActive
          ? 'bg-indigo-50/50 shadow-xs ring-2 ring-indigo-600/30'
          : 'bg-white shadow-2xs hover:shadow-xs hover:bg-slate-50/50'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-sans">
          {title}
        </span>
        <div className={`rounded-xl p-2 ${theme.bg} ${theme.text}`}>
          {icon}
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
          {value}
        </span>
        <div
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
            isPositive
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {Math.abs(trendPercentage)}%
        </div>
      </div>

      <p className="mt-1.5 text-[11px] text-slate-400 font-medium">
        {subtext}
      </p>

      {/* Soft Gradient Progress Track Bar */}
      <div className="w-full h-1.5 bg-slate-100 mt-4 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${theme.gradient}`}
          style={{ 
            width: colorClass === 'views' ? '78%' : colorClass === 'engagement' ? '62%' : '70%',
          }} 
        />
      </div>
    </motion.div>
  );
}
