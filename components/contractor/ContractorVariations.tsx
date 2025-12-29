
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Plus, Clock, TrendingUp, CheckCircle2, XCircle, AlertCircle, Building2, ChevronRight, Loader2 } from 'lucide-react';
import { collection, query, where, getDocs, addDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase/client';
import { Locale, dictionaries } from '../../lib/i18n/dictionaries';

interface ChangeOrder {
  id: string;
  title_en: string;
  title_ar: string;
  desc_en: string;
  desc_ar: string;
  cost: number;
  timeImpact: number;
  status: 'pending' | 'approved' | 'rejected';
  projectId: string;
  createdAt: any;
}

const ContractorVariations: React.FC<{ locale: Locale }> = ({ locale }) => {
  const t = dictionaries[locale].contractor?.variations || { 
    title: 'Variations', subtitle: 'Manage changes', createBtn: 'New', 
    projectLabel: 'Project', titleLabel: 'Title', descLabel: 'Desc', costLabel: 'Cost', timeLabel: 'Time',
    submit: 'Submit', status: { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' }, noVariations: 'No variations'
  };
  
  const [variations, setVariations] = useState<ChangeOrder[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    projectId: '',
    title: '',
    description: '',
    cost: '',
    timeImpact: ''
  });

  useEffect(() => {
    const init = async () => {
      if (!auth.currentUser) return;
      
      // 1. Fetch Active Projects to populate dropdown
      try {
        const qProjects = query(collection(db, 'activeProjects'), where('contractorId', '==', auth.currentUser.uid));
        const snap = await getDocs(qProjects);
        const projData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setProjects(projData);
        
        // 2. Listen to Variations (Change Orders)
        // We query by contractorId or simply filter locally if we fetch by project IDs later.
        // For simplicity, let's assume we store contractorId on changeOrder or query all and filter.
        // Better: Query changeOrders where uid is in the list of owner UIDs? No, easier to add contractorId to changeOrder.
        // Since we are creating them, let's add contractorId to the creation.
        // BUT current schema uses 'uid' as the OWNER uid.
        // Let's rely on fetching changeOrders for the projects this contractor owns.
        
        if (projData.length > 0) {
          const projectIds = projData.map(p => p.id);
          // Firestore 'in' query supports up to 10 items.
          const qVariations = query(collection(db, 'changeOrders'), where('projectId', 'in', projectIds.slice(0, 10)));
          const unsub = onSnapshot(qVariations, (s) => {
            const data = s.docs.map(d => ({ id: d.id, ...d.data() } as ChangeOrder));
            data.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
            setVariations(data);
            setLoading(false);
          });
          return unsub;
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.projectId || !formData.title || !formData.cost) return;
    
    setSubmitting(true);
    try {
      const selectedProject = projects.find(p => p.id === formData.projectId);
      if (!selectedProject) throw new Error('Project not found');

      // Note: We store 'uid' as the Owner's UID so the client can see it in their dashboard
      await addDoc(collection(db, 'changeOrders'), {
        projectId: formData.projectId,
        uid: selectedProject.uid, // Vital for Client visibility
        contractorId: auth.currentUser?.uid,
        title_en: formData.title,
        title_ar: formData.title, // Simplified for now
        desc_en: formData.description,
        desc_ar: formData.description,
        cost: parseFloat(formData.cost),
        timeImpact: parseInt(formData.timeImpact) || 0,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      
      setIsModalOpen(false);
      setFormData({ projectId: '', title: '', description: '', cost: '', timeImpact: '' });
      alert(locale === 'en' ? 'Request sent to client.' : 'تم إرسال الطلب للمالك.');
    } catch (err) {
      console.error(err);
      alert('Error submitting request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-6" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">{t.title}</h1>
          <p className="text-gray-500 font-medium">{t.subtitle}</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95"
        >
          <Plus size={20} />
          {t.createBtn}
        </button>
      </header>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-gray-300" size={48} /></div>
      ) : variations.length > 0 ? (
        <div className="space-y-6">
          {variations.map((v) => (
            <motion.div
              layout
              key={v.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col md:flex-row items-start justify-between gap-8"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                    v.status === 'approved' ? 'bg-green-100 text-green-600' : 
                    v.status === 'rejected' ? 'bg-red-100 text-red-600' : 
                    'bg-amber-100 text-amber-600'
                  }`}>
                    {(t.status as any)[v.status]}
                  </span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                    <Building2 size={12} /> Project ID: {v.projectId.slice(0,6)}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{locale === 'en' ? v.title_en : v.title_ar}</h3>
                <p className="text-sm text-gray-500 font-medium max-w-2xl">{locale === 'en' ? v.desc_en : v.desc_ar}</p>
              </div>

              <div className="flex gap-4">
                <div className="bg-gray-50 p-4 rounded-2xl min-w-[120px]">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{t.costLabel}</p>
                  <p className="text-lg font-black text-blue-600">+{v.cost.toLocaleString()} KWD</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl min-w-[120px]">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{t.timeLabel}</p>
                  <p className="text-lg font-black text-gray-900">+{v.timeImpact} Days</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center bg-white rounded-[3rem] border-4 border-dashed border-gray-100 text-gray-300">
          <Layers size={64} className="mx-auto mb-4 opacity-20" />
          <p className="font-black uppercase tracking-widest">{t.noVariations}</p>
        </div>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <h2 className="text-2xl font-black text-gray-900 mb-6">{t.createBtn}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.projectLabel}</label>
                  <select 
                    value={formData.projectId}
                    onChange={(e) => setFormData({...formData, projectId: e.target.value})}
                    className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select...</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.titleLabel}</label>
                  <input 
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.descLabel}</label>
                  <textarea 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full h-32 p-4 bg-gray-50 rounded-2xl font-medium border-none outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.costLabel}</label>
                    <input 
                      type="number"
                      value={formData.cost}
                      onChange={(e) => setFormData({...formData, cost: e.target.value})}
                      className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">{t.timeLabel}</label>
                    <input 
                      type="number"
                      value={formData.timeImpact}
                      onChange={(e) => setFormData({...formData, timeImpact: e.target.value})}
                      className="w-full p-4 bg-gray-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={20} />}
                    {t.submit}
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

export default ContractorVariations;
