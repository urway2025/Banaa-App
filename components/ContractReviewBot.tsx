
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileSearch, Sparkles, AlertTriangle, CheckCircle, Info, Send, ShieldCheck } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Locale, dictionaries } from '../lib/i18n/dictionaries';

const ContractReviewBot: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].legal;
  const [contractText, setContractText] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<{ risk: string, summary: string, flags: string[], suggestions: string[] } | null>(null);

  const analyzeContract = async () => {
    if (!contractText.trim()) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = locale === 'ar' 
        ? `أنت محامٍ كويتي خبير متخصص في عقود المقاولات. قم بمراجعة العقد التالي وتحديد:
           1. مستوى المخاطرة العام (عالية، متوسطة، منخفضة).
           2. ملخص للبنود الأساسية.
           3. قائمة بالثغرات أو المخاطر (مثل غياب غرامات التأخير، عدم وضوح الدفعات).
           4. بنود مقترحة لحماية المالك.
           
           العقد: ${contractText}
           
           أريد الرد بصيغة JSON حصراً بهذا الشكل:
           { "risk": "مستوى المخاطرة", "summary": "ملخص", "flags": ["خطر 1", "خطر 2"], "suggestions": ["اقتراح 1"] }`
        : `You are an expert Kuwaiti legal advisor specializing in construction contracts. Review the following text and identify:
           1. Overall Risk Level (High, Medium, Low).
           2. Summary of key points.
           3. List of legal flags or missing clauses (e.g., Delay Penalties, Payment Schedules).
           4. Suggested clauses to protect the owner.
           
           Contract: ${contractText}
           
           Respond ONLY in JSON format like this:
           { "risk": "level", "summary": "summary text", "flags": ["flag 1"], "suggestions": ["suggestion 1"] }`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text || '{}');
      setAnalysis(result);
    } catch (err) {
      console.error('Legal AI Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12 text-center">
        <div className="w-16 h-16 bg-[#1E77FF] text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
          <FileSearch size={32} />
        </div>
        <h1 className="text-4xl font-black text-gray-900 mb-4">{t.title}</h1>
        <p className="text-gray-500 max-w-2xl mx-auto">{t.subtitle}</p>
      </header>

      <div className="grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-blue-900/5 border border-gray-100">
            <textarea
              value={contractText}
              onChange={(e) => setContractText(e.target.value)}
              placeholder={t.placeholder}
              className="w-full h-80 p-6 bg-gray-50 border-none rounded-3xl resize-none focus:ring-4 focus:ring-blue-500/10 text-gray-700 font-medium leading-relaxed"
            />
            <button
              onClick={analyzeContract}
              disabled={loading || !contractText}
              className="w-full mt-6 bg-blue-600 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-blue-700 transition-all disabled:opacity-50"
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Sparkles size={20} />}
              {t.analyzeBtn}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!analysis && !loading ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full border-4 border-dashed border-gray-100 rounded-[3.5rem] flex flex-col items-center justify-center p-12 text-center text-gray-300">
                <ShieldCheck size={80} className="mb-6 opacity-10" />
                <p className="font-bold text-xl uppercase tracking-widest">Awaiting Analysis</p>
              </motion.div>
            ) : loading ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="h-20 bg-gray-50 rounded-3xl animate-pulse" />
                <div className="h-40 bg-gray-50 rounded-3xl animate-pulse" />
                <div className="h-40 bg-gray-50 rounded-3xl animate-pulse" />
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                
                {/* Risk Banner */}
                <div className={`p-8 rounded-[2.5rem] flex items-center justify-between text-white shadow-xl ${analysis?.risk.toLowerCase().includes('high') ? 'bg-red-500 shadow-red-100' : 'bg-green-500 shadow-green-100'}`}>
                  <div>
                    <p className="text-white/70 text-xs font-bold uppercase tracking-wider mb-1">Status</p>
                    <h2 className="text-2xl font-black">{analysis?.risk}</h2>
                  </div>
                  <AlertTriangle size={40} className="opacity-30" />
                </div>

                {/* Summary Card */}
                <div className="bg-white p-10 rounded-[2.5rem] shadow-xl shadow-blue-900/5 border border-gray-100">
                   <h3 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-6 flex items-center gap-2">
                     <Info size={16} /> {t.sections.summary}
                   </h3>
                   <p className="text-gray-600 leading-relaxed font-medium">{analysis?.summary}</p>
                </div>

                {/* Grid for Flags & Suggestions */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-blue-900/5 border border-gray-100">
                    <h3 className="text-sm font-bold text-red-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                      <AlertTriangle size={16} /> {t.sections.risks}
                    </h3>
                    <ul className="space-y-3">
                      {analysis?.flags.map((f, i) => (
                        <li key={i} className="flex gap-3 text-sm font-medium text-gray-500">
                          <span className="w-1.5 h-1.5 bg-red-400 rounded-full mt-1.5 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-blue-900/5 border border-gray-100">
                    <h3 className="text-sm font-bold text-green-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                      <CheckCircle size={16} /> {t.sections.suggestions}
                    </h3>
                    <ul className="space-y-3">
                      {analysis?.suggestions.map((s, i) => (
                        <li key={i} className="flex gap-3 text-sm font-medium text-gray-500">
                          <span className="w-1.5 h-1.5 bg-green-400 rounded-full mt-1.5 shrink-0" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ContractReviewBot;
