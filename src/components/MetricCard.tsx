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

  // Edgy theme color maps
  const colorMaps: Record<string, { bg: string; text: string; border: string; highlight: string }> = {
    views: {
      bg: 'bg-[#00f5ff]/10',
      text: 'text-[#00f5ff]',
      border: 'border-[#00f5ff]/40',
      highlight: '#00f5ff',
    },
    engagement: {
      bg: 'bg-[#d0ff00]/10',
      text: 'text-[#d0ff00]',
      border: 'border-[#d0ff00]/40',
      highlight: '#d0ff00',
    },
    followers: {
      bg: 'bg-[#ff007f]/10',
      text: 'text-[#ff007f]',
      border: 'border-[#ff007f]/40',
      highlight: '#ff007f',
    },
  };

  const theme = colorMaps[colorClass] || colorMaps.views;

  return (
    <motion.div
      id={`metric-card-${id}`}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      onClick={onCardClick}
      className={`relative overflow-hidden rounded-xl border-2 p-5 transition-all duration-300 cursor-pointer shadow-md ${
        isActive
          ? 'border-[#d0ff00] bg-white dark:bg-[#0d0e14] ring-2 ring-[#d0ff00]/20'
          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0e14] hover:border-zinc-400 dark:hover:border-zinc-700'
      }`}
    >
      {/* Top Accent Line */}
      <div 
        className="absolute top-0 inset-x-0 h-1 transition-all"
        style={{ backgroundColor: theme.highlight }}
      />

      <div className="flex items-center justify-between">
        <span className="text-xs font-black text-slate-700 dark:text-zinc-300 uppercase tracking-wider font-mono">
          {title}
        </span>
        <div className={`rounded-lg p-2.5 ${theme.bg} ${theme.text} border border-zinc-700/50`}>
          {icon}
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
          {value}
        </span>
        <div
          className={`inline-flex items-center gap-0.5 rounded px-2 py-0.5 text-[10px] font-black tracking-wider uppercase font-mono ${
            isPositive
              ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/50'
              : 'bg-rose-950/40 text-rose-400 border border-rose-800/50'
          }`}
        >
          {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {Math.abs(trendPercentage)}%
        </div>
      </div>

      <p className="mt-2 text-[10px] text-slate-500 dark:text-zinc-400 font-mono">
        {subtext}
      </p>

      {/* Cyber Brutalist Progress Track Bar */}
      <div className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800/80 mt-4 rounded-full overflow-hidden p-[1px]">
        <div 
          className="h-full rounded-full transition-all duration-500"
          style={{ 
            width: colorClass === 'views' ? '78%' : colorClass === 'engagement' ? '62%' : '70%',
            backgroundColor: theme.highlight 
          }} 
        />
      </div>
    </motion.div>
  );
}
