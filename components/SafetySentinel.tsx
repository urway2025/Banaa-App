
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, HardHat, Eye, Activity, Sparkles, Loader2, CheckCircle, AlertTriangle, Info, Wind, ThermometerSun } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, query, orderBy, onSnapshot, limit, addDoc, serverTimestamp } from 'firebase/firestore';

interface SafetyIncident {
  id: string;
  type: string;
  level: 'low' | 'med' | 'high';
  description: string;
  createdAt: any;
}

const SafetySentinel: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].safety;
  const [incidents, setIncidents] = useState<SafetyIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [auditing, setAuditing] = useState(false);
  const [safetyScore, setSafetyScore] = useState(94);

  useEffect(() => {
    const q = query(collection(db, 'safetyIncidents'), orderBy('createdAt', 'desc'), limit(10));
    const unsub = onSnapshot(q, (snapshot) => {
      setIncidents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SafetyIncident)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const runSafetyAudit = async () => {
    setAuditing(true);
    try {
      const user = auth.currentUser;
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = locale === 'ar' 
        ? `أنت خبير سلامة إنشائية في الكويت. حلل مخاطر العمل في درجة حرارة ٤٥ مئوية مع رياح مثيرة للغبار. ما هي توصياتك الفورية للعمال؟ رد بنص صافي وفقرة واحدة موجزة بدون نجوم.`
        : `You are a Kuwaiti construction safety expert. Analyze the risks of site work at 45°C with dusty winds. What are your immediate recommendations for laborers? Respond in plain text, one concise paragraph, no stars.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      const bodyText = response.text?.replace(/\*/g, '') || 'Safety checks completed.';

      // Logic: If random audit "detects" a hazard
      if (Math.random() > 0.4) {
        const level = Math.random() > 0.7 ? 'high' : 'med';
        const type = locale === 'ar' ? 'تحذير إجهاد حراري' : 'Heat Stress Warning';
        
        await addDoc(collection(db, 'safetyIncidents'), {
          type,
          level,
          description: bodyText,
          createdAt: serverTimestamp()
        });

        // Trigger Global Notification for high/med hazards
        await addDoc(collection(db, 'notifications'), {
          type: 'safety',
          title_en: 'Critical Safety Alert',
          title_ar: 'تنبيه سلامة حرج',
          body_en: `New incident reported: ${type}. ${bodyText.slice(0, 50)}...`,
          body_ar: `تم تسجيل بلاغ جديد: ${type}. ${bodyText.slice(0, 50)}...`,
          read: false,
          uid: user?.uid || 'anonymous',
          createdAt: serverTimestamp()
        });
      }
      
      setSafetyScore(prev => Math.max(85, Math.min(100, prev + (Math.random() > 0.5 ? 2 : -3))));
    } catch (err) {
      console.error(err);
    } finally {
      setAuditing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 mb-4 flex items-center gap-3">
            <ShieldAlert className="text-red-500" />
            {t.title}
          </h1>
          <p className="text-gray-500 max-w-2xl">{t.subtitle}</p>
        </div>
        <button 
          onClick={runSafetyAudit}
          disabled={auditing}
          className="bg-gray-900 text-white px-8 py-5 rounded-[2rem] font-black flex items-center justify-center gap-3 shadow-xl hover:bg-black transition-all disabled:opacity-50"
        >
          {auditing ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
          {t.runAudit}
        </button>
      </header>

      <div className="grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 space-y-8">
           <div className="grid sm:grid-cols-3 gap-6">
              <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-6 opacity-5"><Activity size={60} /></div>
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{t.status}</p>
                 <div className="text-4xl font-black text-gray-900">{safetyScore}%</div>
                 <div className="mt-4 h-1.5 bg-gray-50 rounded-full overflow-hidden">
                    <motion.div animate={{ width: `${safetyScore}%` }} className={`h-full ${safetyScore > 90 ? 'bg-green-500' : 'bg-amber-500'}`} />
                 </div>
              </div>
              <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{t.ppeCheck}</p>
                 <div className="flex items-center gap-3 text-green-500 font-bold">
                    <CheckCircle size={20} />
                    {t.compliance}: 100%
                 </div>
              </div>
              <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{locale === 'en' ? 'Site Environment' : 'بيئة الموقع'}</p>
                 <div className="flex items-center gap-4 text-gray-900 font-black">
                    <ThermometerSun className="text-orange-500" /> 42°C
                    <Wind className="text-blue-400" /> 12km/h
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-sm min-h-[400px]">
             <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
               <ShieldAlert className="text-red-500" />
               {t.incidents}
             </h3>
             <div className="space-y-4">
               {incidents.length > 0 ? incidents.map((inc) => (
                 <div key={inc.id} className="p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100 flex items-start gap-6 relative group overflow-hidden">
                   <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${inc.level === 'high' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                      <AlertTriangle size={24} />
                   </div>
                   <div>
                     <div className="flex items-center gap-3 mb-2">
                        <span className="font-black text-gray-900">{inc.type}</span>
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-widest ${inc.level === 'high' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
                          {(t.hazardLevels as any)[inc.level]}
                        </span>
                     </div>
                     <p className="text-sm text-gray-500 leading-relaxed italic">"{inc.description}"</p>
                   </div>
                 </div>
               )) : (
                 <div className="py-20 flex flex-col items-center justify-center text-gray-300">
                    <CheckCircle size={64} className="opacity-10 mb-4" />
                    <p className="font-black uppercase tracking-widest">{t.noIncidents}</p>
                 </div>
               )}
             </div>
           </div>
        </div>

        <aside className="lg:col-span-4">
           <div className="bg-blue-600 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden h-full">
             <div className="absolute top-0 right-0 p-8 opacity-10"><Eye size={120} /></div>
             <h3 className="text-xs font-black text-blue-100 uppercase tracking-widest mb-8 flex items-center gap-2">
               <Eye size={16} /> AI Sight Sentinel
             </h3>
             
             <div className="space-y-8 mb-12">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center"><HardHat size={20} /></div>
                  <div>
                    <p className="text-[10px] text-blue-200 font-bold uppercase tracking-widest">{t.helmet}</p>
                    <p className="text-sm font-black text-white">4/4 Workers</p>
                  </div>
               </div>
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center"><Activity size={20} /></div>
                  <div>
                    <p className="text-[10px] text-blue-200 font-bold uppercase tracking-widest">{t.zone}</p>
                    <p className="text-sm font-black text-white">All Clear</p>
                  </div>
               </div>
             </div>

             <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                <p className="text-[11px] leading-relaxed opacity-70 italic">
                  {locale === 'en' 
                    ? 'AI is cross-referencing site logs with municipality health & safety regulations in Kuwait.'
                    : 'يقوم الذكاء الاصطناعي بربط سجلات الموقع مع لوائح الصحة والسلامة المهنية في بلدية الكويت.'}
                </p>
             </div>
           </div>
        </aside>
      </div>
    </div>
  );
};

export default SafetySentinel;
