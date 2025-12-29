
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HeartPulse, 
  ShieldCheck, 
  Settings, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  PhoneCall, 
  Calendar,
  Sparkles,
  ChevronRight,
  Plus,
  Loader2
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db, auth } from '../lib/firebase/client';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, onSnapshot, where } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

interface MaintenanceRecord {
  id: string;
  type: string;
  status: 'pending' | 'dispatched' | 'completed';
  createdAt: any;
}

interface Warranty {
  id: string;
  key: string;
  total: number;
  left: number;
  status: string;
}

const MaintenanceHub: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].maintenance;
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [warranties, setWarranties] = useState<Warranty[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      const userId = user?.uid || 'anonymous';
      
      // Listen to Warranties
      const qWarranties = query(collection(db, 'projectWarranties'), where('uid', '==', userId));
      const unsubW = onSnapshot(qWarranties, (snap) => {
        setWarranties(snap.docs.map(d => ({ id: d.id, ...d.data() } as Warranty)));
      });

      // Listen to Maintenance Requests
      const qReqs = query(collection(db, 'maintenanceRequests'), where('uid', '==', userId));
      const unsubR = onSnapshot(qReqs, (snap) => {
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() } as MaintenanceRecord));
        data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setRecords(data);
        setLoading(false);
      });

      return () => {
        unsubW();
        unsubR();
      };
    });
    
    getAiAdvice();
  }, [locale]);

  const getAiAdvice = async () => {
    setAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = locale === 'ar' 
        ? "أنت خبير صيانة منازل في الكويت. حلل احتياجات بيت عمره ٥ سنوات في الصيف الكويتي القاسي. ما هي الصيانة الوقائية المطلوبة الآن؟ قدم ٣ نقاط مختصرة بدون رموز تنسيق."
        : "You are a Kuwaiti home maintenance expert. Analyze the needs of a 5-year-old home in the harsh Kuwaiti summer. What preventative maintenance is needed now? Provide 3 short points, plain text.";
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiSuggestion(response.text?.replace(/\*/g, '') || '');
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleRequest = async (type: string) => {
    const user = auth.currentUser;
    try {
      await addDoc(collection(db, 'maintenanceRequests'), {
        type,
        status: 'pending',
        uid: user?.uid || 'anonymous',
        createdAt: serverTimestamp(),
        locale
      });
      setShowRequestModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = (key: string) => {
    if (key === 'structural') return <ShieldCheck />;
    if (key === 'mep') return <Settings />;
    return <HeartPulse />;
  };

  const getColor = (key: string) => {
    if (key === 'structural') return 'bg-blue-600';
    if (key === 'mep') return 'bg-green-600';
    return 'bg-cyan-600';
  };

  return (
    <div className="max-w-7xl mx-auto py-8 md:py-12 px-4 md:px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-2 flex items-center gap-3">
            <HeartPulse className="text-red-500 shrink-0" />
            <span className="truncate">{t.title}</span>
          </h1>
          <p className="text-gray-500 text-sm md:text-base font-medium">{t.subtitle}</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <a 
            href="tel:999"
            className="bg-red-50 text-red-600 px-6 py-4 rounded-2xl font-black flex items-center justify-center gap-3 border border-red-100 hover:bg-red-600 hover:text-white transition-all active:scale-95 shadow-sm"
          >
            <PhoneCall size={20} />
            {t.emergencyCta}
          </a>
          <button 
            onClick={() => setShowRequestModal(true)}
            className="bg-blue-600 text-white px-6 py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95"
          >
            <Plus size={20} />
            {t.requestBtn}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">
        <div className="lg:col-span-8 space-y-10 md:space-y-12">
          <section>
            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <ShieldCheck size={16} /> {t.warrantyVault}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {loading ? Array(3).fill(0).map((_, i) => <div key={i} className="h-48 bg-white animate-pulse rounded-[2.5rem]" />) : (
                warranties.map((w) => (
                  <div key={w.id} className="bg-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 border border-gray-100 shadow-sm hover:shadow-xl transition-all">
                    <div className={`w-12 h-12 ${getColor(w.key)} text-white rounded-2xl flex items-center justify-center mb-6`}>
                      {getIcon(w.key)}
                    </div>
                    <h4 className="text-base md:text-lg font-bold text-gray-900 mb-2">{(t as any)[w.key]}</h4>
                    <div className="flex items-end gap-2 mb-4">
                      <span className="text-2xl md:text-3xl font-black text-gray-900">{w.left}</span>
                      <span className="text-[10px] md:text-xs font-bold text-gray-400 pb-1.5">{t.years}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(w.left / w.total) * 100}%` }}
                        className={`h-full ${getColor(w.key)}`}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Clock size={16} /> {t.activeRequests}
            </h3>
            <div className="space-y-4">
              {loading ? (
                Array(2).fill(0).map((_, i) => <div key={i} className="h-24 bg-gray-50 rounded-[2rem] animate-pulse" />)
              ) : records.length > 0 ? (
                records.map((rec) => (
                  <div key={rec.id} className="bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] border border-gray-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 md:gap-6">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${rec.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                        {rec.status === 'completed' ? <CheckCircle2 /> : <Clock />}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm md:text-base">{rec.type}</h4>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                          {rec.createdAt?.toDate?.()?.toLocaleDateString() || 'Just now'}
                        </p>
                      </div>
                    </div>
                    <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest inline-block ${rec.status === 'dispatched' ? 'bg-blue-600 text-white' : rec.status === 'completed' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {(t.status as any)[rec.status]}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center bg-gray-50 rounded-[2rem] md:rounded-[3rem] border-2 border-dashed border-gray-100 text-gray-300">
                  <AlertCircle size={48} className="mx-auto mb-4 opacity-20" />
                  <p className="font-bold text-sm uppercase tracking-widest">No Active Service Requests</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4">
          <div className="bg-gray-900 text-white p-8 md:p-10 rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden sticky top-32">
            <div className="absolute top-0 right-0 p-8 opacity-5"><Sparkles size={120} /></div>
            <div className="relative z-10">
              <h3 className="text-base md:text-lg font-black mb-6 flex items-center gap-3">
                <Sparkles className="text-blue-500" />
                {t.aiPredictor}
              </h3>
              
              <div className="bg-white/5 border border-white/10 p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] mb-8">
                <p className="text-xs md:text-sm font-bold text-blue-400 mb-3 uppercase tracking-widest">{t.predictTitle}</p>
                <div className="text-[11px] md:text-xs text-gray-300/80 leading-relaxed space-y-4 font-medium italic">
                  {aiLoading ? (
                    <div className="space-y-2 animate-pulse">
                      <div className="h-3 bg-white/10 rounded w-full"></div>
                      <div className="h-3 bg-white/10 rounded w-5/6"></div>
                      <div className="h-3 bg-white/10 rounded w-3/4"></div>
                    </div>
                  ) : (
                    aiSuggestion?.split('\n').map((line, i) => <p key={i}>"{line.trim()}"</p>)
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 text-xs font-bold text-gray-500">
                   <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-500 shrink-0">
                      <Calendar size={14} />
                   </div>
                   Next Schedule: May 2024
                </div>
                <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/10">
                   Pre-book Inspection <ChevronRight size={16} className={locale === 'ar' ? 'rotate-180' : ''} />
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {showRequestModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowRequestModal(false)} className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-lg bg-white rounded-[2rem] md:rounded-[3rem] p-8 md:p-10 shadow-2xl">
              <h2 className="text-xl md:text-2xl font-black mb-8">{t.requestBtn}</h2>
              <div className="grid grid-cols-1 gap-4">
                {['AC Servicing', 'Plumbing Leak', 'Electrical Fault', 'Structural Check'].map((type) => (
                  <button 
                    key={type}
                    onClick={() => handleRequest(type)}
                    className="p-5 md:p-6 bg-gray-50 hover:bg-blue-50 border border-gray-100 hover:border-blue-200 rounded-2xl text-left font-bold text-gray-700 transition-all flex items-center justify-between"
                  >
                    <span className="text-sm md:text-base">{type}</span>
                    <ChevronRight size={18} className={locale === 'ar' ? 'rotate-180' : ''} />
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MaintenanceHub;
