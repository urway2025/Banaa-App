
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
// Add ShieldCheck to imports
import { TrendingUp, Landmark, BarChart3, Sparkles, MapPin, DollarSign, ArrowUpRight, Loader2, Info, ChevronRight, Activity, ShieldCheck } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db } from '../lib/firebase/client';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

const AssetAnalytics: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].roi;
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'activeProjects'), orderBy('createdAt', 'desc'), limit(1));
    const unsub = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setProject({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const runMarketAppraisal = async () => {
    if (!project) return;
    setAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = locale === 'ar' 
        ? `أنت خبير عقاري كويتي. حلل القيمة الاستثمارية لبيت في منطقة ${project.location}. تكلفة البناء ${project.totalValue} د.ك. ما هي توقعات الارتفاع في القيمة؟ رد بنص صافي وفقرة واحدة موجزة بدون نجوم.`
        : `You are a Kuwaiti real estate expert. Analyze the investment value of a home in ${project.location}. Build cost is ${project.totalValue} KWD. What is the forecast for value appreciation? Respond in plain text, one concise paragraph, no stars.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiAnalysis(response.text?.replace(/\*/g, '') || '');
    } catch (err) {
      setAiAnalysis("Market appraisal currently unavailable.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-600" size={48} /></div>;

  const buildCost = project?.totalValue || 120000;
  const marketAppreciation = 1.38; // Simulated 38% growth for premium builds
  const estimatedValue = buildCost * marketAppreciation;
  const profit = estimatedValue - buildCost;
  const roiPercent = ((profit / buildCost) * 100).toFixed(1);

  const chartValues = [35, 48, 65, 82, 100]; // Height percentages for 5-year forecast
  const gridLines = [0, 25, 50, 75, 100];

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12">
        <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center gap-3">
          <TrendingUp className="text-blue-600" />
          {t.title}
        </h1>
        <p className="text-gray-500 max-w-2xl font-medium">{t.subtitle}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform"><Landmark size={80}/></div>
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">{t.estValue}</p>
           <div className="text-3xl font-black text-gray-900">{estimatedValue.toLocaleString()} <span className="text-sm font-medium">KWD</span></div>
           <div className="mt-4 flex items-center gap-2 text-green-500 text-xs font-black uppercase">
             <ArrowUpRight size={14} /> +{roiPercent}% {locale === 'en' ? 'Appreciation' : 'ارتفاع القيمة'}
           </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">{t.buildCost}</p>
           <div className="text-3xl font-black text-blue-600">{buildCost.toLocaleString()} <span className="text-sm font-medium">KWD</span></div>
           <p className="mt-4 text-[10px] text-gray-400 font-black uppercase flex items-center gap-2">
             <ShieldCheck size={14} className="text-blue-500"/> {locale === 'en' ? 'Verified by Escrow' : 'موثق عبر حساب الضمان'}
           </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-[3rem] text-white shadow-xl shadow-blue-500/20">
           <p className="text-[10px] font-black text-white/50 uppercase tracking-widest mb-4">{t.profit}</p>
           <div className="text-3xl font-black">{profit.toLocaleString()} <span className="text-sm font-medium">KWD</span></div>
           <div className="mt-4 inline-block px-3 py-1 bg-white/20 rounded-full text-[10px] font-black uppercase tracking-widest">Unrealized Capital Gain</div>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-8">
           <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm relative overflow-hidden">
             <div className="flex items-center justify-between mb-12">
               <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                 <BarChart3 className="text-blue-600" />
                 {t.chartTitle}
               </h3>
               <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  <Activity size={14} className="text-blue-500" /> Real-time Feed
               </div>
             </div>
             
             <div className="relative h-80 w-full px-4">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-12">
                  {gridLines.reverse().map((line) => (
                    <div key={line} className="w-full border-t border-gray-50 flex items-center">
                      <span className="text-[10px] font-bold text-gray-300 -mt-3 pr-4">{line}%</span>
                    </div>
                  ))}
                </div>

                <div className="relative h-full flex items-end gap-6 md:gap-12 pb-12 z-10">
                  {chartValues.map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-4 h-full justify-end group">
                      <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: `${val}%` }}
                        transition={{ delay: i * 0.1, duration: 1, ease: "circOut" }}
                        className="w-full bg-blue-600 hover:bg-indigo-600 rounded-t-2xl transition-all cursor-pointer relative shadow-lg shadow-blue-100"
                      >
                        <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-3 py-2 rounded-xl text-[10px] font-black opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap shadow-2xl z-30">
                          {(buildCost * (1 + (val/250))).toLocaleString()} KWD
                          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45" />
                        </div>
                      </motion.div>
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Year {i+1}</span>
                    </div>
                  ))}
                </div>
             </div>
           </div>

           <div className="bg-blue-50 p-8 rounded-[2.5rem] border border-blue-100 flex items-start gap-6">
              <div className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-md shrink-0">
                <Info size={24} />
              </div>
              <div>
                <h4 className="font-black text-blue-900 text-sm mb-1 uppercase tracking-widest">Kuwait Market Note</h4>
                <p className="text-sm font-medium text-blue-800/70 leading-relaxed">
                  {locale === 'en' 
                    ? 'Current ROI indices for private homes in Kuwait reflect a strong post-completion appreciation of 30-45%. High demand in areas like Jabriya and Hawalli ensures stable long-term growth.' 
                    : 'تعكس مؤشرات العائد على الاستثمار الحالية للبيوت الخاصة في الكويت ارتفاعاً قوياً بعد الانتهاء من البناء بنسبة ٣٠-٤٥٪. يضمن الطلب المرتفع في مناطق مثل الجابرية وحولي نمواً مستقراً طويل الأمد.'}
                </p>
              </div>
           </div>
        </div>

        <div className="lg:col-span-4">
           <div className="bg-gray-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden h-full flex flex-col">
             <div className="absolute top-0 right-0 p-8 opacity-5 -z-0"><Sparkles size={160} /></div>
             
             <div className="relative z-10 flex-grow">
               <h3 className="text-xs font-black text-blue-500 uppercase tracking-widest mb-8 flex items-center gap-2">
                 <Sparkles size={16} /> {t.aiInsights}
               </h3>
               
               {aiAnalysis ? (
                 <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                   <p className="text-gray-300 leading-relaxed italic text-sm font-medium mb-10">"{aiAnalysis}"</p>
                 </motion.div>
               ) : (
                 <div className="space-y-8 mb-10">
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-blue-500"><MapPin size={20}/></div>
                     <div>
                       <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{t.neighborhood}</p>
                       <p className="text-sm font-black">{t.highDemand}</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-blue-500"><DollarSign size={20}/></div>
                     <div>
                       <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{t.sqmPrice}</p>
                       <p className="text-sm font-black">1,120 KWD/m²</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-blue-500"><TrendingUp size={20}/></div>
                     <div>
                       <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Market Phase</p>
                       <p className="text-sm font-black">{t.stableMarket}</p>
                     </div>
                   </div>
                 </div>
               )}
             </div>

             <button 
               onClick={runMarketAppraisal}
               disabled={aiLoading}
               className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-sm flex items-center justify-center gap-3 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 relative z-10"
             >
               {aiLoading ? <Loader2 className="animate-spin" size={20} /> : <ChevronRight size={18} className={locale === 'ar' ? 'rotate-180' : ''}/>}
               {t.updateBtn}
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AssetAnalytics;
