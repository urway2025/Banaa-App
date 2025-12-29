
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClipboardCheck, ShieldAlert, CheckCircle2, Clock, Landmark, Zap, Flame, Lock, ChevronDown, ChevronUp, FileText, ArrowRight } from 'lucide-react';
import { Locale, dictionaries } from '../lib/i18n/dictionaries';
import { db } from '../lib/firebase/client';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

interface Permit {
  id: string;
  entity: 'municipality' | 'mew' | 'fire' | 'moi';
  status: 'approved' | 'review' | 'pending' | 'rejected';
  lastUpdated: string;
  note_en: string;
  note_ar: string;
}

const PermitTracker: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].permits;
  const [permits, setPermits] = useState<Permit[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedEntity, setExpandedEntity] = useState<string | null>(null);

  useEffect(() => {
    // Real-time listener for permits
    const unsub = onSnapshot(collection(db, 'projectPermits'), (snapshot) => {
      setPermits(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Permit)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const getIcon = (entity: string) => {
    switch (entity) {
      case 'municipality': return <Landmark />;
      case 'mew': return <Zap />;
      case 'fire': return <Flame />;
      default: return <Lock />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-50 text-green-600 border-green-100';
      case 'review': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'rejected': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-gray-50 text-gray-400 border-gray-100';
    }
  };

  const entitiesOrder = ['municipality', 'mew', 'fire', 'moi'];
  
  // Find the current active step in the roadmap
  const nextAuthority = entitiesOrder.find(ent => {
    const p = permits.find(x => x.entity === ent);
    return !p || p.status !== 'approved';
  });

  return (
    <div className="max-w-4xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-12 text-center">
        <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-blue-100">
          <ClipboardCheck size={32} />
        </div>
        <h1 className="text-4xl font-black text-gray-900 mb-4">{t.title}</h1>
        <p className="text-gray-500">{t.subtitle}</p>
      </header>

      {/* Roadmap Container */}
      <div className="bg-white rounded-[3rem] p-10 shadow-xl shadow-blue-900/5 border border-gray-100 relative">
        <h3 className="text-sm font-black text-blue-600 uppercase tracking-widest mb-10 flex items-center gap-2">
          <ArrowRight className={locale === 'ar' ? 'rotate-180' : ''} size={16} />
          {t.roadmapTitle}
        </h3>

        <div className="space-y-8">
          {loading ? (
            Array(4).fill(0).map((_, i) => <div key={i} className="h-24 bg-gray-50 rounded-3xl animate-pulse" />)
          ) : (
            entitiesOrder.map((entityKey, idx) => {
              const p = permits.find(x => x.entity === entityKey) || { 
                id: entityKey, 
                entity: entityKey as any, 
                status: 'pending' as const, 
                lastUpdated: '-', 
                note_en: 'Awaiting submission.', 
                note_ar: 'في انتظار التقديم.' 
              };
              
              const isExpanded = expandedEntity === entityKey;
              const isNext = nextAuthority === entityKey;

              return (
                <div key={p.id} className="relative">
                  {idx !== entitiesOrder.length - 1 && (
                    <div className={`absolute top-16 ${locale === 'ar' ? 'right-7' : 'left-7'} bottom-0 w-0.5 ${p.status === 'approved' ? 'bg-green-200' : 'bg-gray-100'} -mb-8`} />
                  )}
                  
                  <motion.div 
                    initial={false}
                    className={`relative p-6 rounded-[2.5rem] border-2 transition-all ${isNext ? 'border-blue-500 bg-blue-50/30' : 'border-transparent bg-white'} ${p.status === 'approved' ? 'bg-gray-50/50' : ''}`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-center gap-6">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border-4 border-white ${getStatusColor(p.status)}`}>
                          {getIcon(p.entity)}
                        </div>
                        <div>
                          <h3 className="text-xl font-black text-gray-900">{(t.entities as any)[p.entity]}</h3>
                          <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest">{t.timelineLabel}: {p.lastUpdated}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border-2 bg-white ${getStatusColor(p.status)} flex items-center gap-2`}>
                          {p.status === 'approved' ? <CheckCircle2 size={14} /> : p.status === 'review' ? <Clock size={14} /> : <ShieldAlert size={14} />}
                          {(t.status as any)[p.status]}
                        </div>
                        <button 
                          onClick={() => setExpandedEntity(isExpanded ? null : entityKey)}
                          className={`p-2 rounded-xl bg-white border border-gray-100 text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all`}
                        >
                          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden mt-6"
                        >
                          <div className="pt-6 border-t border-gray-100">
                             <div className="bg-white p-6 rounded-[2rem] border border-gray-50 mb-6">
                               <p className="text-sm text-gray-600 font-medium leading-relaxed italic">
                                 {locale === 'en' ? p.note_en : p.note_ar}
                               </p>
                             </div>

                             <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                               <FileText size={14} /> {t.viewChecklist}
                             </h4>
                             <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                               {(t.checklists as any)[entityKey]?.map((item: string, i: number) => (
                                 <li key={i} className="flex items-center gap-3 p-4 bg-white rounded-2xl text-xs font-bold text-gray-700 border border-gray-50">
                                   <div className={`w-2 h-2 rounded-full ${p.status === 'approved' ? 'bg-green-500' : 'bg-blue-500'}`} />
                                   {item}
                                 </li>
                               ))}
                             </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {nextAuthority && (
        <div className="mt-8 p-8 bg-gray-900 rounded-[2.5rem] text-white flex items-center justify-between gap-6 shadow-2xl">
          <div>
            <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest mb-1">{t.nextStep}</p>
            <h4 className="text-xl font-black">{(t.entities as any)[nextAuthority]}</h4>
          </div>
          <button className="bg-blue-600 px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-blue-700 transition-all">
            {t.viewChecklist}
            <ChevronDown size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default PermitTracker;
