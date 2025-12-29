import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Sun, Wind, Zap, ThermometerSun, CheckCircle2, RotateCcw, Loader2, Info, Sparkles } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, query, where, orderBy, limit, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

interface GreenAudit {
  id: string;
  wallType: string;
  windowType: string;
  acType: string;
  roofInsulation: string;
  score: number;
  aiRecommendations: string;
}

const SustainabilityManager: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].sustainability;
  const [config, setConfig] = useState({
    wallType: 'concrete',
    windowType: 'single',
    acType: 'split',
    roofInsulation: 'bitumen'
  });
  const [latestAudit, setLatestAudit] = useState<GreenAudit | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [roofArea, setRoofArea] = useState(120); // Default sqm

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      const userId = user?.uid || 'anonymous';
      const q = query(
        collection(db, 'greenAudits'), 
        where('uid', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(1)
      );
      
      const unsub = onSnapshot(q, (snapshot) => {
        if (!snapshot.empty) {
          setLatestAudit({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as GreenAudit);
        }
        setLoading(false);
      });
      return () => unsub();
    });
    return () => unsubAuth();
  }, []);

  const runEnergyAudit = async () => {
    setAnalyzing(true);
    const user = auth.currentUser;
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `Act as a sustainable building expert for the Kuwait climate (extremely hot, arid).
      Analyze this building envelope:
      - Walls: ${config.wallType}
      - Windows: ${config.windowType}
      - AC: ${config.acType}
      - Roof: ${config.roofInsulation}
      
      Calculate a "Green Score" from 0 to 100 based on energy efficiency.
      Provide 3 specific technical recommendations to improve the score.
      Respond ONLY in JSON format: { "score": number, "recommendations": "string" }`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text || '{}');
      
      await addDoc(collection(db, 'greenAudits'), {
        ...config,
        score: result.score || 50,
        aiRecommendations: result.recommendations || 'Consider upgrading insulation.',
        uid: user?.uid || 'anonymous',
        createdAt: serverTimestamp()
      });

    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  // Solar Calc Logic (Simplified for Demo)
  const solarPotential = Math.round(roofArea * 0.18 * 5.5 * 365); // Area * Efficiency * Peak Sun Hours * Days = kWh/year
  const savingsKwd = Math.round(solarPotential * 0.002); // Highly subsidized rate in KW, but purely illustrative ROI usually based on unsubsidized

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12">
        <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center gap-3">
          <Leaf className="text-green-600" />
          {t.title}
        </h1>
        <p className="text-gray-500 max-w-2xl font-medium">{t.subtitle}</p>
      </header>

      <div className="grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-8">
          
          {/* Main Configurator */}
          <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-sm">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
               <div className="space-y-3">
                 <label className="text-xs font-black text-gray-400 uppercase tracking-widest">{t.specs.walls}</label>
                 <select 
                   value={config.wallType}
                   onChange={(e) => setConfig({...config, wallType: e.target.value})}
                   className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-green-500"
                 >
                   <option value="concrete">{t.options.concrete}</option>
                   <option value="aac">{t.options.aac}</option>
                   <option value="sandwich">{t.options.sandwich}</option>
                 </select>
               </div>
               <div className="space-y-3">
                 <label className="text-xs font-black text-gray-400 uppercase tracking-widest">{t.specs.windows}</label>
                 <select 
                   value={config.windowType}
                   onChange={(e) => setConfig({...config, windowType: e.target.value})}
                   className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-green-500"
                 >
                   <option value="single">{t.options.single}</option>
                   <option value="double">{t.options.double}</option>
                   <option value="triple">{t.options.triple}</option>
                 </select>
               </div>
               <div className="space-y-3">
                 <label className="text-xs font-black text-gray-400 uppercase tracking-widest">{t.specs.ac}</label>
                 <select 
                   value={config.acType}
                   onChange={(e) => setConfig({...config, acType: e.target.value})}
                   className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-green-500"
                 >
                   <option value="split">{t.options.split}</option>
                   <option value="central">{t.options.central}</option>
                   <option value="vrf">{t.options.vrf}</option>
                 </select>
               </div>
               <div className="space-y-3">
                 <label className="text-xs font-black text-gray-400 uppercase tracking-widest">{t.specs.roof}</label>
                 <select 
                   value={config.roofInsulation}
                   onChange={(e) => setConfig({...config, roofInsulation: e.target.value})}
                   className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-green-500"
                 >
                   <option value="bitumen">{t.options.bitumen}</option>
                   <option value="foam">{t.options.foam}</option>
                   <option value="combo">{t.options.combo}</option>
                 </select>
               </div>
             </div>

             <button 
               onClick={runEnergyAudit}
               disabled={analyzing}
               className="w-full bg-green-600 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-green-200 hover:bg-green-700 transition-all active:scale-95 disabled:opacity-70"
             >
               {analyzing ? <Loader2 className="animate-spin" /> : <Zap size={20} />}
               {analyzing ? t.analyzing : t.energyAudit}
             </button>
          </div>

          {/* AI Results */}
          <AnimatePresence mode="wait">
            {latestAudit && !analyzing && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-10 opacity-10"><Leaf size={180} /></div>
                <div className="relative z-10">
                   <div className="flex flex-col md:flex-row gap-8 items-center mb-8">
                      <div className="relative w-40 h-40 flex items-center justify-center shrink-0">
                         <svg className="w-full h-full transform -rotate-90">
                           <circle cx="80" cy="80" r="70" stroke="rgba(255,255,255,0.1)" strokeWidth="12" fill="none" />
                           <motion.circle 
                             cx="80" cy="80" r="70" stroke="#4ade80" strokeWidth="12" fill="none" strokeDasharray={440}
                             initial={{ strokeDashoffset: 440 }}
                             animate={{ strokeDashoffset: 440 - (440 * latestAudit.score / 100) }}
                             transition={{ duration: 1.5, ease: "circOut" }}
                             strokeLinecap="round"
                           />
                         </svg>
                         <div className="absolute inset-0 flex flex-col items-center justify-center">
                           <span className="text-4xl font-black">{latestAudit.score}</span>
                           <span className="text-[10px] font-bold uppercase tracking-widest text-green-400">Score</span>
                         </div>
                      </div>
                      <div>
                        <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                          <Sparkles className="text-green-400" /> {t.recommendations}
                        </h3>
                        <p className="text-gray-300 leading-relaxed font-medium text-sm border-l-4 border-green-500 pl-4">
                          {latestAudit.aiRecommendations}
                        </p>
                      </div>
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="lg:col-span-4 space-y-8">
           {/* Solar Simulator */}
           <div className="bg-yellow-50 p-8 rounded-[2.5rem] border border-yellow-100 shadow-sm">
              <h3 className="font-black text-yellow-800 flex items-center gap-2 mb-6">
                <Sun size={20} className="text-yellow-600" /> {t.solarTitle}
              </h3>
              
              <div className="space-y-6">
                <div>
                  <label className="flex justify-between text-xs font-bold text-yellow-700 uppercase tracking-widest mb-2">
                    <span>{t.roofArea}</span>
                    <span>{roofArea} m²</span>
                  </label>
                  <input 
                    type="range" min="50" max="500" step="10"
                    value={roofArea}
                    onChange={(e) => setRoofArea(parseInt(e.target.value))}
                    className="w-full h-2 bg-yellow-200 rounded-lg appearance-none cursor-pointer accent-yellow-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="bg-white p-4 rounded-2xl shadow-sm">
                      <p className="text-[10px] font-black text-gray-400 uppercase">{t.potentialGen}</p>
                      <p className="text-lg font-black text-gray-900">{solarPotential.toLocaleString()} <span className="text-xs">kWh</span></p>
                   </div>
                   <div className="bg-white p-4 rounded-2xl shadow-sm">
                      <p className="text-[10px] font-black text-gray-400 uppercase">{t.co2Reduced}</p>
                      <p className="text-lg font-black text-green-600">{(solarPotential * 0.4).toFixed(0)} <span className="text-xs">kg</span></p>
                   </div>
                </div>
              </div>
           </div>

           <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-start gap-4">
              <Info className="text-blue-500 shrink-0 mt-1" />
              <p className="text-xs font-medium text-gray-500 leading-relaxed">
                {locale === 'en' 
                  ? 'Kuwait Ministry of Electricity & Water provides specific incentives for energy-efficient builds. Achieving a score of 85+ may qualify for expedited utility connections.' 
                  : 'تقدم وزارة الكهرباء والماء حوافز خاصة للمباني الموفرة للطاقة. الحصول على درجة ٨٥+ قد يؤهلك لتسريع توصيل التيار الكهربائي.'}
              </p>
           </div>
        </aside>
      </div>
    </div>
  );
};

export default SustainabilityManager;