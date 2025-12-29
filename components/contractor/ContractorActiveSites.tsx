
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, MapPin, TrendingUp, DollarSign, Clock, Camera, Plus, CheckCircle2, ChevronRight, Loader2, ArrowRight } from 'lucide-react';
import { collection, query, where, getDocs, doc, addDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

const ContractorActiveSites: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].contractor?.activeSites || dictionaries['en'].contractor.activeSites;
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [logText, setLogText] = useState('');
  const [submittingLog, setSubmittingLog] = useState(false);

  useEffect(() => {
    const fetchActiveProjects = async () => {
      if (!auth.currentUser) return;
      try {
        const q = query(
          collection(db, 'activeProjects'), 
          where('contractorId', '==', auth.currentUser.uid)
        );
        const snapshot = await getDocs(q);
        
        const projectsData = await Promise.all(snapshot.docs.map(async (projectDoc) => {
          const pData = projectDoc.data();
          // Fetch financial milestones summary
          const mileQ = query(collection(db, 'activeProjects', projectDoc.id, 'milestones'));
          const mileSnap = await getDocs(mileQ);
          let paid = 0;
          let total = pData.totalValue || 0;
          
          mileSnap.forEach(m => {
            const mData = m.data();
            if (mData.status === 'released') paid += mData.amount;
          });

          return {
            id: projectDoc.id,
            ...pData,
            paidAmount: paid,
            pendingAmount: total - paid
          };
        }));

        setProjects(projectsData);
      } catch (err) {
        console.error("Error fetching active sites:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchActiveProjects();
  }, []);

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProjectId || !logText.trim()) return;
    
    setSubmittingLog(true);
    try {
      await addDoc(collection(db, 'siteLogs'), {
        projectId: activeProjectId,
        status: 'daily-log',
        description: logText,
        note_en: logText, // Simple mapping for now
        note_ar: logText,
        date: new Date().toLocaleDateString('en-GB'),
        createdAt: serverTimestamp(),
        authorId: auth.currentUser?.uid,
        authorRole: 'contractor'
      });
      setLogText('');
      alert(t.logSuccess);
      setActiveProjectId(null); // Close modal
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingLog(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-10">
        <h1 className="text-3xl font-black text-gray-900 mb-2">{t.title}</h1>
        <p className="text-gray-500 font-medium">{t.subtitle}</p>
      </header>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1,2].map(i => <div key={i} className="h-64 bg-white rounded-[2.5rem] animate-pulse shadow-sm" />)}
        </div>
      ) : projects.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((proj, idx) => (
            <motion.div
              key={proj.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm hover:shadow-xl transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-6">
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-bold">
                    <Building2 size={24} />
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${proj.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                    {t.status?.onTrack || 'Active'}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {proj.name || 'Untitled Site'}
                </h3>
                <p className="text-gray-500 text-sm font-medium flex items-center gap-2 mb-6">
                  <MapPin size={16} /> {proj.location || 'Kuwait City'}
                </p>

                <div className="space-y-4 mb-8">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-gray-500 mb-2">
                      <span>{t.progress}</span>
                      <span>{proj.progress}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600" style={{ width: `${proj.progress}%` }} />
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.paid}</p>
                      <p className="text-sm font-bold text-green-600">{proj.paidAmount?.toLocaleString()} KWD</p>
                    </div>
                    <div className="h-8 w-px bg-gray-200" />
                    <div className="text-right">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.pending}</p>
                      <p className="text-sm font-bold text-gray-900">{proj.pendingAmount?.toLocaleString()} KWD</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setActiveProjectId(proj.id)}
                  className="flex-1 bg-gray-900 text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 hover:bg-black transition-all active:scale-95"
                >
                  <Plus size={16} /> {t.addLog}
                </button>
                <button className="p-3 bg-gray-50 hover:bg-blue-50 text-gray-400 hover:text-blue-600 rounded-xl transition-all">
                  <ChevronRight size={20} className={locale === 'ar' ? 'rotate-180' : ''} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center bg-white rounded-[3rem] border-4 border-gray-100 border-dashed text-gray-300">
          <Building2 size={64} className="mx-auto mb-4 opacity-20" />
          <p className="font-bold text-xl uppercase tracking-widest">{t.noSites}</p>
        </div>
      )}

      {/* Quick Log Modal */}
      <AnimatePresence>
        {activeProjectId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveProjectId(null)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] p-8 shadow-2xl"
            >
              <h3 className="text-2xl font-black text-gray-900 mb-6">{t.addLog}</h3>
              <form onSubmit={handleAddLog}>
                <textarea 
                  value={logText}
                  onChange={(e) => setLogText(e.target.value)}
                  placeholder={t.logPlaceholder}
                  className="w-full h-32 bg-gray-50 rounded-2xl p-4 font-medium text-gray-900 border-none outline-none focus:ring-2 focus:ring-blue-500 mb-6 resize-none"
                  required
                />
                
                <div className="flex gap-4">
                  <button type="button" className="flex-1 py-4 rounded-xl font-bold bg-gray-100 text-gray-600 flex items-center justify-center gap-2 hover:bg-gray-200">
                    <Camera size={18} /> {t.uploadPhoto}
                  </button>
                  <button 
                    type="submit" 
                    disabled={submittingLog}
                    className="flex-[2] py-4 rounded-xl font-bold bg-blue-600 text-white flex items-center justify-center gap-2 hover:bg-blue-700 disabled:opacity-50"
                  >
                    {submittingLog ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={18} />}
                    Submit Update
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContractorActiveSites;
