
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Activity, CheckCircle2, AlertTriangle, Eye, Loader2, ChevronRight, X, Camera } from 'lucide-react';
import { collection, query, orderBy, onSnapshot, limit, addDoc, serverTimestamp, updateDoc, doc, where } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

interface Incident {
  id: string;
  type: string;
  level: 'low' | 'med' | 'high';
  description: string;
  status: 'open' | 'investigating' | 'resolved';
  createdAt: any;
  resolutionNote?: string;
}

const ContractorSafety: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].contractor?.safety || dictionaries['en'].contractor.safety;
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIncidentId, setActiveIncidentId] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [resolutionNote, setResolutionNote] = useState('');
  const [newHazard, setNewHazard] = useState({ type: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // For demo: Fetch recent incidents globally. In prod: filter by projectIds linked to contractor
    const q = query(collection(db, 'safetyIncidents'), orderBy('createdAt', 'desc'), limit(20));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Incident));
      setIncidents(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIncidentId) return;
    setSubmitting(true);
    try {
      await updateDoc(doc(db, 'safetyIncidents', activeIncidentId), {
        status: 'resolved',
        resolutionNote,
        resolvedAt: serverTimestamp(),
        resolvedBy: auth.currentUser?.uid
      });
      
      // Notify Owner
      await addDoc(collection(db, 'notifications'), {
        type: 'safety',
        title_en: 'Hazard Resolved',
        title_ar: 'تمت معالجة الخطر',
        body_en: `Contractor marked incident as safe: ${resolutionNote}`,
        body_ar: `قام المقاول بمعالجة الخطر: ${resolutionNote}`,
        read: false,
        uid: 'anonymous', // Should target owner UID
        createdAt: serverTimestamp()
      });

      setActiveIncidentId(null);
      setResolutionNote('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'safetyIncidents'), {
        type: newHazard.type,
        description: newHazard.description,
        level: 'med', // Default
        status: 'open',
        reportedBy: 'contractor',
        createdAt: serverTimestamp()
      });
      setShowReportModal(false);
      setNewHazard({ type: '', description: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const resolvedCount = incidents.filter(i => i.status === 'resolved').length;
  const openCount = incidents.filter(i => i.status !== 'resolved').length;
  const safetyScore = Math.max(0, 100 - (openCount * 5));

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">{t.title}</h1>
          <p className="text-gray-500 font-medium">{t.subtitle}</p>
        </div>
        <button 
          onClick={() => setShowReportModal(true)}
          className="bg-gray-900 text-white px-6 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-black transition-all shadow-xl active:scale-95"
        >
          <ShieldAlert size={20} />
          {t.reportBtn}
        </button>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden">
           <div className="absolute top-0 right-0 p-6 opacity-5"><Activity size={60} /></div>
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{t.score}</p>
           <div className="text-4xl font-black text-gray-900">{safetyScore}%</div>
           <div className="mt-4 h-1.5 bg-gray-50 rounded-full overflow-hidden">
              <motion.div animate={{ width: `${safetyScore}%` }} className={`h-full ${safetyScore > 90 ? 'bg-green-500' : 'bg-amber-500'}`} />
           </div>
        </div>
        <div className="bg-red-50 p-8 rounded-[2.5rem] border border-red-100 shadow-sm">
           <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-2">{t.openHazards}</p>
           <div className="text-4xl font-black text-red-600">{openCount}</div>
        </div>
        <div className="bg-green-50 p-8 rounded-[2.5rem] border border-green-100 shadow-sm">
           <p className="text-[10px] font-black text-green-500 uppercase tracking-widest mb-2">{t.resolvedThisWeek}</p>
           <div className="text-4xl font-black text-green-600">{resolvedCount}</div>
        </div>
      </div>

      {/* Incidents List */}
      <div className="bg-white rounded-[3rem] p-10 border border-gray-100 shadow-sm min-h-[400px]">
        <h3 className="text-xl font-black text-gray-900 mb-8">{t.incidentsTitle}</h3>
        
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-gray-300" size={32} /></div>
        ) : incidents.length > 0 ? (
          <div className="space-y-4">
            {incidents.map((incident) => (
              <motion.div 
                layout
                key={incident.id} 
                className={`p-6 rounded-[2rem] border transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 ${incident.status === 'resolved' ? 'bg-gray-50 border-gray-100 opacity-60' : 'bg-white border-red-100 shadow-sm hover:shadow-md'}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                    incident.status === 'resolved' ? 'bg-green-100 text-green-600' : 
                    incident.level === 'high' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                  }`}>
                    {incident.status === 'resolved' ? <CheckCircle2 size={24}/> : <AlertTriangle size={24}/>}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${incident.level === 'high' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white'}`}>
                        {(t.severity as any)[incident.level]}
                      </span>
                      <span className="text-xs font-bold text-gray-400">
                        {incident.createdAt?.toDate?.()?.toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="font-bold text-gray-900">{incident.type}</h4>
                    <p className="text-sm text-gray-500 max-w-xl">{incident.description}</p>
                    {incident.resolutionNote && (
                      <p className="text-xs text-green-600 font-bold mt-2 bg-green-50 p-2 rounded-lg inline-block">
                        Resolution: {incident.resolutionNote}
                      </p>
                    )}
                  </div>
                </div>

                {incident.status !== 'resolved' && (
                  <button 
                    onClick={() => setActiveIncidentId(incident.id)}
                    className="bg-blue-50 text-blue-600 px-6 py-3 rounded-xl font-bold text-xs hover:bg-blue-600 hover:text-white transition-all whitespace-nowrap"
                  >
                    {t.actions.resolve}
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center text-gray-300">
            <CheckCircle2 size={64} className="opacity-10 mx-auto mb-4" />
            <p className="font-black uppercase tracking-widest">{t.noIncidents}</p>
          </div>
        )}
      </div>

      {/* Resolve Modal */}
      <AnimatePresence>
        {activeIncidentId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveIncidentId(null)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl"
            >
              <h3 className="text-xl font-black text-gray-900 mb-6">{t.modal.title}</h3>
              <form onSubmit={handleResolve}>
                <div className="mb-6">
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.modal.label}</label>
                  <textarea 
                    value={resolutionNote}
                    onChange={(e) => setResolutionNote(e.target.value)}
                    placeholder={t.modal.placeholder}
                    className="w-full h-32 bg-gray-50 rounded-2xl p-4 font-medium text-gray-900 border-none outline-none focus:ring-2 focus:ring-green-500 resize-none"
                    required
                  />
                </div>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-green-600 text-white py-4 rounded-2xl font-black hover:bg-green-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={20} />}
                  {t.modal.submit}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Report Modal */}
      <AnimatePresence>
        {showReportModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowReportModal(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-[2.5rem] p-8 shadow-2xl"
            >
              <h3 className="text-xl font-black text-gray-900 mb-6">{t.reportModal.title}</h3>
              <form onSubmit={handleReport} className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.reportModal.typeLabel}</label>
                  <input 
                    type="text"
                    value={newHazard.type}
                    onChange={(e) => setNewHazard({...newHazard, type: e.target.value})}
                    className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.reportModal.descLabel}</label>
                  <textarea 
                    value={newHazard.description}
                    onChange={(e) => setNewHazard({...newHazard, description: e.target.value})}
                    className="w-full h-32 bg-gray-50 rounded-2xl p-4 font-medium text-gray-900 border-none outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    required
                  />
                </div>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="animate-spin" /> : <ShieldAlert size={20} />}
                  {t.reportModal.submit}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ContractorSafety;
