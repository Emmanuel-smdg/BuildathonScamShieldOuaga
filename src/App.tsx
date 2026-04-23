/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  MessageSquare, 
  Image as ImageIcon, 
  Mic, 
  History, 
  X, 
  Send, 
  Loader2, 
  Trash2,
  AlertCircle
} from 'lucide-react';
import { analyzeContent } from './services/geminiService';
import { ScamAnalysis, HistoryItem } from './types';
import { ResultDisplay } from './components/ResultDisplay';
import { cn } from './lib/utils';

export default function App() {
  const [activeTab, setActiveTab] = useState<'texte' | 'image' | 'audio'>('texte');
  const [inputText, setInputText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<ScamAnalysis | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('scam_shield_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveToHistory = (analysis: ScamAnalysis, input: string, imageUrl?: string) => {
    const newItem: HistoryItem = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      input: input || (imageUrl ? "Analyse d'image" : ""),
      analysis,
      imageUrl
    };
    const newHistory = [newItem, ...history].slice(0, 50);
    setHistory(newHistory);
    localStorage.setItem('scam_shield_history', JSON.stringify(newHistory));
  };

  const handleAnalyze = async () => {
    if (!inputText && !imagePreview) return;
    
    setIsAnalyzing(true);
    setError(null);
    setCurrentAnalysis(null);

    try {
      const result = await analyzeContent(
        inputText,
        activeTab,
        imagePreview || undefined
      );
      setCurrentAnalysis(result);
      saveToHistory(result, inputText, imagePreview || undefined);
    } catch (err: any) {
      setError("Impossible d'analyser le contenu. Veuillez réessayer.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearInputs = () => {
    setInputText('');
    setImagePreview(null);
    setCurrentAnalysis(null);
    setError(null);
  };

  const deleteHistoryItem = (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    setHistory(newHistory);
    localStorage.setItem('scam_shield_history', JSON.stringify(newHistory));
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar: Detection History */}
      <aside className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="h-9 w-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
            <Shield className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-xl tracking-tighter text-slate-800 leading-none">ScamShield</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Ouagadougou</span>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2 mb-2">Analyses Récentes</h3>
          {history.length === 0 ? (
            <div className="p-8 text-center opacity-30 select-none">
              <History className="w-8 h-8 mx-auto mb-2" />
              <p className="text-[10px] font-bold uppercase tracking-widest">Aucun historique</p>
            </div>
          ) : (
            history.map((item) => (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => {
                  setCurrentAnalysis(item.analysis);
                  setInputText(item.input);
                  setImagePreview(item.imageUrl || null);
                }}
                className={cn(
                  "group p-4 rounded-2xl border transition-all cursor-pointer relative",
                  item.analysis.niveau === 'arnaque' ? "bg-red-50 border-red-100 hover:border-red-300" :
                  item.analysis.niveau === 'suspect' ? "bg-amber-50 border-amber-100 hover:border-amber-300" :
                  "bg-emerald-50 border-emerald-100 hover:border-emerald-300"
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={cn(
                    "text-[10px] font-black uppercase tracking-wider",
                    item.analysis.niveau === 'arnaque' ? "text-red-600" :
                    item.analysis.niveau === 'suspect' ? "text-amber-600" :
                    "text-emerald-600"
                  )}>
                    {item.analysis.niveau}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">
                    {new Date(item.timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                <p className="text-sm text-slate-700 font-medium line-clamp-2 leading-snug pr-4 italic">
                  "{item.input || 'Analyse Multimedia'}"
                </p>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteHistoryItem(item.id);
                  }}
                  className="absolute top-2 right-2 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </motion.div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <button 
            onClick={clearInputs}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-widest hover:border-blue-300 hover:text-blue-600 transition-all shadow-sm"
          >
            <Send className="w-4 h-4 rotate-45" />
            Nouvelle analyse
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto no-scrollbar">
        <div className="max-w-6xl w-full mx-auto p-12">
          <header className="mb-12">
            <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Bonjour.</h1>
            <p className="text-slate-500 font-medium">Collez un message ou décrivez une situation pour vérifier son authenticité en temps réel.</p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Input Section */}
            <div className="md:col-span-7 flex flex-col space-y-6">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 flex flex-col flex-1 min-h-[500px]">
                <div className="flex gap-8 border-b border-slate-100 mb-8">
                  {[
                    { id: 'texte', label: 'Texte', icon: <MessageSquare className="w-4 h-4" /> },
                    { id: 'image', label: 'Multimedia', icon: <ImageIcon className="w-4 h-4" /> },
                    { id: 'audio', label: 'Appel / Vocal', icon: <Mic className="w-4 h-4" /> }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={cn(
                        "pb-4 border-b-2 font-bold text-xs uppercase tracking-widest transition-all inline-flex items-center gap-2",
                        activeTab === tab.id 
                          ? "border-blue-600 text-blue-600" 
                          : "border-transparent text-slate-400 hover:text-slate-600"
                      )}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex-1 flex flex-col space-y-6">
                  {activeTab === 'image' && (
                    <div className="space-y-4">
                      {!imagePreview ? (
                        <div 
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full aspect-video rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-all group"
                        >
                          <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                            <ImageIcon className="w-6 h-6 text-slate-400" />
                          </div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Importer une capture</p>
                          <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                        </div>
                      ) : (
                        <div className="relative rounded-2xl overflow-hidden shadow-md group border border-slate-200">
                          <img src={imagePreview} className="w-full h-auto max-h-[300px] object-contain bg-slate-100" />
                          <button onClick={() => setImagePreview(null)} className="absolute top-4 right-4 p-2 bg-slate-900/80 text-white rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <textarea 
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    className="flex-1 w-full p-6 bg-slate-50 rounded-2xl border border-slate-100 focus:ring-4 focus:ring-blue-100 focus:border-blue-400 outline-none text-slate-700 resize-none font-medium text-lg leading-relaxed placeholder:text-slate-300"
                    placeholder={
                      activeTab === 'texte' ? "Copiez-collez ici le message suspect..." :
                      activeTab === 'image' ? "Description facultative de l'image..." :
                      "Décrivez précisément ce que vous entendez (intonation, mots-clés, voix synthétique)..."
                    }
                  />
                </div>

                <div className="mt-8 flex justify-between items-center bg-slate-50 -mx-8 -mb-8 p-6 border-t border-slate-100">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest max-w-[200px]">
                    L'IA analysera le ton, l'urgence, les liens et les indices forensiques.
                  </p>
                  <button 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || (!inputText && !imagePreview)}
                    className={cn(
                    "bg-blue-600 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 hover:bg-blue-700 hover:-translate-y-1 transition-all flex items-center gap-3",
                    isAnalyzing ? "opacity-50 cursor-not-allowed scale-95" : ""
                  )}>
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyse...
                      </>
                    ) : (
                      <>
                        Vérifier maintenant
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Result Section */}
            <div className="md:col-span-5 flex flex-col space-y-8 h-full">
              {currentAnalysis ? (
                <ResultDisplay analysis={currentAnalysis} />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-[32px] p-12 text-center">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                    <Shield className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-slate-800 font-bold text-lg mb-2">Verdict instantané</h3>
                  <p className="text-slate-400 text-sm max-w-[200px]">Lancez l'IA pour obtenir un score de risque et des conseils de protection.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {error && (
        <div className="fixed bottom-8 right-8 z-50 bg-red-600 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold animate-in slide-in-from-right">
          <AlertCircle className="w-5 h-5" />
          {error}
          <button onClick={() => setError(null)} className="ml-4 hover:opacity-70"><X className="w-4 h-4" /></button>
        </div>
      )}
    </div>
  );
}
