import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, ShieldAlert, ShieldX, Info, Lightbulb, Fingerprint } from 'lucide-react';
import { ScamAnalysis } from '../types';
import { RiskGauge } from './RiskGauge';
import ReactMarkdown from 'react-markdown';

interface ResultDisplayProps {
  analysis: ScamAnalysis;
}

export function ResultDisplay({ analysis }: ResultDisplayProps) {
  const icons = {
    'sûr': <ShieldCheck className="w-12 h-12 text-emerald-500" />,
    'suspect': <ShieldAlert className="w-12 h-12 text-amber-500" />,
    'arnaque': <ShieldX className="w-12 h-12 text-red-600" />
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex flex-col items-center">
        <h2 className="font-bold text-slate-800 mb-8 self-start">Verdict de l'Analyse</h2>
        <RiskGauge score={analysis.score_risque} niveau={analysis.niveau} />
        
        <div className="mt-8 text-center space-y-2">
          <h3 className="text-xl font-bold text-slate-900">{analysis.verdict}</h3>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Type : {analysis.type_arnaque.replace(/_/g, ' ')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Signaux d'alerte */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6 text-slate-800">
            <Info className="w-5 h-5 text-red-500" />
            <h4 className="font-bold uppercase tracking-wider text-xs">Points de vigilance</h4>
          </div>
          <div className="space-y-5">
            {analysis.signaux.map((signal, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <span className="text-red-600 text-[10px] font-bold">!</span>
                </div>
                <div>
                  <p className="text-sm text-slate-700 leading-relaxed">{signal}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Analyse IA / Deepfake */}
        <div className="bg-slate-900 p-6 rounded-2xl text-white shadow-xl">
          <div className="flex items-center gap-2 mb-6 text-blue-400">
            <Fingerprint className="w-5 h-5" />
            <h4 className="font-bold uppercase tracking-wider text-xs">Analyse Forensique</h4>
          </div>
          <div className="space-y-5">
            <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
              <span className="text-xs text-white/60">Probabilité d'origine IA</span>
              <span className="text-xl font-mono font-bold text-blue-400">{analysis.analyse_ia.probablite_ia}%</span>
            </div>
            <div className="space-y-3">
              <p className="text-[10px] uppercase font-bold text-white/30 tracking-widest">Indices techniques</p>
              <div className="flex flex-wrap gap-2">
                {analysis.analyse_ia.indices_visuels.map((idx, i) => (
                  <span key={i} className="px-2 py-1 bg-white/5 border border-white/10 rounded-md text-[10px] text-blue-100/70">
                    {idx}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-xs text-white/70 italic leading-relaxed bg-white/5 p-3 rounded-lg border-l-2 border-blue-500">
              {analysis.analyse_ia.commentaire}
            </p>
          </div>
        </div>
      </div>

      {/* Conseils */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 flex gap-6">
        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-blue-600 shrink-0 shadow-sm">
          <Lightbulb className="w-6 h-6" />
        </div>
        <div>
          <h5 className="text-sm font-bold text-blue-900 mb-2 underline decoration-blue-200 underline-offset-4">Le saviez-vous ?</h5>
          <div className="space-y-3">
            {analysis.conseils.map((conseil, i) => (
              <p key={i} className="text-xs text-blue-700 leading-relaxed font-medium">
                • {conseil}
              </p>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
