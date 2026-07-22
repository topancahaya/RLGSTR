import { ISLAMIC_EVENTS } from '../data/mockData';
import { Calendar, BookOpen, Star, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

export default function IslamicEventsOverlay() {
  const currentYear = '2026';

  return (
    <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900 p-6 shadow-sm" id="islamic-events-planner">
      <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/40 pb-4">
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-2.5 text-emerald-600 dark:text-emerald-400">
          <Star className="h-5 w-5 fill-emerald-500" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Kalender Momentum Hari Besar Islam</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Acuan hari besar Islam {currentYear} untuk menyesuaikan sudut pandang konten (hook) yang paling relevan dengan minat audiens nasional.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {ISLAMIC_EVENTS.map((event) => (
          <motion.div
            key={event.id}
            whileHover={{ scale: 1.01 }}
            className="rounded-xl border border-slate-100 dark:border-slate-800/40 p-4 bg-slate-50/20 dark:bg-slate-800/10 hover:border-emerald-200 dark:hover:border-emerald-900/30 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{event.name}</span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                  <Calendar className="h-2.5 w-2.5" /> {event.hijriDate}
                </span>
              </div>
              
              <div className="text-[10px] text-slate-400 mt-1 font-mono">
                Estimasi Masehi: {event.gregorianDate}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                {event.description}
              </p>
            </div>

            <div className="mt-4 border-t border-dashed border-slate-100 dark:border-slate-800/60 pt-3">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
                <BookOpen className="h-3.5 w-3.5" /> Sudut Pandang Konten (Hook)
              </div>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-1 bg-emerald-50/50 dark:bg-emerald-950/10 rounded-lg p-2.5 border border-emerald-50 dark:border-emerald-950/20">
                "{event.suggestedContentHook}"
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-50 dark:border-indigo-950/20 p-4 text-xs text-indigo-700 dark:text-indigo-400 flex items-start gap-2.5">
        <HelpCircle className="h-4 w-4 shrink-0 mt-0.5" />
        <div>
          <strong>Mengapa momentum ini penting?</strong> Di Indonesia, engagement organik media sosial melonjak hingga <strong>180%</strong> selama bulan Ramadan dan Idul Fitri. Menyusun visual, musik latar, serta konten yang selaras dengan momentum religi ini menjamin rasio pembagian ulang (shareability) tertinggi sepanjang tahun.
        </div>
      </div>
    </div>
  );
}
