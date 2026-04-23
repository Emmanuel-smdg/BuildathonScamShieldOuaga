import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface RiskGaugeProps {
  score: number;
  niveau: 'sûr' | 'suspect' | 'arnaque';
  className?: string;
}

export function RiskGauge({ score, niveau, className }: RiskGaugeProps) {
  const getColor = () => {
    if (niveau === 'sûr') return 'stroke-emerald-500';
    if (niveau === 'suspect') return 'stroke-amber-500';
    return 'stroke-red-600';
  };

  const getBgColor = () => {
    if (niveau === 'sûr') return 'text-emerald-600 bg-emerald-50';
    if (niveau === 'suspect') return 'text-amber-600 bg-amber-50';
    return 'text-red-600 bg-red-50 font-bold';
  };

  // SVG Half Circle Math
  const radius = 80;
  const circumference = Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative w-48 h-24 overflow-hidden">
        <svg className="w-48 h-48 -rotate-180" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            className="text-slate-100"
            strokeDasharray={circumference}
            strokeDashoffset={0}
            strokeLinecap="round"
          />
          <motion.circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            strokeWidth="12"
            className={getColor()}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <span className={cn("text-4xl font-black", niveau === 'arnaque' ? 'text-red-600' : 'text-slate-800')}>{score}%</span>
        </div>
      </div>
      <div className={cn("mt-2 px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest", getBgColor())}>
        {niveau === 'arnaque' ? 'Risque Élevé' : niveau}
      </div>
    </div>
  );
}
