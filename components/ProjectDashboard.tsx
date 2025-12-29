
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  Calendar, 
  Clock, 
  Video, 
  CheckCircle2, 
  Camera,
  ChevronRight,
  TrendingUp,
  Gavel,
  Plus,
  X,
  RefreshCw,
  Maximize2,
  Sparkles,
  MapPin,
  Landmark,
  ShieldCheck,
  ChevronDown,
  Loader2,
  AlertTriangle,
  FileText,
  Search,
  MessageSquare,
  ShieldAlert
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db } from '../lib/firebase/client';
import { collection, getDocs, query, orderBy, onSnapshot, limit, doc, addDoc, serverTimestamp, where } from 'firebase/firestore';
import { submitSiteUpdate } from '../lib/firebase/logs';
import LiveStream from './LiveStream';

interface SiteLog {
  id: string;
  date: string;
  status: string;
  photo: string;
  createdAt?: any;
}

interface Project {
  id: string;
  name: string;
  progress: number;
  daysRemaining: number;
  status: 'active' | 'bidding' | 'completed';
  location: string;
  createdAt?: any;
}

interface Snag {
  id: string;
  description: string;
  priority: 'Aesthetic' | 'Functional' | 'Critical';
  aiAdvice: string;
  createdAt: any;
}

const ProjectDashboard: React.FC<{ locale: Locale }> = ({ locale }) => {
  const navigate = useNavigate();
  // Safe dictionary access with fallback
  const t = dictionaries[locale]?.dashboard || dictionaries['en'].dashboard;
  const [projects, setProjects] = useState<Project[]>([]);
  const [logs, setLogs] = useState<SiteLog[]>([]);
  const [snags, setSnags] = useState<Snag[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCamera, setShowCamera] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snagInput, setSnagInput] = useState('');
  const [isSnagging, setIsSnagging] = useState(false);
  
  // AI Analyst State
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    // Projects: Removed orderBy to fix potential index error, sorted locally
    const qProjects = query(collection(db, 'activeProjects'));
    const unsubProjects = onSnapshot(qProjects, (snapshot) => {
      if (!snapshot.empty) {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
        data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setProjects(data);
        
        const pData = data[0];
        // Snags: Fixed client-side sort
        const unsubSnags = onSnapshot(collection(db, 'activeProjects', pData.id, 'snags'), (sSnap) => {
          const sData = sSnap.docs.map(d => ({ id: d.id, ...d.data() } as Snag));
          sData.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
          setSnags(sData);
        });
        return () => unsubSnags();
      }
      setLoading(false);
    });

    // Site Logs: Fixed client-side sort
    const qLogs = query(collection(db, 'siteLogs'), limit(20));
    const unsubLogs = onSnapshot(qLogs, (snapshot) => {
      const lData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SiteLog));
      lData.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setLogs(lData.slice(0, 10));
    });

    return () => {
      unsubProjects();
      unsubLogs();
    };
  }, []);

  const runAiAnalysis = async (latestLogs: SiteLog[]) => {
    if (latestLogs.length === 0) return;
    setAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const logSummary = latestLogs.map(l => `${l.date}: ${l.status}`).join(', ');
      
      const systemPrompt = locale === 'ar' 
        ? "أنت محلل إنشاءات ذكي. حلل حالة الموقع. تجنب النجوم، رد بنص صافي فقط."
        : "You are an AI construction analyst. Analyze site status. Plain text only, NO STARS.";
      
      const prompt = `Logs: ${logSummary}. Summary progress today? (1 paragraph)`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { systemInstruction: systemPrompt }
      });
      setAiReport(response.text?.replace(/\*/g, '') || null);
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddSnag = async () => {
    if (!snagInput.trim() || projects.length === 0) return;
    setIsSnagging(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Analyze this construction defect: "${snagInput}". 
      Assign a priority: Aesthetic, Functional, or Critical. 
      Provide 1 sentence of expert advice for the owner.
      Respond in JSON: { "priority": "...", "advice": "..." }`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      const aiResult = JSON.parse(response.text || '{}');
      
      await addDoc(collection(db, 'activeProjects', projects[0].id, 'snags'), {
        description: snagInput,
        priority: aiResult.priority || 'Functional',
        aiAdvice: aiResult.advice || 'Verify with site supervisor.',
        createdAt: serverTimestamp()
      });
      setSnagInput('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSnagging(false);
    }
  };

  if (loading && projects.length === 0) {
    return (
      <div className="max-w-7xl mx-auto py-20 px-6 flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  const activeProject = projects[0] || { name: 'New Project', progress: 0, daysRemaining: 0, status: 'bidding', location: 'Kuwait' };
  const radius = 80;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black text-gray-900 mb-2">{t.title}</h1>
            <p className="text-gray-500">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            {activeProject.status !== 'completed' && (
              <button 
                onClick={() => setShowUpdateModal(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
              >
                <Plus size={18} />
                {locale === 'en' ? 'Add Site Update' : 'إضافة تحديث'}
              </button>
            )}
            <div className={`px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 ${activeProject.status === 'completed' ? 'bg-amber-100 text-amber-600' : activeProject.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
              <div className={`w-2 h-2 rounded-full ${activeProject.status === 'completed' ? 'bg-amber-500' : 'bg-green-500 animate-pulse'}`} />
              {activeProject.status === 'completed' ? (locale === 'en' ? 'Project Completed' : 'تم الاكتمال') : activeProject.status === 'active' ? t.activeStatus : t.biddingActive}
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {activeProject.status === 'completed' && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 bg-gradient-to-br from-amber-400 to-orange-600 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-10 opacity-10"><ShieldCheck size={160} /></div>
            <div className="relative z-10 max-w-2xl">
               <h2 className="text-4xl font-black mb-4 flex items-center gap-4">
                 <Sparkles /> {t.completedTitle}
               </h2>
               <p className="text-xl opacity-90 leading-relaxed mb-8">{t.completedBody}</p>
               <button 
                onClick={() => navigate(`/${locale}/maintenance`)}
                className="bg-white text-orange-600 px-8 py-5 rounded-2xl font-black flex items-center gap-3 hover:bg-gray-100 transition-all active:scale-95 shadow-xl"
               >
                 {t.goToMaintenance}
                 <ChevronRight size={20} className={locale === 'ar' ? 'rotate-180' : ''} />
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Progress Card */}
          <div className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-blue-900/5 border border-gray-100 relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 192 192">
                  <circle cx="96" cy="96" r={radius} fill="none" stroke="#F3F4F6" strokeWidth="14" />
                  <motion.circle 
                    cx="96" cy="96" r={radius} fill="none" stroke={activeProject.status === 'completed' ? '#F59E0B' : '#1E77FF'} strokeWidth="14" strokeLinecap="round"
                    strokeDasharray={circumference}
                    animate={{ strokeDashoffset: circumference - (circumference * activeProject.progress) / 100 }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-gray-900">{activeProject.progress}%</span>
                  <span className="text-[10px] uppercase font-bold text-gray-400">{t.progress}</span>
                </div>
              </div>

              <div className="flex-1 space-y-6">
                <h3 className="text-2xl font-bold text-gray-900">{activeProject.name}</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-2xl p-4">
                    <div className="text-2xl font-black text-gray-900">{activeProject.daysRemaining}</div>
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-tighter">{t.daysLeft}</div>
                  </div>
                  <button onClick={() => setShowCamera(true)} className="bg-blue-600 text-white rounded-2xl p-4 font-bold flex flex-col items-center justify-center shadow-lg hover:bg-blue-700">
                    <Video size={20} className="mb-1" />
                    <span className="text-[10px] uppercase">{t.viewSiteCam}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Live Camera View integrated */}
          <LiveStream locale={locale} />

          {/* AI Snag List Section */}
          <div className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-blue-900/5 border border-gray-100">
            <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
              <FileText className="text-blue-600" />
              {t.snagTitle}
            </h3>
            
            <div className="flex gap-4 mb-8">
              <input 
                type="text" 
                value={snagInput}
                onChange={(e) => setSnagInput(e.target.value)}
                placeholder={t.snagLabel}
                className="flex-1 p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-medium"
              />
              <button 
                onClick={handleAddSnag}
                disabled={isSnagging || !snagInput.trim()}
                className="bg-blue-600 text-white px-6 py-4 rounded-2xl font-black disabled:opacity-50 flex items-center gap-2"
              >
                {isSnagging ? <Loader2 className="animate-spin" /> : <Plus size={20} />}
                {t.snagAdd}
              </button>
            </div>

            <div className="space-y-4">
              {snags.map((snag) => (
                <div key={snag.id} className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                       <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${snag.priority === 'Critical' ? 'bg-red-100 text-red-600' : snag.priority === 'Functional' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                         {snag.priority}
                       </span>
                       <span className="text-[10px] text-gray-400 font-bold">{snag.createdAt?.toDate?.().toLocaleDateString()}</span>
                    </div>
                    <p className="text-gray-900 font-bold mb-1">{snag.description}</p>
                    <div className="text-xs text-gray-500 italic flex items-start gap-2">
                      <Sparkles size={12} className="text-blue-500 mt-0.5" />
                      {snag.aiAdvice}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                     <button className="p-3 hover:bg-white rounded-xl transition-all"><MessageSquare size={18} /></button>
                     <button className="p-3 hover:bg-white rounded-xl transition-all"><CheckCircle2 size={18} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-blue-900/5 border border-gray-100">
            <h3 className="text-xl font-black text-gray-900 mb-8 flex items-center gap-3">
              <Activity className="text-blue-600" />
              {t.siteLogs}
            </h3>
            <div className="space-y-6">
              {logs.map((log, idx) => (
                <div key={log.id} className="flex gap-6 relative">
                  {idx !== logs.length - 1 && <div className={`absolute top-10 ${locale === 'ar' ? 'right-5' : 'left-5'} bottom-0 w-0.5 bg-gray-50`} />}
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 z-10">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-3xl p-6 hover:bg-gray-100 transition-all">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-black text-gray-900">{(t.logLabels as any)[log.status] || 'Update'}</span>
                      <span className="text-xs font-bold text-gray-400">{log.date}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-8">
           <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 p-8 opacity-5"><Sparkles size={100} /></div>
             <h4 className="text-xs font-black text-blue-500 uppercase tracking-widest mb-6">Analyst Pulse</h4>
             {aiLoading ? (
               <div className="space-y-3 animate-pulse">
                 <div className="h-3 bg-white/10 rounded w-full"></div>
                 <div className="h-3 bg-white/10 rounded w-5/6"></div>
               </div>
             ) : (
               <p className="text-sm text-gray-300 leading-relaxed font-medium italic">"{aiReport || t.aiAnalystDesc}"</p>
             )}
             <button onClick={() => runAiAnalysis(logs)} className="mt-6 flex items-center gap-2 text-xs font-black text-blue-400 hover:text-blue-300">
               <RefreshCw size={14} /> Refresh Analysis
             </button>
           </div>

           <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
              <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <ShieldAlert size={16} className="text-red-500" /> Quick Safety Status
              </h4>
              <div className="space-y-4">
                 <button onClick={() => navigate(`/${locale}/safety-sentinel`)} className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-blue-50 transition-all">
                    <span className="text-xs font-bold text-gray-900">Safety Compliance</span>
                    <span className="text-xs font-black text-green-500">94%</span>
                 </button>
                 <button onClick={() => navigate(`/${locale}/safety-sentinel`)} className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-blue-50 transition-all">
                    <span className="text-xs font-bold text-gray-900">Active Hazards</span>
                    <span className="text-xs font-black text-gray-400">0</span>
                 </button>
              </div>
           </div>
        </aside>
      </div>

      <AnimatePresence>
        {showCamera && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCamera(false)} className="absolute inset-0 bg-gray-900/90 backdrop-blur-xl" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative w-full max-w-5xl bg-black rounded-[3rem] overflow-hidden shadow-2xl border border-white/10 p-4">
                <LiveStream locale={locale} onClose={() => setShowCamera(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectDashboard;
